"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
function withCategory(product) {
    const cat = product.categoryId ? database_1.tables.find("categories", c => c.id === product.categoryId) : null;
    return { ...product, categoryName: cat?.name || "Uncategorized", categoryColor: cat?.color || "#888" };
}
router.get("/", (_req, res) => {
    try {
        const products = database_1.tables.read("products")
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(withCategory);
        res.json(products);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { name, categoryId, price, tax = 0, description = "", unitOfMeasure = "piece" } = req.body;
        if (!name || price === undefined) {
            res.status(400).json({ message: "Name and price are required" });
            return;
        }
        const now = new Date().toISOString();
        const product = database_1.tables.insert("products", {
            id: (0, uuid_1.v4)(), name, categoryId: categoryId || "", price: Number(price), tax: Number(tax),
            description, unitOfMeasure, isAvailable: true, createdAt: now, updatedAt: now
        });
        res.status(201).json(withCategory(product));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const existing = database_1.tables.find("products", p => p.id === id);
        if (!existing) {
            res.status(404).json({ message: "Product not found" });
            return;
        }
        const { name, categoryId, price, tax, description, unitOfMeasure, isAvailable } = req.body;
        const updated = database_1.tables.update("products", id, {
            name: name ?? existing.name,
            categoryId: categoryId !== undefined ? (categoryId || "") : existing.categoryId,
            price: price !== undefined ? Number(price) : existing.price,
            tax: tax !== undefined ? Number(tax) : existing.tax,
            description: description ?? existing.description,
            unitOfMeasure: unitOfMeasure ?? existing.unitOfMeasure,
            isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : existing.isAvailable,
        });
        res.json(withCategory(updated));
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.delete("/:id", (req, res) => {
    try {
        const { id } = req.params;
        const deleted = database_1.tables.delete("products", id);
        if (!deleted) {
            res.status(404).json({ message: "Product not found" });
            return;
        }
        res.json({ message: "Product deleted" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
