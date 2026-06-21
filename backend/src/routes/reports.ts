import { Router, Request, Response } from "express";
import { tables } from "../db/database";

const router = Router();
interface Order { id: string; status: string; totalAmount: number; paymentMethod: string | null; tableId: string | null; customerId: string | null; createdAt: string; orderNumber: string; }
interface OrderItem { orderId: string; productId: string; productName: string; quantity: number; lineTotal: number; }
interface Product { id: string; categoryId: string; }
interface Category { id: string; name: string; }
interface Customer { id: string; name: string; }

function filterByPeriod(orders: Order[], period: string): Order[] {
  const now = new Date();
  return orders.filter(o => {
    const d = new Date(o.createdAt);
    if (period === "today") {
      return d.toDateString() === now.toDateString();
    } else if (period === "week") {
      const weekAgo = new Date(now); weekAgo.setDate(weekAgo.getDate() - 7);
      return d >= weekAgo;
    } else if (period === "month") {
      const monthAgo = new Date(now); monthAgo.setDate(monthAgo.getDate() - 30);
      return d >= monthAgo;
    }
    return true;
  });
}

router.get("/", (req: Request, res: Response): void => {
  try {
    const period = (req.query.period as string) || "month";
    const allOrders = tables.read<Order>("orders");
    const periodOrders = filterByPeriod(allOrders, period).filter(o => o.status === "PAID");

    const totalOrders = periodOrders.length;
    const totalRevenue = periodOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const revenueTrend: Record<string, number> = {};
    const ordersTrend: Record<string, number> = {};
    for (const o of periodOrders) {
      const date = o.createdAt.split("T")[0];
      revenueTrend[date] = (revenueTrend[date] || 0) + o.totalAmount;
      ordersTrend[date] = (ordersTrend[date] || 0) + 1;
    }

    const orderIds = new Set(periodOrders.map(o => o.id));
    const items = tables.filter<OrderItem>("order_items", i => orderIds.has(i.orderId));

    const catRevenue: Record<string, number> = {};
    for (const item of items) {
      const product = tables.find<Product>("products", p => p.id === item.productId);
      const cat = product?.categoryId ? tables.find<Category>("categories", c => c.id === product.categoryId) : null;
      const catName = cat?.name || "Uncategorized";
      catRevenue[catName] = (catRevenue[catName] || 0) + item.lineTotal;
    }

    const productSales: Record<string, { name: string; quantity: number; revenue: number }> = {};
    for (const item of items) {
      if (!productSales[item.productName]) productSales[item.productName] = { name: item.productName, quantity: 0, revenue: 0 };
      productSales[item.productName].quantity += item.quantity;
      productSales[item.productName].revenue += item.lineTotal;
    }

    const topOrders = periodOrders.sort((a, b) => b.totalAmount - a.totalAmount).slice(0, 10).map(o => {
      const customer = o.customerId ? tables.find<Customer>("customers", c => c.id === o.customerId) : null;
      return { orderNumber: o.orderNumber, totalAmount: o.totalAmount, createdAt: o.createdAt, customerName: customer?.name || "Guest" };
    });

    res.json({
      summary: { totalOrders, totalRevenue: totalRevenue.toFixed(2), averageOrderValue: averageOrderValue.toFixed(2) },
      revenueTrend: Object.entries(revenueTrend).sort(([a], [b]) => a.localeCompare(b)).map(([date, revenue]) => ({ date, revenue })),
      ordersTrend: Object.entries(ordersTrend).sort(([a], [b]) => a.localeCompare(b)).map(([date, orders]) => ({ date, orders })),
      categoryDistribution: Object.entries(catRevenue).sort(([, a], [, b]) => b - a).slice(0, 5).map(([name, value]) => ({ name, value })),
      topOrders,
      topProducts: Object.values(productSales).sort((a, b) => b.revenue - a.revenue).slice(0, 10),
      topCategories: Object.entries(catRevenue).sort(([, a], [, b]) => b - a).slice(0, 5).map(([name, revenue]) => ({ name, revenue }))
    });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
