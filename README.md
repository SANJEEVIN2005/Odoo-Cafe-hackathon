# Odoo Cafe POS — Complete System

A full-stack Cafe Point-of-Sale system with a Next.js frontend and an Express/TypeScript backend.

---

## Quick Start (Windows)

### Step 1 — Backend (run first)

Open a terminal in the `cafe-pos/backend` folder:

```bat
npm install --omit=dev
node dist/index.js
```

> **Why `--omit=dev`?** The `dist/` folder is pre-compiled, so you only need the 5 small runtime packages (express, cors, bcryptjs, jsonwebtoken, uuid). Omitting dev dependencies skips `ts-node-dev` and `typescript`, which have hundreds of transitive packages and can appear to hang on Windows.

You should see:
```
✅ Database initialized
🚀 Server running on port 3001
```

### Step 2 — Frontend

Open a **new** terminal in the `cafe-pos/frontend` folder:

```bat
npm install
npm run dev
```

### Step 3 — Open the app

Visit **http://localhost:3000**

Login: `admin@cafe.com` / `admin123`

---

## Automatic start (Windows)

Double-click `start-windows.bat` in the `cafe-pos/` folder — it opens two terminal windows automatically.

---

## Quick Start (Mac / Linux)

```bash
chmod +x start-dev.sh && ./start-dev.sh
```

---

## Default Login

| Field    | Value           |
|----------|-----------------|
| Email    | admin@cafe.com  |
| Password | admin123        |
| Role     | admin           |

---

## Demo Data (auto-seeded on first run)

- **Floors:** Main Hall (6 tables), Rooftop (4 tables)
- **Categories:** Beverages, Hot Drinks, Food, Snacks, Desserts
- **Products:** 11 items (cappuccino, espresso, croissant, burger, etc.)
- **Coupons:** `SAVE10` (10% off), `FLAT50` (flat ₹50 off)
- **Payment methods:** Cash, Card, UPI

---

## Ports

| Service  | Port |
|----------|------|
| Frontend | 3000 |
| Backend  | 3001 |

The frontend automatically proxies `/api/*` requests to the backend on port 3001.

---

## API Overview

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/login | Login → returns JWT token |
| POST | /api/auth/register | Register new user |
| GET  | /api/auth/me | Get current user info |

### Core POS
| Method | Path | Description |
|--------|------|-------------|
| GET/POST/PUT/DELETE | /api/categories | Categories CRUD |
| GET/POST/PUT/DELETE | /api/products | Products CRUD |
| GET/POST/PUT/DELETE | /api/floors | Floors CRUD |
| GET/POST/PUT/DELETE | /api/tables | Tables CRUD |
| GET/POST/PUT/DELETE | /api/employees | Employees CRUD |
| GET/POST/PUT/DELETE | /api/coupons | Coupons CRUD |
| POST | /api/coupons/validate | Validate coupon code |
| GET/POST/PUT/DELETE | /api/promotions | Promotions CRUD |
| GET/POST/PUT/DELETE | /api/payment-methods | Payment methods CRUD |

### Sessions & Orders
| Method | Path | Description |
|--------|------|-------------|
| GET/POST | /api/sessions | List / open session |
| PUT | /api/sessions/:id/close | Close session |
| GET/POST | /api/orders | List / create orders |
| GET | /api/orders/:id | Get order by ID |
| PUT | /api/orders/:id | Update order |
| PATCH | /api/orders/:id/kitchen-status | Update KDS status |
| GET | /api/orders/kitchen | KDS orders view |
| GET/POST | /api/customers | Customers CRUD |

### Analytics
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/dashboard | Dashboard summary stats |
| GET | /api/reports | Revenue / orders reports |

---

## Backend Architecture

- **Language:** TypeScript (compiled to `dist/`)
- **Storage:** JSON files in `backend/data/` (auto-created, no database setup needed)
- **Auth:** JWT tokens (7-day expiry)
- **Passwords:** bcryptjs hashing

### Data files (created automatically)
```
backend/data/
  users.json
  categories.json
  products.json
  floors.json
  tables.json
  employees.json
  coupons.json
  promotions.json
  payment_methods.json
  sessions.json
  customers.json
  orders.json
```

---

## KDS (Kitchen Display System)

Visit **http://localhost:3000/kds**

- Polls for new orders every 8 seconds automatically
- Status flow: `PENDING` → `TO_COOK` → `PREPARING` → `COMPLETED`
- Click the status button on any order card to advance it

## Customer Display

Visit **http://localhost:3000/customer-display**

- Auto-refreshes every 5 seconds showing the active order items and total

---

## Troubleshooting

**Backend `npm install` appears to hang on Windows**
→ Use `npm install --omit=dev` instead of plain `npm install`. This skips dev tools (TypeScript, ts-node-dev) and only installs the 5 small runtime packages, completing in seconds.

**Frontend shows "Failed to fetch" errors**
→ Make sure the backend is running first (`node dist/index.js` in the `backend/` folder).

**Port already in use**
→ Kill the existing process: `npx kill-port 3001` (backend) or `npx kill-port 3000` (frontend).

**Want to reset all data**
→ Delete the `backend/data/` folder and restart the backend — it will re-seed everything.
