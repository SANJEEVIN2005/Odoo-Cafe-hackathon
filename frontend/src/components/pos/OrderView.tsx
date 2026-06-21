"use client";

import {
  Receipt,
  UserPlus,
  TicketPercent,
  ChefHat,
} from "lucide-react";

import { useCartStore } from "@/store/cartStore";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Separator } from "@/components/ui/separator";

interface OrderViewProps {
  onAssignCustomer?: () => void;
  onApplyCoupon?: () => void;
  onSendToKitchen?: () => void;
}

export default function OrderView({
  onAssignCustomer,
  onApplyCoupon,
  onSendToKitchen,
}: OrderViewProps) {
  const {
    items,
    subtotal,
    taxTotal,
    discount,
    grandTotal,
  } = useCartStore();

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Order Summary
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Cart Info */}

        <div className="rounded-lg border p-3">
          <div className="flex items-center justify-between">
            <span>Total Items</span>

            <span className="font-semibold">
              {items.length}
            </span>
          </div>
        </div>

        <Separator />

        {/* Pricing */}

        <div className="space-y-3">
          <div className="flex justify-between">
            <span>Subtotal</span>

            <span>
              ₹{subtotal.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between">
            <span>Tax</span>

            <span>
              ₹{taxTotal.toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between text-red-500">
            <span>Discount</span>

            <span>
              - ₹{discount.toFixed(2)}
            </span>
          </div>

          <Separator />

          <div className="flex justify-between text-lg font-bold">
            <span>Grand Total</span>

            <span>
              ₹{grandTotal.toFixed(2)}
            </span>
          </div>
        </div>

        <Separator />

        {/* Actions */}

        <div className="grid gap-3">
          <Button
            variant="outline"
            onClick={onAssignCustomer}
          >
            <UserPlus className="mr-2 h-4 w-4" />

            Assign Customer
          </Button>

          <Button
            variant="outline"
            onClick={onApplyCoupon}
          >
            <TicketPercent className="mr-2 h-4 w-4" />

            Apply Coupon
          </Button>

          <Button
            onClick={onSendToKitchen}
            disabled={items.length === 0}
          >
            <ChefHat className="mr-2 h-4 w-4" />

            Send To Kitchen
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}