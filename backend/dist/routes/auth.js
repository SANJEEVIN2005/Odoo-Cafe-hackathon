"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || "cafe-pos-secret-key-2024";
router.post("/signup", (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({ message: "Name, email and password are required" });
            return;
        }
        if (database_1.tables.find("users", u => u.email === email)) {
            res.status(400).json({ message: "Email already registered" });
            return;
        }
        const now = new Date().toISOString();
        database_1.tables.insert("users", { id: (0, uuid_1.v4)(), name, email, password: bcryptjs_1.default.hashSync(password, 10), role: "ADMIN", isActive: true, createdAt: now, updatedAt: now });
        res.status(201).json({ message: "Account created successfully" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/login", (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({ message: "Email and password are required" });
            return;
        }
        const user = database_1.tables.find("users", u => u.email === email);
        if (!user || !user.isActive) {
            res.status(401).json({ message: "Invalid email or password" });
            return;
        }
        if (!bcryptjs_1.default.compareSync(password, user.password)) {
            res.status(401).json({ message: "Invalid email or password" });
            return;
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.get("/me", (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
        if (!token) {
            res.status(401).json({ message: "Unauthorized" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        const user = database_1.tables.find("users", u => u.id === decoded.id);
        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }
        const { password: _pw, ...rest } = user;
        res.json(rest);
    }
    catch {
        res.status(401).json({ message: "Invalid token" });
    }
});
exports.default = router;
