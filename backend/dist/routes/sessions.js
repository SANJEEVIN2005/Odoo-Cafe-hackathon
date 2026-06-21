"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateSessionRevenue = updateSessionRevenue;
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
router.get("/current", (_req, res) => {
    try {
        const session = database_1.tables.filter("sessions", s => s.status === "OPEN").sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime())[0] || null;
        res.json(session);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.get("/", (_req, res) => {
    try {
        const sessions = database_1.tables.read("sessions").sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime());
        res.json(sessions);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/open", (_req, res) => {
    try {
        const existing = database_1.tables.filter("sessions", s => s.status === "OPEN");
        if (existing.length > 0) {
            res.status(400).json({ message: "A session is already open" });
            return;
        }
        const now = new Date().toISOString();
        const session = database_1.tables.insert("sessions", { id: (0, uuid_1.v4)(), status: "OPEN", openedAt: now, closedAt: null, totalSales: 0, totalOrders: 0, cashSales: 0, cardSales: 0, upiSales: 0, createdAt: now });
        res.status(201).json(session);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/close", (_req, res) => {
    try {
        const session = database_1.tables.filter("sessions", s => s.status === "OPEN").sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime())[0];
        if (!session) {
            res.status(400).json({ message: "No open session found" });
            return;
        }
        const updated = database_1.tables.update("sessions", session.id, { status: "CLOSED", closedAt: new Date().toISOString() });
        res.json(updated);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
function updateSessionRevenue(sessionId, amount, paymentMethod) {
    const session = database_1.tables.find("sessions", s => s.id === sessionId);
    if (!session)
        return;
    database_1.tables.update("sessions", sessionId, {
        totalSales: (session.totalSales || 0) + amount,
        totalOrders: (session.totalOrders || 0) + 1,
        cashSales: (session.cashSales || 0) + (paymentMethod === "CASH" ? amount : 0),
        cardSales: (session.cardSales || 0) + (paymentMethod === "CARD" ? amount : 0),
        upiSales: (session.upiSales || 0) + (paymentMethod === "UPI" ? amount : 0),
    });
}
exports.default = router;
