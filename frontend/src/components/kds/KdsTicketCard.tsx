"use client";

import { useState } from "react";

import {
  Clock,
  ChefHat,
  CheckCircle2,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import { Separator } from "@/components/ui/separator";

export type KitchenOrderStatus =
  | "TO_COOK"
  | "PREPARING"
  | "COMPLETED";

export interface KitchenOrderItem {
  id: string;
  productName: string;
  quantity: number;
}

interface KdsTicketCardProps {
  orderId: string;
  orderNumber: string;
  tableNumber: string;
  createdAt: string;

  status: KitchenOrderStatus;

  items: KitchenOrderItem[];

  onStatusChange?: (
    orderId: string,
    status: KitchenOrderStatus
  ) => void;
}

export default function KdsTicketCard({
  orderId,
  orderNumber,
  tableNumber,
  createdAt,
  status,
  items,
  onStatusChange,
}: KdsTicketCardProps) {
  const [completedItems, setCompletedItems] =
    useState<string[]>([]);

  const toggleItemCompletion = (
    itemId: string
  ) => {
    setCompletedItems((previous) =>
      previous.includes(itemId)
        ? previous.filter(
            (id) => id !== itemId
          )
        : [...previous, itemId]
    );
  };

  const getNextStatus = (): KitchenOrderStatus => {
    if (status === "TO_COOK") {
      return "PREPARING";
    }

    if (status === "PREPARING") {
      return "COMPLETED";
    }

    return "COMPLETED";
  };

  const getStatusLabel = () => {
    switch (status) {
      case "TO_COOK":
        return "To Cook";

      case "PREPARING":
        return "Preparing";

      case "COMPLETED":
        return "Completed";

      default:
        return "To Cook";
    }
  };

  const getStatusVariant = () => {
    switch (status) {
      case "TO_COOK":
        return "secondary";

      case "PREPARING":
        return "default";

      case "COMPLETED":
        return "outline";

      default:
        return "secondary";
    }
  };

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">
            #{orderNumber}
          </h3>

          <Badge variant={getStatusVariant()}>
            {getStatusLabel()}
          </Badge>
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Table {tableNumber}
          </span>

          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />

            <span>{createdAt}</span>
          </div>
        </div>
      </CardHeader>

      <Separator />

      <CardContent className="space-y-4 pt-4">
        {/* Items */}

        <div className="space-y-2">
          {items.map((item) => {
            const isCompleted =
              completedItems.includes(
                item.id
              );

            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  toggleItemCompletion(
                    item.id
                  )
                }
                className="flex w-full items-center justify-between rounded-md border p-3 text-left transition hover:bg-muted"
              >
                <span
                  className={
                    isCompleted
                      ? "line-through text-muted-foreground"
                      : ""
                  }
                >
                  {item.productName}
                </span>

                <Badge>
                  x{item.quantity}
                </Badge>
              </button>
            );
          })}
        </div>

        {/* Action Button */}

        {status !== "COMPLETED" && (
          <Button
            className="w-full"
            onClick={() =>
              onStatusChange?.(
                orderId,
                getNextStatus()
              )
            }
          >
            {status === "TO_COOK" ? (
              <>
                <ChefHat className="mr-2 h-4 w-4" />
                Move To Preparing
              </>
            ) : (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Mark Completed
              </>
            )}
          </Button>
        )}

        {status === "COMPLETED" && (
          <div className="rounded-md border border-green-500 bg-green-50 p-3 text-center text-sm font-medium text-green-700">
            Order Completed
          </div>
        )}
      </CardContent>
    </Card>
  );
}