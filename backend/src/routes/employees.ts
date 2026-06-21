import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import { tables } from "../db/database";

const router = Router();
interface User { id: string; name: string; email: string; password: string; role: string; isActive: boolean; createdAt: string; updatedAt: string; }

router.get("/", (_req: Request, res: Response): void => {
  try {
    const employees = tables.read<User>("users")
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(({ password: _pw, ...rest }) => rest);
    res.json(employees);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { name, email, password, role = "CASHIER", isActive = true } = req.body;
    if (!name || !email || !password) { res.status(400).json({ message: "Name, email, and password are required" }); return; }
    if (tables.find<User>("users", u => u.email === email)) { res.status(400).json({ message: "Email already exists" }); return; }
    const now = new Date().toISOString();
    const user = tables.insert<User>("users", {
      id: uuidv4(), name, email, password: bcrypt.hashSync(password, 10),
      role, isActive: Boolean(isActive), createdAt: now, updatedAt: now
    });
    const { password: _pw, ...rest } = user;
    res.status(201).json(rest);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<User>("users", u => u.id === id);
    if (!existing) { res.status(404).json({ message: "Employee not found" }); return; }
    const { name, email, password, role, isActive } = req.body;
    const updates: Partial<User> = {
      name: name ?? existing.name,
      email: email ?? existing.email,
      role: role ?? existing.role,
      isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
    };
    if (password) updates.password = bcrypt.hashSync(password, 10);
    const updated = tables.update<User>("users", id, updates);
    const { password: _pw, ...rest } = updated!;
    res.json(rest);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.delete("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const deleted = tables.delete("users", id);
    if (!deleted) { res.status(404).json({ message: "Employee not found" }); return; }
    res.json({ message: "Employee deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.patch("/:id/archive", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    if (!tables.find<User>("users", u => u.id === id)) { res.status(404).json({ message: "Employee not found" }); return; }
    tables.update<User>("users", id, { isActive: false });
    res.json({ message: "Employee archived" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
