"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const sessions_1 = require("./sessions");
const router = (0, express_1.Router)();
function getNextOrderNumber() {
    const allOrders = database_1.tables.read("orders");
    if (allOrders.length === 0)
        return "ORD-1001";
    const nums = allOrders.map(o => {
        const m = o.orderNumber.match(/(\d+)$/);
        return m ? parseInt(m[1]) : 0;
    });
    return `ORD-${Math.max(...nums) + 1}`;
}
function enrichOrder(order) {
    const customer = order.customerId ? database_1.tables.find("customers", c => c.id === order.customerId) : null;
    const table = order.tableId ? database_1.tables.find("tables", t => t.id === order.tableId) : null;
    const items = database_1.tables.filter("order_items", i => i.orderId === order.id).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    return { ...order, customerName: customer?.name || "Guest", tableNumber: table?.tableNumber || null, items };
}
router.get("/", (_req, res) => {
    try {
        const orders = database_1.tables.read("orders")
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map(o => {
            const customer = o.customerId ? database_1.tables.find("customers", c => c.id === o.customerId) : null;
            const table = o.tableId ? database_1.tables.find("tables", t => t.id === o.tableId) : null;
            return { ...o, customerName: customer?.name || "Guest", tableNumber: table?.tableNumber || null };
        });
        res.json(orders);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.get("/kitchen", (_req, res) => {
    try {
        const kitchenOrders = database_1.tables.filter("orders", o => ["TO_COOK", "PREPARING", "COMPLETED"].includes(o.kitchenStatus) && o.status !== "CANCELLED").sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        const result = kitchenOrders.map(o => {
            const table = o.tableId ? database_1.tables.find("tables", t => t.id === o.tableId) : null;
            const customer = o.customerId ? database_1.tables.find("customers", c => c.id === o.customerId) : null;
            const items = database_1.tables.filter("order_items", i => i.orderId === o.id);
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
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.get("/:id", (req, res) => {
    try {
        const order = database_1.tables.find("orders", o => o.id === req.params.id);
        if (!order) {
            res.status(404).json({ message: "Order not found" });
            return;
        }
        res.json(enrichOrder(order));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { tableId, customerId, items = [], subtotal = 0, taxAmount = 0, discountAmount = 0, totalAmount = 0, status = "DRAFT" } = req.body;
        const currentSession = database_1.tables.filter("sessions", s => s.status === "OPEN").sort((a, b) => new Date(b).getTime())[0];
        const now = new Date().toISOString();
        const id = (0, uuid_1.v4)();
        const order = database_1.tables.insert("orders", {
            id, orderNumber: getNextOrderNumber(),
            sessionId: currentSession?.id || null,
            tableId: tableId || null, customerId: customerId || null,
            status, subtotal: Number(subtotal), taxAmount: Number(taxAmount),
            discountAmount: Number(discountAmount), totalAmount: Number(totalAmount),
            paymentMethod: null, paymentReference: null, kitchenStatus: "PENDING",
            createdAt: now, updatedAt: now
        });
        for (const item of items) {
            const product = item.productId ? database_1.tables.find("products", p => p.id === item.productId) : null;
            database_1.tables.insert("order_items", {
                id: (0, uuid_1.v4)(), orderId: id, productId: item.productId,
                productName: product?.name || item.productName || "Unknown",
                quantity: Number(item.quantity), unitPrice: Number(item.unitPrice),
                taxRate: Number(item.taxRate || 0), lineTotal: Number(item.lineTotal),
                kitchenDone: false, createdAt: now
            });
        }
        res.status(201).json(enrichOrder(order));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("orders", o => o.id === id);
        if (!existing) {
            res.status(404).json({ message: "Order not found" });
            return;
        }
        const { status, kitchenStatus, customerId, tableId, subtotal, taxAmount, discountAmount, totalAmount, paymentMethod, paymentReference, items } = req.body;
        const updated = database_1.tables.update("orders", id, {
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
            database_1.tables.write("order_items", database_1.tables.filter("order_items", i => i.orderId !== id));
            const now = new Date().toISOString();
            for (const item of items) {
                const product = item.productId ? database_1.tables.find("products", p => p.id === item.productId) : null;
                database_1.tables.insert("order_items", {
                    id: (0, uuid_1.v4)(), orderId: id, productId: item.productId,
                    productName: product?.name || item.productName || "Unknown",
                    quantity: Number(item.quantity), unitPrice: Number(item.unitPrice),
                    taxRate: Number(item.taxRate || 0), lineTotal: Number(item.lineTotal),
                    kitchenDone: false, createdAt: now
                });
            }
        }
        if (status === "PAID" && existing.status !== "PAID") {
            const finalOrder = database_1.tables.find("orders", o => o.id === id);
            if (finalOrder.sessionId) {
                (0, sessions_1.updateSessionRevenue)(finalOrder.sessionId, finalOrder.totalAmount, finalOrder.paymentMethod || "CASH");
            }
        }
        res.json(enrichOrder(updated));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.delete("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("orders", o => o.id === id);
        if (!existing) {
            res.status(404).json({ message: "Order not found" });
            return;
        }
        if (existing.status === "PAID") {
            res.status(400).json({ message: "Cannot delete paid orders" });
            return;
        }
        database_1.tables.delete("orders", id);
        database_1.tables.write("order_items", database_1.tables.filter("order_items", i => i.orderId !== id));
        res.json({ message: "Order deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/:id/send-kitchen", (req, res) => {
    try {
        const { id } = req.params;
        if (!database_1.tables.find("orders", o => o.id === id)) {
            res.status(404).json({ message: "Order not found" });
            return;
        }
        database_1.tables.update("orders", id, { kitchenStatus: "TO_COOK" });
        res.json({ message: "Sent to kitchen", kitchenStatus: "TO_COOK" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.patch("/:id/kitchen-status", (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const valid = ["PENDING", "TO_COOK", "PREPARING", "COMPLETED"];
        if (!valid.includes(status)) {
            res.status(400).json({ message: "Invalid kitchen status" });
            return;
        }
        database_1.tables.update("orders", id, { kitchenStatus: status });
        res.json({ message: "Kitchen status updated", kitchenStatus: status });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.patch("/:orderId/items/:itemId/done", (req, res) => {
    try {
        const { orderId, itemId } = req.params;
        const item = database_1.tables.find("order_items", i => i.id === itemId && i.orderId === orderId);
        if (!item) {
            res.status(404).json({ message: "Item not found" });
            return;
        }
        database_1.tables.update("order_items", itemId, { kitchenDone: !item.kitchenDone });
        res.json({ done: !item.kitchenDone });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
