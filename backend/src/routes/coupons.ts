import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();
interface Coupon { id: string; code: string; discountType: string; discountValue: number; isActive: boolean; createdAt: string; updatedAt: string; }

router.get("/", (_req: Request, res: Response): void => {
  try {
    res.json(tables.read<Coupon>("coupons").sort((a, b) => a.code.localeCompare(b.code)));
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { code, discountType = "PERCENTAGE", discountValue, isActive = true } = req.body;
    if (!code || discountValue === undefined) { res.status(400).json({ message: "Code and discountValue are required" }); return; }
    const upperCode = String(code).toUpperCase();
    if (tables.find<Coupon>("coupons", c => c.code === upperCode)) { res.status(400).json({ message: "Coupon code already exists" }); return; }
    const now = new Date().toISOString();
    const coupon = tables.insert<Coupon>("coupons", { id: uuidv4(), code: upperCode, discountType, discountValue: Number(discountValue), isActive: Boolean(isActive), createdAt: now, updatedAt: now });
    res.status(201).json(coupon);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<Coupon>("coupons", c => c.id === id);
    if (!existing) { res.status(404).json({ message: "Coupon not found" }); return; }
    const { code, discountType, discountValue, isActive } = req.body;
    const updated = tables.update<Coupon>("coupons", id, {
      code: code ? String(code).toUpperCase() : existing.code,
      discountType: discountType ?? existing.discountType,
      discountValue: discountValue !== undefined ? Number(discountValue) : existing.discountValue,
      isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
    });
    res.json(updated);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.delete("/:id", (req: Request, res: Response): void => {
  try {
    const deleted = tables.delete("coupons", req.params.id);
    if (!deleted) { res.status(404).json({ message: "Coupon not found" }); return; }
    res.json({ message: "Coupon deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/validate", (req: Request, res: Response): void => {
  try {
    const { code, orderTotal = 0 } = req.body;
    if (!code) { res.status(400).json({ valid: false, message: "Coupon code is required" }); return; }
    const coupon = tables.find<Coupon>("coupons", c => c.code === String(code).toUpperCase() && c.isActive);
    if (!coupon) { res.json({ valid: false, discountAmount: 0, message: "Invalid or inactive coupon code" }); return; }
    const discountAmount = coupon.discountType === "PERCENTAGE"
      ? (Number(orderTotal) * coupon.discountValue) / 100
      : coupon.discountValue;
    res.json({ valid: true, discountAmount, discountType: coupon.discountType, discountValue: coupon.discountValue, message: `Coupon applied! You save ₹${discountAmount.toFixed(2)}` });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
