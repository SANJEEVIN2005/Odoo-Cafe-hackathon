"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const database_1 = require("./db/database");
const auth_1 = __importDefault(require("./routes/auth"));
const categories_1 = __importDefault(require("./routes/categories"));
const products_1 = __importDefault(require("./routes/products"));
const floors_1 = __importDefault(require("./routes/floors"));
const tables_1 = __importDefault(require("./routes/tables"));
const employees_1 = __importDefault(require("./routes/employees"));
const coupons_1 = __importDefault(require("./routes/coupons"));
const promotions_1 = __importDefault(require("./routes/promotions"));
const paymentMethods_1 = __importDefault(require("./routes/paymentMethods"));
const sessions_1 = __importDefault(require("./routes/sessions"));
const customers_1 = __importDefault(require("./routes/customers"));
const orders_1 = __importDefault(require("./routes/orders"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const reports_1 = __importDefault(require("./routes/reports"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
(0, database_1.initDatabase)();
app.use((0, cors_1.default)({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.get("/health", (_req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));
app.use("/api/auth", auth_1.default);
app.use("/api/categories", categories_1.default);
app.use("/api/products", products_1.default);
app.use("/api/floors", floors_1.default);
app.use("/api/tables", tables_1.default);
app.use("/api/employees", employees_1.default);
app.use("/api/coupons", coupons_1.default);
app.use("/api/promotions", promotions_1.default);
app.use("/api/payment-methods", paymentMethods_1.default);
app.use("/api/sessions", sessions_1.default);
app.use("/api/customers", customers_1.default);
app.use("/api/orders", orders_1.default);
app.use("/api/dashboard", dashboard_1.default);
app.use("/api/reports", reports_1.default);
app.use((err, _req, res, _next) => {
    console.error(err.stack);
    res.status(500).json({ message: "Internal server error" });
});
app.listen(PORT, () => {
    console.log(`Cafe POS Backend running on http://localhost:${PORT}`);
    console.log(`Default admin: admin@cafe.com / admin123`);
});
exports.default = app;
