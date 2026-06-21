import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "cafe-pos-secret-key-2024";
interface User { id: string; name: string; email: string; password: string; role: string; isActive: boolean; createdAt: string; updatedAt: string; }

router.post("/signup", (req: Request, res: Response): void => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) { res.status(400).json({ message: "Name, email and password are required" }); return; }
    if (tables.find<User>("users", u => u.email === email)) { res.status(400).json({ message: "Email already registered" }); return; }
    const now = new Date().toISOString();
    tables.insert<User>("users", { id: uuidv4(), name, email, password: bcrypt.hashSync(password, 10), role: "ADMIN", isActive: true, createdAt: now, updatedAt: now });
    res.status(201).json({ message: "Account created successfully" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/login", (req: Request, res: Response): void => {
  try {
    const { email, password } = req.body;
    if (!email || !password) { res.status(400).json({ message: "Email and password are required" }); return; }
    const user = tables.find<User>("users", u => u.email === email);
    if (!user || !user.isActive) { res.status(401).json({ message: "Invalid email or password" }); return; }
    if (!bcrypt.compareSync(password, user.password)) { res.status(401).json({ message: "Invalid email or password" }); return; }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.get("/me", (req: Request, res: Response): void => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) { res.status(401).json({ message: "Unauthorized" }); return; }
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    const user = tables.find<User>("users", u => u.id === decoded.id);
    if (!user) { res.status(404).json({ message: "User not found" }); return; }
    const { password: _pw, ...rest } = user;
    res.json(rest);
  } catch { res.status(401).json({ message: "Invalid token" }); }
});

export default router;
