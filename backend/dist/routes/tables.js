"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
function withFloor(table) {
    const floor = database_1.tables.find("floors", f => f.id === table.floorId);
    return { ...table, floorName: floor?.name || "Unknown" };
}
router.get("/", (_req, res) => {
    try {
        const allTables = database_1.tables.read("tables")
            .sort((a, b) => a.tableNumber.localeCompare(b.tableNumber))
            .map(withFloor);
        res.json({ data: allTables, total: allTables.length });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { tableNumber, seats = 4, isActive = true, floorId } = req.body;
        if (!tableNumber || !floorId) {
            res.status(400).json({ message: "tableNumber and floorId are required" });
            return;
        }
        const floor = database_1.tables.find("floors", f => f.id === floorId);
        if (!floor) {
            res.status(404).json({ message: "Floor not found" });
            return;
        }
        const now = new Date().toISOString();
        const table = database_1.tables.insert("tables", {
            id: (0, uuid_1.v4)(), tableNumber, seats: Number(seats), isActive: Boolean(isActive),
            floorId, qrToken: (0, uuid_1.v4)(), createdAt: now, updatedAt: now
        });
        res.status(201).json(withFloor(table));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("tables", t => t.id === id);
        if (!existing) {
            res.status(404).json({ message: "Table not found" });
            return;
        }
        const { tableNumber, seats, isActive, floorId } = req.body;
        const updated = database_1.tables.update("tables", id, {
            tableNumber: tableNumber ?? existing.tableNumber,
            seats: seats !== undefined ? Number(seats) : existing.seats,
            isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
            floorId: floorId ?? existing.floorId,
        });
        res.json(withFloor(updated));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.delete("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const deleted = database_1.tables.delete("tables", id);
        if (!deleted) {
            res.status(404).json({ message: "Table not found" });
            return;
        }
        res.json({ message: "Table deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.get("/:id/qr", (req, res) => {
    try {
        const { id } = req.params;
        const table = database_1.tables.find("tables", t => t.id === id);
        if (!table) {
            res.status(404).json({ message: "Table not found" });
            return;
        }
        const domain = req.headers.host || "localhost:3001";
        res.json({ qrUrl: `http://${domain}/s/${table.qrToken}`, token: table.qrToken });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
