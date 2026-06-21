"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
router.get("/", (_req, res) => {
    try {
        res.json(database_1.tables.read("customers").sort((a, b) => a.name.localeCompare(b.name)));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { name, email = "", phone = "" } = req.body;
        if (!name) {
            res.status(400).json({ message: "Name is required" });
            return;
        }
        const now = new Date().toISOString();
        const customer = database_1.tables.insert("customers", { id: (0, uuid_1.v4)(), name, email, phone, createdAt: now, updatedAt: now });
        res.status(201).json(customer);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("customers", c => c.id === id);
        if (!existing) {
            res.status(404).json({ message: "Customer not found" });
            return;
        }
        const { name, email, phone } = req.body;
        const updated = database_1.tables.update("customers", id, {
            name: name ?? existing.name, email: email ?? existing.email, phone: phone ?? existing.phone
        });
        res.json(updated);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.delete("/:id", (req, res) => {
    try {
        const deleted = database_1.tables.delete("customers", req.params.id);
        if (!deleted) {
            res.status(404).json({ message: "Customer not found" });
            return;
        }
        res.json({ message: "Customer deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
