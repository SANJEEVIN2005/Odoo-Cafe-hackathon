"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
router.get("/", (_req, res) => {
    try {
        const allOrders = database_1.tables.read("orders");
        const paidOrders = allOrders.filter(o => o.status === "PAID");
        const totalOrders = paidOrders.length;
        const totalRevenue = paidOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
        const averageOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : "0.00";
        const activeTables = new Set(allOrders.filter(o => o.status === "DRAFT" && o.tableId).map(o => o.tableId)).size;
        const recentOrders = allOrders
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 10)
            .map(o => {
            const t = o.tableId ? database_1.tables.find("tables", t => t.id === o.tableId) : null;
            return { id: o.id, orderNumber: o.orderNumber, amount: o.totalAmount, status: o.status, tableNumber: t?.tableNumber || "N/A" };
        });
        const itemSales = {};
        const paidOrderItems = database_1.tables.filter("order_items", i => paidOrders.some(o => o.id === i.orderId));
        for (const item of paidOrderItems) {
            if (!itemSales[item.productId])
                itemSales[item.productId] = { id: item.productId, name: item.productName, soldCount: 0 };
            itemSales[item.productId].soldCount += item.quantity;
        }
        const topProducts = Object.values(itemSales).sort((a, b) => b.soldCount - a.soldCount).slice(0, 5);
        res.json({ totalOrders, totalRevenue: totalRevenue.toFixed(2), averageOrderValue, activeTables, recentOrders, topProducts });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
