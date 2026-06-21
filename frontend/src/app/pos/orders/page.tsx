"use client";

import { useEffect, useMemo, useState } from "react";

import Link from "next/link";

import {
  Search,
  Eye,
  Pencil,
  Trash2,
  Receipt,
  RefreshCw,
} from "lucide-react";

import { Input } from "@/components/ui/input";

import { Button } from "@/components/ui/button";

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

import {
  Badge,
} from "@/components/ui/badge";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  status:
    | "DRAFT"
    | "PAID"
    | "CANCELLED";

  createdAt: string;
}

export default function OrdersPage() {
  const [orders, setOrders] =
    useState<Order[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response =
        await fetch("/api/orders");

      if (!response.ok) {
        throw new Error(
          "Failed to load orders"
        );
      }

      const data =
        await response.json();

      setOrders(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders =
    useMemo(() => {
      return orders.filter(
        (order) => {
          const matchesSearch =
            order.orderNumber
              .toLowerCase()
              .includes(
                search.toLowerCase()
              ) ||
            order.customerName
              .toLowerCase()
              .includes(
                search.toLowerCase()
              );

          const matchesStatus =
            statusFilter === "ALL"
              ? true
              : order.status ===
                statusFilter;

          return (
            matchesSearch &&
            matchesStatus
          );
        }
      );
    }, [
      orders,
      search,
      statusFilter,
    ]);

  const deleteOrder =
    async (
      orderId: string
    ): Promise<void> => {
      const confirmed =
        window.confirm(
          "Delete this draft order?"
        );

      if (!confirmed) return;

      try {
        const response =
          await fetch(
            `/api/orders/${orderId}`,
            {
              method: "DELETE",
            }
          );

        if (!response.ok) {
          throw new Error(
            "Delete failed"
          );
        }

        fetchOrders();
      } catch (error) {
        console.error(error);
      }
    };

  const getStatusBadge =
    (
      status: Order["status"]
    ) => {
      switch (status) {
        case "PAID":
          return (
            <Badge>
              Paid
            </Badge>
          );

        case "DRAFT":
          return (
            <Badge variant="secondary">
              Draft
            </Badge>
          );

        case "CANCELLED":
          return (
            <Badge variant="destructive">
              Cancelled
            </Badge>
          );

        default:
          return (
            <Badge>
              Unknown
            </Badge>
          );
      }
    };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Orders
          </h1>

          <p className="text-muted-foreground">
            Manage all POS orders
          </p>
        </div>

        <Button
          onClick={fetchOrders}
          variant="outline"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Filters */}

      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

              <Input
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
                placeholder="Search order or customer..."
                className="pl-10"
              />
            </div>

            <Select
              value={statusFilter}
              onValueChange={
                setStatusFilter
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ALL">
                  All Status
                </SelectItem>

                <SelectItem value="DRAFT">
                  Draft
                </SelectItem>

                <SelectItem value="PAID">
                  Paid
                </SelectItem>

                <SelectItem value="CANCELLED">
                  Cancelled
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Loading */}

      {loading && (
        <Card>
          <CardContent className="flex h-40 items-center justify-center">
            Loading orders...
          </CardContent>
        </Card>
      )}

      {/* Empty */}

      {!loading &&
        filteredOrders.length ===
          0 && (
          <Card>
            <CardContent className="flex h-40 flex-col items-center justify-center gap-3">
              <Receipt className="h-10 w-10 text-muted-foreground" />

              <p>
                No orders found
              </p>
            </CardContent>
          </Card>
        )}

      {/* Orders Table */}

      {!loading &&
        filteredOrders.length >
          0 && (
          <Card>
            <CardHeader>
              <CardTitle>
                Order List
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        Order No
                      </TableHead>

                      <TableHead>
                        Customer
                      </TableHead>

                      <TableHead>
                        Amount
                      </TableHead>

                      <TableHead>
                        Status
                      </TableHead>

                      <TableHead>
                        Date
                      </TableHead>

                      <TableHead>
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {filteredOrders.map(
                      (order) => (
                        <TableRow
                          key={
                            order.id
                          }
                        >
                          <TableCell>
                            {
                              order.orderNumber
                            }
                          </TableCell>

                          <TableCell>
                            {
                              order.customerName
                            }
                          </TableCell>

                          <TableCell>
                            ₹
                            {order.totalAmount.toFixed(
                              2
                            )}
                          </TableCell>

                          <TableCell>
                            {getStatusBadge(
                              order.status
                            )}
                          </TableCell>

                          <TableCell>
                            {new Date(
                              order.createdAt
                            ).toLocaleDateString()}
                          </TableCell>

                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="icon"
                                variant="outline"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>

                              {order.status ===
                                "DRAFT" && (
                                <>
                                  <Link
                                    href={`/pos/terminal?orderId=${order.id}`}
                                  >
                                    <Button
                                      size="icon"
                                      variant="outline"
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                  </Link>

                                  <Button
                                    size="icon"
                                    variant="destructive"
                                    onClick={() =>
                                      deleteOrder(
                                        order.id
                                      )
                                    }
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
    </div>
  );
}