import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();
interface CafeTable { id: string; tableNumber: string; seats: number; isActive: boolean; floorId: string; qrToken: string; createdAt: string; updatedAt: string; }
interface Floor { id: string; name: string; }

function withFloor(table: CafeTable) {
  const floor = tables.find<Floor>("floors", f => f.id === table.floorId);
  return { ...table, floorName: floor?.name || "Unknown" };
}

router.get("/", (_req: Request, res: Response): void => {
  try {
    const allTables = tables.read<CafeTable>("tables")
      .sort((a, b) => a.tableNumber.localeCompare(b.tableNumber))
      .map(withFloor);
    res.json({ data: allTables, total: allTables.length });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { tableNumber, seats = 4, isActive = true, floorId } = req.body;
    if (!tableNumber || !floorId) { res.status(400).json({ message: "tableNumber and floorId are required" }); return; }
    const floor = tables.find<Floor>("floors", f => f.id === floorId);
    if (!floor) { res.status(404).json({ message: "Floor not found" }); return; }
    const now = new Date().toISOString();
    const table = tables.insert<CafeTable>("tables", {
      id: uuidv4(), tableNumber, seats: Number(seats), isActive: Boolean(isActive),
      floorId, qrToken: uuidv4(), createdAt: now, updatedAt: now
    });
    res.status(201).json(withFloor(table));
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<CafeTable>("tables", t => t.id === id);
    if (!existing) { res.status(404).json({ message: "Table not found" }); return; }
    const { tableNumber, seats, isActive, floorId } = req.body;
    const updated = tables.update<CafeTable>("tables", id, {
      tableNumber: tableNumber ?? existing.tableNumber,
      seats: seats !== undefined ? Number(seats) : existing.seats,
      isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
      floorId: floorId ?? existing.floorId,
    });
    res.json(withFloor(updated!));
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.delete("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const deleted = tables.delete("tables", id);
    if (!deleted) { res.status(404).json({ message: "Table not found" }); return; }
    res.json({ message: "Table deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.get("/:id/qr", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const table = tables.find<CafeTable>("tables", t => t.id === id);
    if (!table) { res.status(404).json({ message: "Table not found" }); return; }
    const domain = req.headers.host || "localhost:3001";
    res.json({ qrUrl: `http://${domain}/s/${table.qrToken}`, token: table.qrToken });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
