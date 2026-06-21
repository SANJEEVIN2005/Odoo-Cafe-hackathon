"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
router.get("/", (_req, res) => {
    try {
        res.json(database_1.tables.read("coupons").sort((a, b) => a.code.localeCompare(b.code)));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { code, discountType = "PERCENTAGE", discountValue, isActive = true } = req.body;
        if (!code || discountValue === undefined) {
            res.status(400).json({ message: "Code and discountValue are required" });
            return;
        }
        const upperCode = String(code).toUpperCase();
        if (database_1.tables.find("coupons", c => c.code === upperCode)) {
            res.status(400).json({ message: "Coupon code already exists" });
            return;
        }
        const now = new Date().toISOString();
        const coupon = database_1.tables.insert("coupons", { id: (0, uuid_1.v4)(), code: upperCode, discountType, discountValue: Number(discountValue), isActive: Boolean(isActive), createdAt: now, updatedAt: now });
        res.status(201).json(coupon);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("coupons", c => c.id === id);
        if (!existing) {
            res.status(404).json({ message: "Coupon not found" });
            return;
        }
        const { code, discountType, discountValue, isActive } = req.body;
        const updated = database_1.tables.update("coupons", id, {
            code: code ? String(code).toUpperCase() : existing.code,
            discountType: discountType ?? existing.discountType,
            discountValue: discountValue !== undefined ? Number(discountValue) : existing.discountValue,
            isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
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
        const deleted = database_1.tables.delete("coupons", req.params.id);
        if (!deleted) {
            res.status(404).json({ message: "Coupon not found" });
            return;
        }
        res.json({ message: "Coupon deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/validate", (req, res) => {
    try {
        const { code, orderTotal = 0 } = req.body;
        if (!code) {
            res.status(400).json({ valid: false, message: "Coupon code is required" });
            return;
        }
        const coupon = database_1.tables.find("coupons", c => c.code === String(code).toUpperCase() && c.isActive);
        if (!coupon) {
            res.json({ valid: false, discountAmount: 0, message: "Invalid or inactive coupon code" });
            return;
        }
        const discountAmount = coupon.discountType === "PERCENTAGE"
            ? (Number(orderTotal) * coupon.discountValue) / 100
            : coupon.discountValue;
        res.json({ valid: true, discountAmount, discountType: coupon.discountType, discountValue: coupon.discountValue, message: `Coupon applied! You save ₹${discountAmount.toFixed(2)}` });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
