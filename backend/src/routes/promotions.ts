import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();
interface Promotion { id: string; name: string; promotionType: string; minimumQuantity: number; minimumOrderAmount: number; discountPercentage: number; isActive: boolean; createdAt: string; updatedAt: string; }

router.get("/", (_req: Request, res: Response): void => {
  try {
    res.json(tables.read<Promotion>("promotions").sort((a, b) => a.name.localeCompare(b.name)));
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { name, promotionType = "ORDER", minimumQuantity = 1, minimumOrderAmount = 0, discountPercentage, isActive = true } = req.body;
    if (!name || discountPercentage === undefined) { res.status(400).json({ message: "Name and discountPercentage are required" }); return; }
    const now = new Date().toISOString();
    const promo = tables.insert<Promotion>("promotions", { id: uuidv4(), name, promotionType, minimumQuantity: Number(minimumQuantity), minimumOrderAmount: Number(minimumOrderAmount), discountPercentage: Number(discountPercentage), isActive: Boolean(isActive), createdAt: now, updatedAt: now });
    res.status(201).json(promo);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<Promotion>("promotions", p => p.id === id);
    if (!existing) { res.status(404).json({ message: "Promotion not found" }); return; }
    const { name, promotionType, minimumQuantity, minimumOrderAmount, discountPercentage, isActive } = req.body;
    const updated = tables.update<Promotion>("promotions", id, {
      name: name ?? existing.name,
      promotionType: promotionType ?? existing.promotionType,
      minimumQuantity: minimumQuantity !== undefined ? Number(minimumQuantity) : existing.minimumQuantity,
      minimumOrderAmount: minimumOrderAmount !== undefined ? Number(minimumOrderAmount) : existing.minimumOrderAmount,
      discountPercentage: discountPercentage !== undefined ? Number(discountPercentage) : existing.discountPercentage,
      isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
    });
    res.json(updated);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.delete("/:id", (req: Request, res: Response): void => {
  try {
    const deleted = tables.delete("promotions", req.params.id);
    if (!deleted) { res.status(404).json({ message: "Promotion not found" }); return; }
    res.json({ message: "Promotion deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
