"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const uuid_1 = require("uuid");
const database_1 = require("../db/database");
const router = (0, express_1.Router)();
function getOrCreate() {
    const existing = database_1.tables.read("payment_methods")[0];
    if (existing)
        return existing;
    return database_1.tables.insert("payment_methods", { id: (0, uuid_1.v4)(), cashEnabled: true, cardEnabled: true, upiEnabled: false, upiId: "", updatedAt: new Date().toISOString() });
}
router.get("/", (_req, res) => {
    try {
        res.json(getOrCreate());
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.post("/", (req, res) => {
    try {
        const { cashEnabled = true, cardEnabled = true, upiEnabled = false, upiId = "" } = req.body;
        const pm = getOrCreate();
        const updated = database_1.tables.update("payment_methods", pm.id, { cashEnabled: Boolean(cashEnabled), cardEnabled: Boolean(cardEnabled), upiEnabled: Boolean(upiEnabled), upiId: upiId || "" });
        res.json(updated);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
router.put("/", (req, res) => {
    try {
        const { cashEnabled = true, cardEnabled = true, upiEnabled = false, upiId = "" } = req.body;
        const pm = getOrCreate();
        const updated = database_1.tables.update("payment_methods", pm.id, { cashEnabled: Boolean(cashEnabled), cardEnabled: Boolean(cardEnabled), upiEnabled: Boolean(upiEnabled), upiId: upiId || "" });
        res.json(updated);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});
exports.default = router;
