import { Router, Request, Response } from "express";
import { tables } from "../db/database";

const router = Router();
interface Order { id: string; orderNumber: string; status: string; totalAmount: number; tableId: string | null; customerId: string | null; createdAt: string; }
interface OrderItem { orderId: string; productId: string; productName: string; quantity: number; lineTotal: number; }
interface CafeTable { id: string; tableNumber: string; }

router.get("/", (_req: Request, res: Response): void => {
  try {
    const allOrders = tables.read<Order>("orders");
    const paidOrders = allOrders.filter(o => o.status === "PAID");
    const totalOrders = paidOrders.length;
    const totalRevenue = paidOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const averageOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : "0.00";
    const activeTables = new Set(allOrders.filter(o => o.status === "DRAFT" && o.tableId).map(o => o.tableId)).size;

    const recentOrders = allOrders
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)
      .map(o => {
        const t = o.tableId ? tables.find<CafeTable>("tables", t => t.id === o.tableId) : null;
        return { id: o.id, orderNumber: o.orderNumber, amount: o.totalAmount, status: o.status, tableNumber: t?.tableNumber || "N/A" };
      });

    const itemSales: Record<string, { id: string; name: string; soldCount: number }> = {};
    const paidOrderItems = tables.filter<OrderItem>("order_items", i => paidOrders.some(o => o.id === i.orderId));
    for (const item of paidOrderItems) {
      if (!itemSales[item.productId]) itemSales[item.productId] = { id: item.productId, name: item.productName, soldCount: 0 };
      itemSales[item.productId].soldCount += item.quantity;
    }
    const topProducts = Object.values(itemSales).sort((a, b) => b.soldCount - a.soldCount).slice(0, 5);

    res.json({ totalOrders, totalRevenue: totalRevenue.toFixed(2), averageOrderValue, activeTables, recentOrders, topProducts });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
