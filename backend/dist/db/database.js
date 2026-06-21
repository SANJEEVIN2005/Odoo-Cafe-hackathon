"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tables = void 0;
exports.initDatabase = initDatabase;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const uuid_1 = require("uuid");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const DATA_DIR = path_1.default.resolve(__dirname, "../../data");
if (!fs_1.default.existsSync(DATA_DIR)) {
    fs_1.default.mkdirSync(DATA_DIR, { recursive: true });
}
function dbFile(name) {
    return path_1.default.join(DATA_DIR, `${name}.json`);
}
function readTable(name) {
    const file = dbFile(name);
    if (!fs_1.default.existsSync(file))
        return [];
    try {
        return JSON.parse(fs_1.default.readFileSync(file, "utf-8"));
    }
    catch {
        return [];
    }
}
function writeTable(name, data) {
    fs_1.default.writeFileSync(dbFile(name), JSON.stringify(data, null, 2), "utf-8");
}
exports.tables = {
    read: (name) => readTable(name),
    write: (name, data) => writeTable(name, data),
    find: (name, predicate) => readTable(name).find(predicate),
    filter: (name, predicate) => readTable(name).filter(predicate),
    insert: (name, item) => {
        const data = readTable(name);
        data.push(item);
        writeTable(name, data);
        return item;
    },
    update: (name, id, updates) => {
        const data = readTable(name);
        const idx = data.findIndex((item) => item.id === id);
        if (idx === -1)
            return null;
        data[idx] = { ...data[idx], ...updates, updatedAt: new Date().toISOString() };
        writeTable(name, data);
        return data[idx];
    },
    delete: (name, id) => {
        const data = readTable(name);
        const newData = data.filter((item) => item.id !== id);
        if (newData.length === data.length)
            return false;
        writeTable(name, newData);
        return true;
    },
    count: (name, predicate) => {
        const data = readTable(name);
        return predicate ? data.filter(predicate).length : data.length;
    },
};
function initDatabase() {
    const now = new Date().toISOString();
    if (exports.tables.count("users") === 0) {
        const hashedPassword = bcryptjs_1.default.hashSync("admin123", 10);
        exports.tables.insert("users", {
            id: (0, uuid_1.v4)(), name: "Admin", email: "admin@cafe.com",
            password: hashedPassword, role: "ADMIN", isActive: true,
            createdAt: now, updatedAt: now
        });
    }
    if (exports.tables.count("payment_methods") === 0) {
        exports.tables.insert("payment_methods", {
            id: (0, uuid_1.v4)(), cashEnabled: true, cardEnabled: true,
            upiEnabled: false, upiId: "", updatedAt: now
        });
    }
    if (exports.tables.count("floors") === 0) {
        const floorId = (0, uuid_1.v4)();
        exports.tables.insert("floors", { id: floorId, name: "Main Floor", createdAt: now, updatedAt: now });
        const floor2Id = (0, uuid_1.v4)();
        exports.tables.insert("floors", { id: floor2Id, name: "Upper Floor", createdAt: now, updatedAt: now });
        for (let i = 1; i <= 6; i++) {
            exports.tables.insert("tables", {
                id: (0, uuid_1.v4)(), tableNumber: `T${i}`, seats: 4,
                isActive: true, floorId, qrToken: (0, uuid_1.v4)(), createdAt: now, updatedAt: now
            });
        }
        for (let i = 7; i <= 10; i++) {
            exports.tables.insert("tables", {
                id: (0, uuid_1.v4)(), tableNumber: `T${i}`, seats: 2,
                isActive: true, floorId: floor2Id, qrToken: (0, uuid_1.v4)(), createdAt: now, updatedAt: now
            });
        }
    }
    if (exports.tables.count("categories") === 0) {
        const cats = [
            { id: (0, uuid_1.v4)(), name: "Coffee", color: "#8B4513", createdAt: now, updatedAt: now },
            { id: (0, uuid_1.v4)(), name: "Snacks", color: "#FF8C00", createdAt: now, updatedAt: now },
            { id: (0, uuid_1.v4)(), name: "Desserts", color: "#FF69B4", createdAt: now, updatedAt: now },
            { id: (0, uuid_1.v4)(), name: "Beverages", color: "#4169E1", createdAt: now, updatedAt: now },
            { id: (0, uuid_1.v4)(), name: "Meals", color: "#228B22", createdAt: now, updatedAt: now },
        ];
        cats.forEach(c => exports.tables.insert("categories", c));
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
            exports.tables.insert("products", {
                id: (0, uuid_1.v4)(), name: p.name, categoryId: cats[p.catIdx].id,
                price: p.price, tax: p.tax, description: p.desc,
                unitOfMeasure: "piece", isAvailable: true, createdAt: now, updatedAt: now
            });
        });
    }
    if (exports.tables.count("coupons") === 0) {
        exports.tables.insert("coupons", {
            id: (0, uuid_1.v4)(), code: "SAVE10", discountType: "PERCENTAGE",
            discountValue: 10, isActive: true, createdAt: now, updatedAt: now
        });
        exports.tables.insert("coupons", {
            id: (0, uuid_1.v4)(), code: "FLAT50", discountType: "FIXED",
            discountValue: 50, isActive: true, createdAt: now, updatedAt: now
        });
    }
}
