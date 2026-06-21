import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";

const DATA_DIR = path.resolve(__dirname, "../../data");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function dbFile(name: string) {
  return path.join(DATA_DIR, `${name}.json`);
}

function readTable<T>(name: string): T[] {
  const file = dbFile(name);
  if (!fs.existsSync(file)) return [];
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8")) as T[];
  } catch {
    return [];
  }
}

function writeTable<T>(name: string, data: T[]): void {
  fs.writeFileSync(dbFile(name), JSON.stringify(data, null, 2), "utf-8");
}

export const tables = {
  read: <T>(name: string): T[] => readTable<T>(name),
  write: <T>(name: string, data: T[]): void => writeTable<T>(name, data),
  find: <T extends Record<string, any>>(name: string, predicate: (item: T) => boolean): T | undefined =>
    readTable<T>(name).find(predicate),
  filter: <T extends Record<string, any>>(name: string, predicate: (item: T) => boolean): T[] =>
    readTable<T>(name).filter(predicate),
  insert: <T extends Record<string, any>>(name: string, item: T): T => {
    const data = readTable<T>(name);
    data.push(item);
    writeTable(name, data);
    return item;
  },
  update: <T extends Record<string, any>>(name: string, id: string, updates: Partial<T>): T | null => {
    const data = readTable<T>(name);
    const idx = data.findIndex((item) => (item as any).id === id);
    if (idx === -1) return null;
    data[idx] = { ...data[idx], ...updates, updatedAt: new Date().toISOString() };
    writeTable(name, data);
    return data[idx];
  },
  delete: <T extends Record<string, any>>(name: string, id: string): boolean => {
    const data = readTable<T>(name);
    const newData = data.filter((item) => (item as any).id !== id);
    if (newData.length === data.length) return false;
    writeTable(name, newData);
    return true;
  },
  count: <T extends Record<string, any>>(name: string, predicate?: (item: T) => boolean): number => {
    const data = readTable<T>(name);
    return predicate ? data.filter(predicate).length : data.length;
  },
};

export function initDatabase() {
  const now = new Date().toISOString();

  if (tables.count("users") === 0) {
    const hashedPassword = bcrypt.hashSync("admin123", 10);
    tables.insert("users", {
      id: uuidv4(), name: "Admin", email: "admin@cafe.com",
      password: hashedPassword, role: "ADMIN", isActive: true,
      createdAt: now, updatedAt: now
    });
  }

  if (tables.count("payment_methods") === 0) {
    tables.insert("payment_methods", {
      id: uuidv4(), cashEnabled: true, cardEnabled: true,
      upiEnabled: false, upiId: "", updatedAt: now
    });
  }

  if (tables.count("floors") === 0) {
    const floorId = uuidv4();
    tables.insert("floors", { id: floorId, name: "Main Floor", createdAt: now, updatedAt: now });
    const floor2Id = uuidv4();
    tables.insert("floors", { id: floor2Id, name: "Upper Floor", createdAt: now, updatedAt: now });

    for (let i = 1; i <= 6; i++) {
      tables.insert("tables", {
        id: uuidv4(), tableNumber: `T${i}`, seats: 4,
        isActive: true, floorId, qrToken: uuidv4(), createdAt: now, updatedAt: now
      });
    }
    for (let i = 7; i <= 10; i++) {
      tables.insert("tables", {
        id: uuidv4(), tableNumber: `T${i}`, seats: 2,
        isActive: true, floorId: floor2Id, qrToken: uuidv4(), createdAt: now, updatedAt: now
      });
    }
  }

  if (tables.count("categories") === 0) {
    const cats = [
      { id: uuidv4(), name: "Coffee", color: "#8B4513", createdAt: now, updatedAt: now },
      { id: uuidv4(), name: "Snacks", color: "#FF8C00", createdAt: now, updatedAt: now },
      { id: uuidv4(), name: "Desserts", color: "#FF69B4", createdAt: now, updatedAt: now },
      { id: uuidv4(), name: "Beverages", color: "#4169E1", createdAt: now, updatedAt: now },
      { id: uuidv4(), name: "Meals", color: "#228B22", createdAt: now, updatedAt: now },
    ];
    cats.forEach(c => tables.insert("categories", c));

    const products = [
      { name: "Cappuccino", catIdx: 0, price: 120, tax: 5, desc: "Fresh milk cappuccino" },
      { name: "Espresso", catIdx: 0, price: 90, tax: 5, desc: "Strong espresso shot" },
      { name: "Cold Coffee", catIdx: 0, price: 160, tax: 5, desc: "Iced cold coffee" },
      { name: "French Fries", catIdx: 1, price: 140, tax: 5, desc: "Crispy french fries" },
      { name: "Sandwich", catIdx: 1, price: 120, tax: 5, desc: "Grilled sandwich" },
      { name: "Chocolate Cake", catIdx: 2, price: 150, tax: 5, desc: "Rich chocolate cake" },
      { name: "Brownie", catIdx: 2, price: 90, tax: 5, desc: "Warm chocolate brownie" },
      { name: "Lemonade", catIdx: 3, price: 80, tax: 5, desc: "Fresh lemonade" },
      { name: "Mango Smoothie", catIdx: 3, price: 110, tax: 5, desc: "Fresh mango smoothie" },
      { name: "Veg Burger", catIdx: 4, price: 180, tax: 5, desc: "Loaded veg burger" },
      { name: "Pasta", catIdx: 4, price: 200, tax: 5, desc: "Creamy pasta" },
    ];
    products.forEach(p => {
      tables.insert("products", {
        id: uuidv4(), name: p.name, categoryId: cats[p.catIdx].id,
        price: p.price, tax: p.tax, description: p.desc,
        unitOfMeasure: "piece", isAvailable: true, createdAt: now, updatedAt: now
      });
    });
  }

  if (tables.count("coupons") === 0) {
    tables.insert("coupons", {
      id: uuidv4(), code: "SAVE10", discountType: "PERCENTAGE",
      discountValue: 10, isActive: true, createdAt: now, updatedAt: now
    });
    tables.insert("coupons", {
      id: uuidv4(), code: "FLAT50", discountType: "FIXED",
      discountValue: 50, isActive: true, createdAt: now, updatedAt: now
    });
  }
}
