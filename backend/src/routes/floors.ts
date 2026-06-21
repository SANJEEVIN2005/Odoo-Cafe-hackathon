import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();
interface Floor { id: string; name: string; createdAt: string; updatedAt: string; }

router.get("/", (_req: Request, res: Response): void => {
  try {
    const floors = tables.read<Floor>("floors").sort((a, b) => a.name.localeCompare(b.name));
    res.json({ data: floors, total: floors.length });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { name } = req.body;
    if (!name) { res.status(400).json({ message: "Name is required" }); return; }
    const now = new Date().toISOString();
    const floor = tables.insert<Floor>("floors", { id: uuidv4(), name, createdAt: now, updatedAt: now });
    res.status(201).json(floor);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<Floor>("floors", f => f.id === id);
    if (!existing) { res.status(404).json({ message: "Floor not found" }); return; }
    const updated = tables.update<Floor>("floors", id, { name: req.body.name ?? existing.name });
    res.json(updated);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.delete("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const deleted = tables.delete("floors", id);
    if (!deleted) { res.status(404).json({ message: "Floor not found" }); return; }
    tables.write("tables", tables.filter("tables", (t: any) => t.floorId !== id));
    res.json({ message: "Floor deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
