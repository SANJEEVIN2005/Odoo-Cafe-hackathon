"use client";

import { useEffect, useState } from "react";

import {
  ShoppingCart,
  IndianRupee,
  Activity,
  Armchair,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";

import { Skeleton } from "@/components/ui/skeleton";

import {
  DashboardResponse,
  getDashboardData,
} from "@/lib/api/dashboard";

export default function DashboardPage() {
  const [data, setData] =
    useState<DashboardResponse | null>(
      null
    );

  const [loading, setLoading] =
    useState<boolean>(true);

  const [error, setError] =
    useState<string>("");

  useEffect(() => {
    const loadDashboard =
      async () => {
        try {
          const result =
            await getDashboardData();

          setData(result);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong"
          );
        } finally {
          setLoading(false);
        }
      };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-500 bg-red-50 p-6 text-red-600">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-lg border p-6">
        No dashboard data found
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}

      <div>
        <h1 className="text-3xl font-bold">
          Dashboard
        </h1>

        <p className="text-muted-foreground">
          Restaurant overview and
          business insights
        </p>
      </div>

      {/* KPI Cards */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Orders
              </p>

              <h2 className="text-3xl font-bold">
                {data.totalOrders}
              </h2>
            </div>

            <ShoppingCart className="h-8 w-8 text-primary" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-muted-foreground">
                Revenue
              </p>

              <h2 className="text-3xl font-bold">
                ₹{data.totalRevenue}
              </h2>
            </div>

            <IndianRupee className="h-8 w-8 text-primary" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-muted-foreground">
                Avg Order
              </p>

              <h2 className="text-3xl font-bold">
                ₹
                {
                  data.averageOrderValue
                }
              </h2>
            </div>

            <Activity className="h-8 w-8 text-primary" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-muted-foreground">
                Active Tables
              </p>

              <h2 className="text-3xl font-bold">
                {data.activeTables}
              </h2>
            </div>

            <Armchair className="h-8 w-8 text-primary" />
          </CardContent>
        </Card>
      </div>

      {/* Tables */}

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Recent Orders */}

        <Card>
          <CardHeader>
            <CardTitle>
              Recent Orders
            </CardTitle>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    Order
                  </TableHead>

                  <TableHead>
                    Table
                  </TableHead>

                  <TableHead>
                    Amount
                  </TableHead>

                  <TableHead>
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {data.recentOrders.map(
                  (order) => (
                    <TableRow
                      key={order.id}
                    >
                      <TableCell>
                        {
                          order.orderNumber
                        }
                      </TableCell>

                      <TableCell>
                        {
                          order.tableNumber
                        }
                      </TableCell>

                      <TableCell>
                        ₹
                        {
                          order.amount
                        }
                      </TableCell>

                      <TableCell>
                        <Badge>
                          {
                            order.status
                          }
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Top Products */}

        <Card>
          <CardHeader>
            <CardTitle>
              Top Products
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {data.topProducts.map(
                (product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <span className="font-medium">
                      {product.name}
                    </span>

                    <Badge>
                      {
                        product.soldCount
                      }{" "}
                      Sold
                    </Badge>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}