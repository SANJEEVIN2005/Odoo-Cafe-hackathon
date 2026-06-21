"use client";

import { useCallback, useEffect, useState } from "react";
import { Receipt, CreditCard, CheckCircle2, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type DisplayView = "IDLE" | "ORDER" | "PAYMENT" | "SUCCESS";

interface DisplayItem {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface ActiveOrder {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  items: DisplayItem[];
}

export default function CustomerDisplayPage() {
  const [activeOrder, setActiveOrder] = useState<ActiveOrder | null>(null);
  const [view, setView] = useState<DisplayView>("IDLE");

  const fetchActiveOrder = useCallback(async () => {
    try {
      const response = await fetch("/api/orders?status=DRAFT");
      if (!response.ok) return;
      const orders = await response.json();
      const draft = orders.find((o: any) => o.status === "DRAFT");
      if (draft) {
        const detail = await fetch(`/api/orders/${draft.id}`);
        if (!detail.ok) return;
        const data = await detail.json();
        setActiveOrder(data);
        if (data.status === "PAID") {
          setView("SUCCESS");
        } else {
          setView("ORDER");
        }
      } else {
        setActiveOrder(null);
        setView("IDLE");
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    fetchActiveOrder();
    const interval = setInterval(fetchActiveOrder, 5000);
    return () => clearInterval(interval);
  }, [fetchActiveOrder]);

  if (view === "SUCCESS") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-green-50">
        <Card className="w-full max-w-2xl border-green-500">
          <CardContent className="flex flex-col items-center gap-6 py-16">
            <CheckCircle2 className="h-24 w-24 text-green-600" />
            <h1 className="text-center text-5xl font-bold text-green-700">Thank You!</h1>
            <p className="text-center text-xl text-muted-foreground">
              Your order has been placed successfully.
            </p>
            <Badge className="text-lg px-4 py-2">Order Completed</Badge>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (view === "IDLE" || !activeOrder) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 gap-6">
        <div className="text-center">
          <h1 className="text-6xl font-bold mb-4">Welcome!</h1>
          <p className="text-2xl text-muted-foreground">Odoo Cafe POS</p>
          <p className="mt-4 text-lg text-muted-foreground">Waiting for order...</p>
        </div>
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (view === "PAYMENT") {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <div className="mx-auto max-w-4xl">
          <Card>
            <CardContent className="flex flex-col items-center gap-8 py-12">
              <CreditCard className="h-20 w-20 text-primary" />
              <h1 className="text-4xl font-bold">Payment Required</h1>
              <Badge className="text-2xl px-6 py-3">
                ₹ {Number(activeOrder.totalAmount).toFixed(2)}
              </Badge>
              <p className="text-lg text-muted-foreground">Please pay at the counter</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 text-center">
          <h1 className="text-5xl font-bold">Odoo Cafe POS</h1>
          <p className="mt-2 text-xl text-muted-foreground">Customer Display — {activeOrder.orderNumber}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6">
                <div className="mb-6 flex items-center gap-2">
                  <Receipt className="h-6 w-6" />
                  <h2 className="text-2xl font-bold">Current Order</h2>
                </div>
                <div className="space-y-4">
                  {(activeOrder.items || []).map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-lg border p-4">
                      <div>
                        <h3 className="text-lg font-semibold">{item.productName}</h3>
                        <p className="text-muted-foreground">
                          Qty: {item.quantity} × ₹{Number(item.unitPrice).toFixed(2)}
                        </p>
                      </div>
                      <div className="text-xl font-bold">₹ {Number(item.lineTotal).toFixed(2)}</div>
                    </div>
                  ))}
                  {activeOrder.items?.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">No items yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="text-2xl font-bold">Order Summary</h2>
                <Separator />
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹ {Number(activeOrder.subtotal).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>₹ {Number(activeOrder.taxAmount).toFixed(2)}</span>
                </div>
                {Number(activeOrder.discountAmount) > 0 && (
                  <div className="flex justify-between text-red-500">
                    <span>Discount</span>
                    <span>- ₹ {Number(activeOrder.discountAmount).toFixed(2)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-2xl font-bold">
                  <span>Total</span>
                  <span>₹ {Number(activeOrder.totalAmount).toFixed(2)}</span>
                </div>
                <Badge className="w-full justify-center py-3 text-lg">
                  {activeOrder.status === "PAID" ? "Payment Complete" : "Waiting For Payment"}
                </Badge>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
