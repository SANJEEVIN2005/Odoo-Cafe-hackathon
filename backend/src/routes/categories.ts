import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();

interface Category { id: string; name: string; color: string; createdAt: string; updatedAt: string; }

router.get("/", (_req: Request, res: Response): void => {
  try {
    const cats = tables.read<Category>("categories").sort((a, b) => a.name.localeCompare(b.name));
    res.json(cats);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { name, color = "#2563eb" } = req.body;
    if (!name) { res.status(400).json({ message: "Name is required" }); return; }
    const existing = tables.find<Category>("categories", c => c.name.toLowerCase() === name.toLowerCase());
    if (existing) { res.status(400).json({ message: "Category already exists" }); return; }
    const now = new Date().toISOString();
    const cat = tables.insert<Category>("categories", { id: uuidv4(), name, color, createdAt: now, updatedAt: now });
    res.status(201).json(cat);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<Category>("categories", c => c.id === id);
    if (!existing) { res.status(404).json({ message: "Category not found" }); return; }
    const { name, color } = req.body;
    const updated = tables.update<Category>("categories", id, { name: name ?? existing.name, color: color ?? existing.color });
    res.json(updated);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.delete("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const deleted = tables.delete("categories", id);
    if (!deleted) { res.status(404).json({ message: "Category not found" }); return; }
    res.json({ message: "Category deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
