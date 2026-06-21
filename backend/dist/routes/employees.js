"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
router.get("/", (_req, res) => {
    try {
        const employees = database_1.tables.read("users")
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(({ password: _pw, ...rest }) => rest);
        res.json(employees);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { name, email, password, role = "CASHIER", isActive = true } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({ message: "Name, email, and password are required" });
            return;
        }
        if (database_1.tables.find("users", u => u.email === email)) {
            res.status(400).json({ message: "Email already exists" });
            return;
        }
        const now = new Date().toISOString();
        const user = database_1.tables.insert("users", {
            id: (0, uuid_1.v4)(), name, email, password: bcryptjs_1.default.hashSync(password, 10),
            role, isActive: Boolean(isActive), createdAt: now, updatedAt: now
        });
        const { password: _pw, ...rest } = user;
        res.status(201).json(rest);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("users", u => u.id === id);
        if (!existing) {
            res.status(404).json({ message: "Employee not found" });
            return;
        }
        const { name, email, password, role, isActive } = req.body;
        const updates = {
            name: name ?? existing.name,
            email: email ?? existing.email,
            role: role ?? existing.role,
            isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
        };
        if (password)
            updates.password = bcryptjs_1.default.hashSync(password, 10);
        const updated = database_1.tables.update("users", id, updates);
        const { password: _pw, ...rest } = updated;
        res.json(rest);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.delete("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const deleted = database_1.tables.delete("users", id);
        if (!deleted) {
            res.status(404).json({ message: "Employee not found" });
            return;
        }
        res.json({ message: "Employee deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.patch("/:id/archive", (req, res) => {
    try {
        const { id } = req.params;
        if (!database_1.tables.find("users", u => u.id === id)) {
            res.status(404).json({ message: "Employee not found" });
            return;
        }
        database_1.tables.update("users", id, { isActive: false });
        res.json({ message: "Employee archived" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
