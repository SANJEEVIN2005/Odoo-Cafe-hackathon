import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();
interface PaymentMethod { id: string; cashEnabled: boolean; cardEnabled: boolean; upiEnabled: boolean; upiId: string; updatedAt: string; }

function getOrCreate(): PaymentMethod {
  const existing = tables.read<PaymentMethod>("payment_methods")[0];
  if (existing) return existing;
  return tables.insert<PaymentMethod>("payment_methods", { id: uuidv4(), cashEnabled: true, cardEnabled: true, upiEnabled: false, upiId: "", updatedAt: new Date().toISOString() });
}

router.get("/", (_req: Request, res: Response): void => {
  try { res.json(getOrCreate()); }
  catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { cashEnabled = true, cardEnabled = true, upiEnabled = false, upiId = "" } = req.body;
    const pm = getOrCreate();
    const updated = tables.update<PaymentMethod>("payment_methods", pm.id, { cashEnabled: Boolean(cashEnabled), cardEnabled: Boolean(cardEnabled), upiEnabled: Boolean(upiEnabled), upiId: upiId || "" });
    res.json(updated);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/", (req: Request, res: Response): void => {
  try {
    const { cashEnabled = true, cardEnabled = true, upiEnabled = false, upiId = "" } = req.body;
    const pm = getOrCreate();
    const updated = tables.update<PaymentMethod>("payment_methods", pm.id, { cashEnabled: Boolean(cashEnabled), cardEnabled: Boolean(cardEnabled), upiEnabled: Boolean(upiEnabled), upiId: upiId || "" });
    res.json(updated);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
