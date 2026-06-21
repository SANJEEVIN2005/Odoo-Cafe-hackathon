"use client";

import {
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
} from "lucide-react";

import { useCartStore } from "@/store/cartStore";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

export default function CartSection() {
  const {
    items,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useCartStore();

  if (items.length === 0) {
    return (
      <Card className="h-full">
        <CardContent className="flex 'h-125' flex-col items-center justify-center gap-4">
          <ShoppingCart className="h-16 w-16 text-muted-foreground" />

          <div className="text-center">
            <h3 className="text-lg font-semibold">
              Cart is Empty
            </h3>

            <p className="text-sm text-muted-foreground">
              Add products from the menu
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>
          Current Order
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-lg border p-3"
          >
            {/* Product Header */}

            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-medium">
                  {item.name}
                </h4>

                <p className="text-sm text-muted-foreground">
                  ₹{item.price}
                </p>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() =>
                  removeItem(
                    item.id
                  )
                }
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>

            {/* Quantity Controls */}

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() =>
                    decreaseQuantity(
                      item.id
                    )
                  }
                >
                  <Minus className="h-4 w-4" />
                </Button>

                <Badge
                  variant="secondary"
                  className="px-3 py-1"
                >
                  {item.quantity}
                </Badge>

                <Button
                  size="icon"
                  variant="outline"
                  onClick={() =>
                    increaseQuantity(
                      item.id
                    )
                  }
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="font-semibold">
               ₹{item.price * item.quantity}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}