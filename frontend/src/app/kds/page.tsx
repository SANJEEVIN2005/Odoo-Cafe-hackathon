"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, ChefHat, RefreshCw } from "lucide-react";
import KdsTicketCard, { KitchenOrderItem, KitchenOrderStatus } from "@/components/kds/KdsTicketCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface KitchenOrder {
  id: string;
  orderNumber: string;
  tableNumber: string;
  createdAt: string;
  status: KitchenOrderStatus;
  items: KitchenOrderItem[];
}

const POLL_INTERVAL = 8000;

export default function KdsPage() {
  const [search, setSearch] = useState<string>("");
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchKitchenOrders = useCallback(async () => {
    try {
      const response = await fetch("/api/orders/kitchen");
      if (!response.ok) throw new Error("Failed to fetch kitchen orders");
      const data = await response.json();
      setOrders(
        data.map((o: any) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          tableNumber: o.tableNumber || "N/A",
          createdAt: o.createdAt,
          status: o.status as KitchenOrderStatus,
          items: (o.items || []).map((i: any) => ({
            id: i.id,
            productName: i.productName,
            quantity: i.quantity,
          })),
        }))
      );
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Kitchen fetch error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKitchenOrders();
    const interval = setInterval(fetchKitchenOrders, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchKitchenOrders]);

  const handleStatusChange = async (orderId: string, status: KitchenOrderStatus) => {
    try {
      await fetch(`/api/orders/${orderId}/kitchen-status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    } catch (error) {
      console.error("Status update error:", error);
    }
  };

  const filteredOrders = useMemo(() => {
    const query = search.toLowerCase();
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(query) ||
        o.tableNumber.toLowerCase().includes(query)
    );
  }, [orders, search]);

  const toCookOrders = filteredOrders.filter((o) => o.status === "TO_COOK");
  const preparingOrders = filteredOrders.filter((o) => o.status === "PREPARING");
  const completedOrders = filteredOrders.filter((o) => o.status === "COMPLETED");

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ChefHat className="h-8 w-8" />
            <div>
              <h1 className="text-3xl font-bold">Kitchen Display System</h1>
              <p className="text-muted-foreground">Real-Time Kitchen Order Management</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-sm text-muted-foreground">
                Updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <Button onClick={fetchKitchenOrders} variant="outline" size="sm">
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search order number or table..."
          value={search}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading && (
        <div className="flex h-40 items-center justify-center">
          <p className="text-muted-foreground">Loading kitchen orders...</p>
        </div>
      )}

      {!loading && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-orange-600">To Cook ({toCookOrders.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {toCookOrders.length === 0 ? (
                <div className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No Orders</div>
              ) : (
                toCookOrders.map((order) => (
                  <KdsTicketCard
                    key={order.id}
                    orderId={order.id}
                    orderNumber={order.orderNumber}
                    tableNumber={order.tableNumber}
                    createdAt={order.createdAt}
                    status={order.status}
                    items={order.items}
                    onStatusChange={handleStatusChange}
                  />
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-blue-600">Preparing ({preparingOrders.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {preparingOrders.length === 0 ? (
                <div className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No Orders</div>
              ) : (
                preparingOrders.map((order) => (
                  <KdsTicketCard
                    key={order.id}
                    orderId={order.id}
                    orderNumber={order.orderNumber}
                    tableNumber={order.tableNumber}
                    createdAt={order.createdAt}
                    status={order.status}
                    items={order.items}
                    onStatusChange={handleStatusChange}
                  />
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-green-600">Completed ({completedOrders.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {completedOrders.length === 0 ? (
                <div className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No Orders</div>
              ) : (
                completedOrders.map((order) => (
                  <KdsTicketCard
                    key={order.id}
                    orderId={order.id}
                    orderNumber={order.orderNumber}
                    tableNumber={order.tableNumber}
                    createdAt={order.createdAt}
                    status={order.status}
                    items={order.items}
                    onStatusChange={handleStatusChange}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
