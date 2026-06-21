import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";
import { updateSessionRevenue } from "./sessions";

const router = Router();

interface OrderItem { id: string; orderId: string; productId: string; productName: string; quantity: number; unitPrice: number; taxRate: number; lineTotal: number; kitchenDone: boolean; createdAt: string; }
interface Order { id: string; orderNumber: string; sessionId: string | null; tableId: string | null; customerId: string | null; status: string; subtotal: number; taxAmount: number; discountAmount: number; totalAmount: number; paymentMethod: string | null; paymentReference: string | null; kitchenStatus: string; createdAt: string; updatedAt: string; }
interface Customer { id: string; name: string; email: string; }
interface CafeTable { id: string; tableNumber: string; }
interface Product { id: string; name: string; }
interface Session { id: string; status: string; }

function getNextOrderNumber(): string {
  const allOrders = tables.read<Order>("orders");
  if (allOrders.length === 0) return "ORD-1001";
  const nums = allOrders.map(o => {
    const m = o.orderNumber.match(/(\d+)$/);
    return m ? parseInt(m[1]) : 0;
  });
  return `ORD-${Math.max(...nums) + 1}`;
}

function enrichOrder(order: Order) {
  const customer = order.customerId ? tables.find<Customer>("customers", c => c.id === order.customerId) : null;
  const table = order.tableId ? tables.find<CafeTable>("tables", t => t.id === order.tableId) : null;
  const items = tables.filter<OrderItem>("order_items", i => i.orderId === order.id).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  return { ...order, customerName: customer?.name || "Guest", tableNumber: table?.tableNumber || null, items };
}

router.get("/", (_req: Request, res: Response): void => {
  try {
    const orders = tables.read<Order>("orders")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(o => {
        const customer = o.customerId ? tables.find<Customer>("customers", c => c.id === o.customerId) : null;
        const table = o.tableId ? tables.find<CafeTable>("tables", t => t.id === o.tableId) : null;
        return { ...o, customerName: customer?.name || "Guest", tableNumber: table?.tableNumber || null };
      });
    res.json(orders);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.get("/kitchen", (_req: Request, res: Response): void => {
  try {
    const kitchenOrders = tables.filter<Order>("orders", o =>
      ["TO_COOK", "PREPARING", "COMPLETED"].includes(o.kitchenStatus) && o.status !== "CANCELLED"
    ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const result = kitchenOrders.map(o => {
      const table = o.tableId ? tables.find<CafeTable>("tables", t => t.id === o.tableId) : null;
      const customer = o.customerId ? tables.find<Customer>("customers", c => c.id === o.customerId) : null;
      const items = tables.filter<OrderItem>("order_items", i => i.orderId === o.id);
      return {
        id: o.id,
        orderNumber: o.orderNumber,
        tableNumber: table?.tableNumber || "N/A",
        customerName: customer?.name || "Guest",
        status: o.kitchenStatus,
        createdAt: o.createdAt,
        items: items.map(i => ({ id: i.id, productName: i.productName, quantity: i.quantity, done: i.kitchenDone }))
      };
    });
    res.json(result);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.get("/:id", (req: Request, res: Response): void => {
  try {
    const order = tables.find<Order>("orders", o => o.id === req.params.id);
    if (!order) { res.status(404).json({ message: "Order not found" }); return; }
    res.json(enrichOrder(order));
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { tableId, customerId, items = [], subtotal = 0, taxAmount = 0, discountAmount = 0, totalAmount = 0, status = "DRAFT" } = req.body;
    const currentSession = tables.filter<Session>("sessions", s => s.status === "OPEN").sort((a, b) => new Date(b as any).getTime())[0];
    const now = new Date().toISOString();
    const id = uuidv4();
    const order = tables.insert<Order>("orders", {
      id, orderNumber: getNextOrderNumber(),
      sessionId: currentSession?.id || null,
      tableId: tableId || null, customerId: customerId || null,
      status, subtotal: Number(subtotal), taxAmount: Number(taxAmount),
      discountAmount: Number(discountAmount), totalAmount: Number(totalAmount),
      paymentMethod: null, paymentReference: null, kitchenStatus: "PENDING",
      createdAt: now, updatedAt: now
    });

    for (const item of items) {
      const product = item.productId ? tables.find<Product>("products", p => p.id === item.productId) : null;
      tables.insert<OrderItem>("order_items", {
        id: uuidv4(), orderId: id, productId: item.productId,
        productName: product?.name || item.productName || "Unknown",
        quantity: Number(item.quantity), unitPrice: Number(item.unitPrice),
        taxRate: Number(item.taxRate || 0), lineTotal: Number(item.lineTotal),
        kitchenDone: false, createdAt: now
      });
    }
    res.status(201).json(enrichOrder(order));
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<Order>("orders", o => o.id === id);
    if (!existing) { res.status(404).json({ message: "Order not found" }); return; }

    const { status, kitchenStatus, customerId, tableId, subtotal, taxAmount, discountAmount, totalAmount, paymentMethod, paymentReference, items } = req.body;

    const updated = tables.update<Order>("orders", id, {
      status: status ?? existing.status,
      kitchenStatus: kitchenStatus ?? existing.kitchenStatus,
      customerId: customerId !== undefined ? (customerId || null) : existing.customerId,
      tableId: tableId !== undefined ? (tableId || null) : existing.tableId,
      subtotal: subtotal !== undefined ? Number(subtotal) : existing.subtotal,
      taxAmount: taxAmount !== undefined ? Number(taxAmount) : existing.taxAmount,
      discountAmount: discountAmount !== undefined ? Number(discountAmount) : existing.discountAmount,
      totalAmount: totalAmount !== undefined ? Number(totalAmount) : existing.totalAmount,
      paymentMethod: paymentMethod ?? existing.paymentMethod,
      paymentReference: paymentReference ?? existing.paymentReference,
    });

    if (items && Array.isArray(items)) {
      tables.write("order_items", tables.filter<OrderItem>("order_items", i => i.orderId !== id));
      const now = new Date().toISOString();
      for (const item of items) {
        const product = item.productId ? tables.find<Product>("products", p => p.id === item.productId) : null;
        tables.insert<OrderItem>("order_items", {
          id: uuidv4(), orderId: id, productId: item.productId,
          productName: product?.name || item.productName || "Unknown",
          quantity: Number(item.quantity), unitPrice: Number(item.unitPrice),
          taxRate: Number(item.taxRate || 0), lineTotal: Number(item.lineTotal),
          kitchenDone: false, createdAt: now
        });
      }
    }

    if (status === "PAID" && existing.status !== "PAID") {
      const finalOrder = tables.find<Order>("orders", o => o.id === id)!;
      if (finalOrder.sessionId) {
        updateSessionRevenue(finalOrder.sessionId, finalOrder.totalAmount, finalOrder.paymentMethod || "CASH");
      }
    }

    res.json(enrichOrder(updated!));
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.delete("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<Order>("orders", o => o.id === id);
    if (!existing) { res.status(404).json({ message: "Order not found" }); return; }
    if (existing.status === "PAID") { res.status(400).json({ message: "Cannot delete paid orders" }); return; }
    tables.delete("orders", id);
    tables.write("order_items", tables.filter<OrderItem>("order_items", i => i.orderId !== id));
    res.json({ message: "Order deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/:id/send-kitchen", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    if (!tables.find<Order>("orders", o => o.id === id)) { res.status(404).json({ message: "Order not found" }); return; }
    tables.update<Order>("orders", id, { kitchenStatus: "TO_COOK" });
    res.json({ message: "Sent to kitchen", kitchenStatus: "TO_COOK" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.patch("/:id/kitchen-status", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const valid = ["PENDING", "TO_COOK", "PREPARING", "COMPLETED"];
    if (!valid.includes(status)) { res.status(400).json({ message: "Invalid kitchen status" }); return; }
    tables.update<Order>("orders", id, { kitchenStatus: status });
    res.json({ message: "Kitchen status updated", kitchenStatus: status });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.patch("/:orderId/items/:itemId/done", (req: Request, res: Response): void => {
  try {
    const { orderId, itemId } = req.params;
    const item = tables.find<OrderItem>("order_items", i => i.id === itemId && i.orderId === orderId);
    if (!item) { res.status(404).json({ message: "Item not found" }); return; }
    tables.update<OrderItem>("order_items", itemId, { kitchenDone: !item.kitchenDone });
    res.json({ done: !item.kitchenDone });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
