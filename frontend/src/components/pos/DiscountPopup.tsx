"use client";

import { useState } from "react";

import { TicketPercent, CheckCircle2, XCircle } from "lucide-react";

import { useCartStore } from "@/store/cartStore";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

interface DiscountPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CouponResponse {
  valid: boolean;
  discountAmount: number;
  message: string;
}

export default function DiscountPopup({
  open,
  onOpenChange,
}: DiscountPopupProps) {
  const [couponCode, setCouponCode] = useState("");

  const [loading, setLoading] =
    useState<boolean>(false);

  const [successMessage, setSuccessMessage] =
    useState<string>("");

  const [errorMessage, setErrorMessage] =
    useState<string>("");

  const applyDiscount = useCartStore(
    (state) => state.applyDiscount
  );

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setErrorMessage(
        "Please enter a coupon code"
      );

      setSuccessMessage("");

      return;
    }

    try {
      setLoading(true);

      setErrorMessage("");

      setSuccessMessage("");

      const response = await fetch(
        "/api/coupons/validate",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            code: couponCode,
          }),
        }
      );

      const result: CouponResponse =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Coupon validation failed"
        );
      }

      if (result.valid) {
        applyDiscount(
          result.discountAmount
        );

        setSuccessMessage(
          result.message ||
            "Coupon applied successfully"
        );

        setErrorMessage("");
      } else {
        setErrorMessage(
          result.message ||
            "Invalid coupon"
        );

        setSuccessMessage("");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );

      setSuccessMessage("");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setCouponCode("");
    setErrorMessage("");
    setSuccessMessage("");

    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={handleClose}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TicketPercent className="h-5 w-5" />

            Apply Coupon
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Enter coupon code"
            value={couponCode}
            onChange={(e) =>
              setCouponCode(
                e.target.value
              )
            }
          />

          {successMessage && (
            <div className="flex items-center gap-2 rounded-md border border-green-500 bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle2 className="h-4 w-4" />

              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="flex items-center gap-2 rounded-md border border-red-500 bg-red-50 p-3 text-sm text-red-700">
              <XCircle className="h-4 w-4" />

              {errorMessage}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleClose}
            >
              Cancel
            </Button>

            <Button
              className="flex-1"
              onClick={
                handleApplyCoupon
              }
              disabled={loading}
            >
              {loading
                ? "Applying..."
                : "Apply Coupon"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
