"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
router.get("/", (_req, res) => {
    try {
        const cats = database_1.tables.read("categories").sort((a, b) => a.name.localeCompare(b.name));
        res.json(cats);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { name, color = "#2563eb" } = req.body;
        if (!name) {
            res.status(400).json({ message: "Name is required" });
            return;
        }
        const existing = database_1.tables.find("categories", c => c.name.toLowerCase() === name.toLowerCase());
        if (existing) {
            res.status(400).json({ message: "Category already exists" });
            return;
        }
        const now = new Date().toISOString();
        const cat = database_1.tables.insert("categories", { id: (0, uuid_1.v4)(), name, color, createdAt: now, updatedAt: now });
        res.status(201).json(cat);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("categories", c => c.id === id);
        if (!existing) {
            res.status(404).json({ message: "Category not found" });
            return;
        }
        const { name, color } = req.body;
        const updated = database_1.tables.update("categories", id, { name: name ?? existing.name, color: color ?? existing.color });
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
        const deleted = database_1.tables.delete("categories", id);
        if (!deleted) {
            res.status(404).json({ message: "Category not found" });
            return;
        }
        res.json({ message: "Category deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
