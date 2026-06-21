import express from "express";
import cors from "cors";
import { initDatabase } from "./db/database";

import authRoutes from "./routes/auth";
import categoryRoutes from "./routes/categories";
import productRoutes from "./routes/products";
import floorRoutes from "./routes/floors";
import tableRoutes from "./routes/tables";
import employeeRoutes from "./routes/employees";
import couponRoutes from "./routes/coupons";
import promotionRoutes from "./routes/promotions";
import paymentMethodRoutes from "./routes/paymentMethods";
import sessionRoutes from "./routes/sessions";
import customerRoutes from "./routes/customers";
import orderRoutes from "./routes/orders";
import dashboardRoutes from "./routes/dashboard";
import reportRoutes from "./routes/reports";

const app = express();
const PORT = process.env.PORT || 3001;

initDatabase();

app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => res.json({ status: "ok", timestamp: new Date().toISOString() }));

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/floors", floorRoutes);
app.use("/api/tables", tableRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/promotions", promotionRoutes);
app.use("/api/payment-methods", paymentMethodRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Cafe POS Backend running on http://localhost:${PORT}`);
  console.log(`Default admin: admin@cafe.com / admin123`);
});

export default app;
