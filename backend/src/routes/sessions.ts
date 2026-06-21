import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();
interface Session { id: string; status: string; openedAt: string; closedAt: string | null; totalSales: number; totalOrders: number; cashSales: number; cardSales: number; upiSales: number; createdAt: string; }

router.get("/current", (_req: Request, res: Response): void => {
  try {
    const session = tables.filter<Session>("sessions", s => s.status === "OPEN").sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime())[0] || null;
    res.json(session);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.get("/", (_req: Request, res: Response): void => {
  try {
    const sessions = tables.read<Session>("sessions").sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime());
    res.json(sessions);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/open", (_req: Request, res: Response): void => {
  try {
    const existing = tables.filter<Session>("sessions", s => s.status === "OPEN");
    if (existing.length > 0) { res.status(400).json({ message: "A session is already open" }); return; }
    const now = new Date().toISOString();
    const session = tables.insert<Session>("sessions", { id: uuidv4(), status: "OPEN", openedAt: now, closedAt: null, totalSales: 0, totalOrders: 0, cashSales: 0, cardSales: 0, upiSales: 0, createdAt: now });
    res.status(201).json(session);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/close", (_req: Request, res: Response): void => {
  try {
    const session = tables.filter<Session>("sessions", s => s.status === "OPEN").sort((a, b) => new Date(b.openedAt).getTime() - new Date(a.openedAt).getTime())[0];
    if (!session) { res.status(400).json({ message: "No open session found" }); return; }
    const updated = tables.update<Session>("sessions", session.id, { status: "CLOSED", closedAt: new Date().toISOString() });
    res.json(updated);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export function updateSessionRevenue(sessionId: string, amount: number, paymentMethod: string) {
  const session = tables.find<Session>("sessions", s => s.id === sessionId);
  if (!session) return;
  tables.update<Session>("sessions", sessionId, {
    totalSales: (session.totalSales || 0) + amount,
    totalOrders: (session.totalOrders || 0) + 1,
    cashSales: (session.cashSales || 0) + (paymentMethod === "CASH" ? amount : 0),
    cardSales: (session.cardSales || 0) + (paymentMethod === "CARD" ? amount : 0),
    upiSales: (session.upiSales || 0) + (paymentMethod === "UPI" ? amount : 0),
  });
}

export default router;
