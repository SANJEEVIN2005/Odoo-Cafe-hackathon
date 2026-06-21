"use client";

import { useMemo, useState } from "react";

import {
  Banknote,
  CreditCard,
  Smartphone,
  CheckCircle2,
} from "lucide-react";

import { useCartStore } from "@/store/cartStore";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Badge } from "@/components/ui/badge";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

type PaymentMethod =
  | "CASH"
  | "CARD"
  | "UPI";

interface PaymentPanelProps {
  onPaymentSuccess?: (
    method: PaymentMethod
  ) => void;
}

export default function PaymentPanel({
  onPaymentSuccess,
}: PaymentPanelProps) {
  const { grandTotal } =
    useCartStore();

  const [cashReceived, setCashReceived] =
    useState<string>("");

  const [transactionReference,
    setTransactionReference] =
    useState<string>("");

  const [paymentCompleted,
    setPaymentCompleted] =
    useState<boolean>(false);

  const changeDue = useMemo(() => {
    const amount =
      Number(cashReceived) || 0;

    return amount - grandTotal;
  }, [cashReceived, grandTotal]);

  const handleCashPayment = () => {
    setPaymentCompleted(true);

    onPaymentSuccess?.("CASH");
  };

  const handleCardPayment = () => {
    setPaymentCompleted(true);

    onPaymentSuccess?.("CARD");
  };

  const handleUpiPayment = () => {
    setPaymentCompleted(true);

    onPaymentSuccess?.("UPI");
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>
          Payment
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Total */}

        <div className="rounded-lg border bg-muted p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">
              Amount Payable
            </span>

            <span className="text-2xl font-bold">
              ₹{grandTotal.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Payment Tabs */}

        <Tabs defaultValue="cash">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cash">
              Cash
            </TabsTrigger>

            <TabsTrigger value="card">
              Card
            </TabsTrigger>

            <TabsTrigger value="upi">
              UPI
            </TabsTrigger>
          </TabsList>

          {/* CASH */}

          <TabsContent
            value="cash"
            className="space-y-4"
          >
            <div>
              <label className="mb-2 block text-sm font-medium">
                Amount Received
              </label>

              <Input
                type="number"
                placeholder="Enter amount"
                value={cashReceived}
                onChange={(e) =>
                  setCashReceived(
                    e.target.value
                  )
                }
              />
            </div>

            <div className="rounded-lg border p-3">
              <div className="flex justify-between">
                <span>
                  Change Due
                </span>

                <span className="font-semibold">
                  ₹
                  {Math.max(
                    changeDue,
                    0
                  ).toFixed(2)}
                </span>
              </div>
            </div>

            <Button
              className="w-full"
              disabled={
                Number(
                  cashReceived
                ) < grandTotal
              }
              onClick={
                handleCashPayment
              }
            >
              <Banknote className="mr-2 h-4 w-4" />

              Complete Cash Payment
            </Button>
          </TabsContent>

          {/* CARD */}

          <TabsContent
            value="card"
            className="space-y-4"
          >
            <div>
              <label className="mb-2 block text-sm font-medium">
                Transaction Reference
              </label>

              <Input
                placeholder="Enter reference number"
                value={
                  transactionReference
                }
                onChange={(e) =>
                  setTransactionReference(
                    e.target.value
                  )
                }
              />
            </div>

            <Button
              className="w-full"
              disabled={
                !transactionReference
              }
              onClick={
                handleCardPayment
              }
            >
              <CreditCard className="mr-2 h-4 w-4" />

              Confirm Card Payment
            </Button>
          </TabsContent>

          {/* UPI */}

          <TabsContent
            value="upi"
            className="space-y-4"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="flex h-52 w-52 items-center justify-center rounded-lg border bg-muted">
                <div className="text-center">
                  <Smartphone className="mx-auto mb-2 h-10 w-10" />

                  <p className="text-sm text-muted-foreground">
                    QR Code
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Backend Generated
                  </p>
                </div>
              </div>

              <Badge
                variant="secondary"
                className="text-lg"
              >
                ₹
                {grandTotal.toFixed(
                  2
                )}
              </Badge>

              <Button
                className="w-full"
                onClick={
                  handleUpiPayment
                }
              >
                <Smartphone className="mr-2 h-4 w-4" />

                Confirm UPI Payment
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Success */}

        {paymentCompleted && (
          <div className="rounded-lg border border-green-500 bg-green-50 p-4">
            <div className="flex items-center gap-2 text-green-700">
              <CheckCircle2 className="h-5 w-5" />

              <span className="font-medium">
                Payment Completed
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}