import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();
interface Customer { id: string; name: string; email: string; phone: string; createdAt: string; updatedAt: string; }

router.get("/", (_req: Request, res: Response): void => {
  try { res.json(tables.read<Customer>("customers").sort((a, b) => a.name.localeCompare(b.name))); }
  catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { name, email = "", phone = "" } = req.body;
    if (!name) { res.status(400).json({ message: "Name is required" }); return; }
    const now = new Date().toISOString();
    const customer = tables.insert<Customer>("customers", { id: uuidv4(), name, email, phone, createdAt: now, updatedAt: now });
    res.status(201).json(customer);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<Customer>("customers", c => c.id === id);
    if (!existing) { res.status(404).json({ message: "Customer not found" }); return; }
    const { name, email, phone } = req.body;
    const updated = tables.update<Customer>("customers", id, {
      name: name ?? existing.name, email: email ?? existing.email, phone: phone ?? existing.phone
    });
    res.json(updated);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.delete("/:id", (req: Request, res: Response): void => {
  try {
    const deleted = tables.delete("customers", req.params.id);
    if (!deleted) { res.status(404).json({ message: "Customer not found" }); return; }
    res.json({ message: "Customer deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
