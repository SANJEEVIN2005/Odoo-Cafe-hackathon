"use client";

import { useEffect, useMemo, useState } from "react";

import {
  ShoppingCart,
  Search,
  Minus,
  Plus,
} from "lucide-react";

import { useParams } from "next/navigation";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryName: string;
}

interface CartItem extends Product {
  quantity: number;
}

interface SelfOrderResponse {
  restaurantName: string;
  products: Product[];
}

type OrderStatus =
  | "MENU"
  | "PLACED"
  | "TO_COOK"
  | "PREPARING"
  | "COMPLETED";

export default function SelfOrderingPage() {
  const params = useParams();

  const token =
    params.token as string;

  const [products, setProducts] =
    useState<Product[]>([]);

  const [restaurantName,
    setRestaurantName] =
    useState<string>("");

  const [loading, setLoading] =
    useState<boolean>(true);

  const [search, setSearch] =
    useState<string>("");

  const [selectedCategory,
    setSelectedCategory] =
    useState<string>("ALL");

  const [cart, setCart] =
    useState<CartItem[]>([]);

  const [orderStatus,
    setOrderStatus] =
    useState<OrderStatus>("MENU");

  useEffect(() => {
    const loadMenu =
      async () => {
        try {
          const response =
            await fetch(
              `/api/self-order/${token}`
            );

          if (!response.ok) {
            throw new Error(
              "Failed to load menu"
            );
          }

          const result: SelfOrderResponse =
            await response.json();

          setRestaurantName(
            result.restaurantName
          );

          setProducts(
            result.products
          );
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      };

    loadMenu();
  }, [token]);

  const categories =
    useMemo(() => {
      const values =
        products.map(
          (product) =>
            product.categoryName
        );

      return [
        "ALL",
        ...Array.from(
          new Set(values)
        ),
      ];
    }, [products]);

  const filteredProducts =
    useMemo(() => {
      return products.filter(
        (product) => {
          const matchesCategory =
            selectedCategory ===
            "ALL"
              ? true
              : product.categoryName ===
                selectedCategory;

          const matchesSearch =
            product.name
              .toLowerCase()
              .includes(
                search.toLowerCase()
              );

          return (
            matchesCategory &&
            matchesSearch
          );
        }
      );
    }, [
      products,
      search,
      selectedCategory,
    ]);

  const addToCart = (
    product: Product
  ) => {
    setCart((previous) => {
      const existing =
        previous.find(
          (item) =>
            item.id === product.id
        );

      if (existing) {
        return previous.map(
          (item) =>
            item.id === product.id
              ? {
                  ...item,
                  quantity:
                    item.quantity +
                    1,
                }
              : item
        );
      }

      return [
        ...previous,
        {
          ...product,
          quantity: 1,
        },
      ];
    });
  };

  const updateQuantity = (
    productId: string,
    type: "INC" | "DEC"
  ) => {
    setCart((previous) =>
      previous
        .map((item) => {
          if (
            item.id !== productId
          ) {
            return item;
          }

          return {
            ...item,
            quantity:
              type === "INC"
                ? item.quantity +
                  1
                : item.quantity -
                  1,
          };
        })
        .filter(
          (item) =>
            item.quantity > 0
        )
    );
  };

  const total =
    cart.reduce(
      (sum, item) =>
        sum +
        item.price *
          item.quantity,
      0
    );

  const placeOrder =
    async () => {
      try {
        await fetch(
          "/api/self-order/place-order",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              token,
              items: cart,
            }),
          }
        );

        setOrderStatus(
          "PLACED"
        );
      } catch (error) {
        console.error(error);
      }
    };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading Menu...
      </div>
    );
  }

  if (orderStatus !== "MENU") {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <Card className="w-full max-w-lg">
          <CardContent className="space-y-6 p-8 text-center">
            <h1 className="text-3xl font-bold">
              Order Status
            </h1>

            <Badge className="px-6 py-2 text-lg">
              {orderStatus}
            </Badge>

            <div className="grid gap-3">
              <div>Placed</div>
              <div>To Cook</div>
              <div>Preparing</div>
              <div>Completed</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}

      <div className="sticky top-0 z-50 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between p-4">
          <div>
            <h1 className="text-2xl font-bold">
              {restaurantName}
            </h1>

            <p className="text-sm text-muted-foreground">
              Self Ordering
            </p>
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button>
                <ShoppingCart className="mr-2 h-4 w-4" />

                {cart.length}
              </Button>
            </SheetTrigger>

            <SheetContent>
              <SheetHeader>
                <SheetTitle>
                  Your Cart
                </SheetTitle>
              </SheetHeader>

              <div className="mt-6 space-y-4">
                {cart.map(
                  (item) => (
                    <div
                      key={
                        item.id
                      }
                      className="rounded-lg border p-3"
                    >
                      <div className="flex justify-between">
                        <span>
                          {
                            item.name
                          }
                        </span>

                        <span>
                          ₹
                          {
                            item.price
                          }
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              "DEC"
                            )
                          }
                        >
                          <Minus className="h-4 w-4" />
                        </Button>

                        <span>
                          {
                            item.quantity
                          }
                        </span>

                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              "INC"
                            )
                          }
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                )}

                <div className="border-t pt-4">
                  <div className="mb-4 flex justify-between font-bold">
                    <span>
                      Total
                    </span>

                    <span>
                      ₹{total}
                    </span>
                  </div>

                  <Button
                    className="w-full"
                    disabled={
                      cart.length ===
                      0
                    }
                    onClick={
                      placeOrder
                    }
                  >
                    Place Order
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Search */}

      <div className="mx-auto max-w-7xl p-4">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 h-4 w-4" />

          <Input
            placeholder="Search food..."
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
            className="pl-10"
          />
        </div>

        <Tabs
          value={
            selectedCategory
          }
          onValueChange={
            setSelectedCategory
          }
        >
          <TabsList className="mb-6 flex flex-wrap">
            {categories.map(
              (
                category
              ) => (
                <TabsTrigger
                  key={
                    category
                  }
                  value={
                    category
                  }
                >
                  {category}
                </TabsTrigger>
              )
            )}
          </TabsList>
        </Tabs>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map(
            (product) => (
              <Card
                key={
                  product.id
                }
              >
                <CardContent className="p-4">
                  <h3 className="font-semibold">
                    {
                      product.name
                    }
                  </h3>

                  <p className="mt-2 text-sm text-muted-foreground">
                    {
                      product.description
                    }
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-bold">
                      ₹
                      {
                        product.price
                      }
                    </span>

                    <Button
                      onClick={() =>
                        addToCart(
                          product
                        )
                      }
                    >
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          )}
        </div>
      </div>
    </div>
  );
}