"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
router.get("/", (_req, res) => {
    try {
        const floors = database_1.tables.read("floors").sort((a, b) => a.name.localeCompare(b.name));
        res.json({ data: floors, total: floors.length });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { name } = req.body;
        if (!name) {
            res.status(400).json({ message: "Name is required" });
            return;
        }
        const now = new Date().toISOString();
        const floor = database_1.tables.insert("floors", { id: (0, uuid_1.v4)(), name, createdAt: now, updatedAt: now });
        res.status(201).json(floor);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("floors", f => f.id === id);
        if (!existing) {
            res.status(404).json({ message: "Floor not found" });
            return;
        }
        const updated = database_1.tables.update("floors", id, { name: req.body.name ?? existing.name });
        res.json(updated);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.delete("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const deleted = database_1.tables.delete("floors", id);
        if (!deleted) {
            res.status(404).json({ message: "Floor not found" });
            return;
        }
        database_1.tables.write("tables", database_1.tables.filter("tables", (t) => t.floorId !== id));
        res.json({ message: "Floor deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
