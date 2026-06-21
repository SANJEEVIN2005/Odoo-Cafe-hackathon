import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { tables } from "../db/database";

const router = Router();

interface Product { id: string; name: string; categoryId: string; price: number; tax: number; description: string; unitOfMeasure: string; isAvailable: boolean; createdAt: string; updatedAt: string; }
interface Category { id: string; name: string; color: string; }

function withCategory(product: Product) {
  const cat = product.categoryId ? tables.find<Category>("categories", c => c.id === product.categoryId) : null;
  return { ...product, categoryName: cat?.name || "Uncategorized", categoryColor: cat?.color || "#888" };
}

router.get("/", (_req: Request, res: Response): void => {
  try {
    const products = tables.read<Product>("products")
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(withCategory);
    res.json(products);
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.post("/", (req: Request, res: Response): void => {
  try {
    const { name, categoryId, price, tax = 0, description = "", unitOfMeasure = "piece" } = req.body;
    if (!name || price === undefined) { res.status(400).json({ message: "Name and price are required" }); return; }
    const now = new Date().toISOString();
    const product = tables.insert<Product>("products", {
      id: uuidv4(), name, categoryId: categoryId || "", price: Number(price), tax: Number(tax),
      description, unitOfMeasure, isAvailable: true, createdAt: now, updatedAt: now
    });
    res.status(201).json(withCategory(product));
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.put("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const existing = tables.find<Product>("products", p => p.id === id);
    if (!existing) { res.status(404).json({ message: "Product not found" }); return; }
    const { name, categoryId, price, tax, description, unitOfMeasure, isAvailable } = req.body;
    const updated = tables.update<Product>("products", id, {
      name: name ?? existing.name,
      categoryId: categoryId !== undefined ? (categoryId || "") : existing.categoryId,
      price: price !== undefined ? Number(price) : existing.price,
      tax: tax !== undefined ? Number(tax) : existing.tax,
      description: description ?? existing.description,
      unitOfMeasure: unitOfMeasure ?? existing.unitOfMeasure,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : existing.isAvailable,
    });
    res.json(withCategory(updated!));
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

router.delete("/:id", (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const deleted = tables.delete("products", id);
    if (!deleted) { res.status(404).json({ message: "Product not found" }); return; }
    res.json({ message: "Product deleted" });
  } catch (err) { console.error(err); res.status(500).json({ message: "Internal server error" }); }
});

export default router;
