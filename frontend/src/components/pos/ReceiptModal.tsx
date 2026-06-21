"use client";

import {
  Printer,
  Mail,
  Receipt,
  Calendar,
  User,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import { Separator } from "@/components/ui/separator";

import { ScrollArea } from "@/components/ui/scroll-area";

interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface ReceiptModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  orderNumber: string;

  customerName?: string;

  items: ReceiptItem[];

  subtotal: number;

  tax: number;

  discount: number;

  total: number;

  onPrint?: () => void;

  onEmailReceipt?: () => void;
}

export default function ReceiptModal({
  open,
  onOpenChange,
  orderNumber,
  customerName,
  items,
  subtotal,
  tax,
  discount,
  total,
  onPrint,
  onEmailReceipt,
}: ReceiptModalProps) {
  const orderDateTime =
    new Date().toLocaleString();

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="max-h-[90vh] max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Receipt
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Receipt Header */}

          <div className="rounded-lg border p-4">
            <h2 className="text-center text-xl font-bold">
              Odoo Cafe POS
            </h2>

            <p className="mt-2 text-center text-sm text-muted-foreground">
              Restaurant Receipt
            </p>
          </div>

          {/* Order Info */}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-sm">
              <Receipt className="h-4 w-4" />

              <span>
                Order #: {orderNumber}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4" />

              <span>
                {orderDateTime}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4" />

              <span>
                {customerName ||
                  "Walk-in Customer"}
              </span>
            </div>
          </div>

          <Separator />

          {/* Items */}

          <ScrollArea className="h-72 rounded-md border">
            <div className="space-y-2 p-4">
              {items.map(
                (item, index) => (
                  <div
                    key={`${item.name}-${index}`}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <div>
                      <h4 className="font-medium">
                        {item.name}
                      </h4>

                      <p className="text-sm text-muted-foreground">
                        {item.quantity} × ₹
                        {
                          item.unitPrice
                        }
                      </p>
                    </div>

                    <div className="font-semibold">
                      ₹
                      {
                        item.lineTotal
                      }
                    </div>
                  </div>
                )
              )}
            </div>
          </ScrollArea>

          <Separator />

          {/* Totals */}

          <div className="space-y-2 rounded-lg border p-4">
            <div className="flex justify-between">
              <span>Subtotal</span>

              <span>
                ₹
                {subtotal.toFixed(
                  2
                )}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Tax</span>

              <span>
                ₹
                {tax.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between text-red-500">
              <span>Discount</span>

              <span>
                - ₹
                {discount.toFixed(
                  2
                )}
              </span>
            </div>

            <Separator />

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>

              <span>
                ₹
                {total.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Actions */}

          <div className="grid gap-2 sm:grid-cols-3">
            <Button
              variant="outline"
              onClick={() =>
                onOpenChange(false)
              }
            >
              Close
            </Button>

            <Button
              variant="outline"
              onClick={onPrint}
            >
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>

            <Button
              onClick={
                onEmailReceipt
              }
            >
              <Mail className="mr-2 h-4 w-4" />
              Email
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}