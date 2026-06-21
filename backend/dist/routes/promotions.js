"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
router.get("/", (_req, res) => {
    try {
        res.json(database_1.tables.read("promotions").sort((a, b) => a.name.localeCompare(b.name)));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { name, promotionType = "ORDER", minimumQuantity = 1, minimumOrderAmount = 0, discountPercentage, isActive = true } = req.body;
        if (!name || discountPercentage === undefined) {
            res.status(400).json({ message: "Name and discountPercentage are required" });
            return;
        }
        const now = new Date().toISOString();
        const promo = database_1.tables.insert("promotions", { id: (0, uuid_1.v4)(), name, promotionType, minimumQuantity: Number(minimumQuantity), minimumOrderAmount: Number(minimumOrderAmount), discountPercentage: Number(discountPercentage), isActive: Boolean(isActive), createdAt: now, updatedAt: now });
        res.status(201).json(promo);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("promotions", p => p.id === id);
        if (!existing) {
            res.status(404).json({ message: "Promotion not found" });
            return;
        }
        const { name, promotionType, minimumQuantity, minimumOrderAmount, discountPercentage, isActive } = req.body;
        const updated = database_1.tables.update("promotions", id, {
            name: name ?? existing.name,
            promotionType: promotionType ?? existing.promotionType,
            minimumQuantity: minimumQuantity !== undefined ? Number(minimumQuantity) : existing.minimumQuantity,
            minimumOrderAmount: minimumOrderAmount !== undefined ? Number(minimumOrderAmount) : existing.minimumOrderAmount,
            discountPercentage: discountPercentage !== undefined ? Number(discountPercentage) : existing.discountPercentage,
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
        const deleted = database_1.tables.delete("promotions", req.params.id);
        if (!deleted) {
            res.status(404).json({ message: "Promotion not found" });
            return;
        }
        res.json({ message: "Promotion deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
