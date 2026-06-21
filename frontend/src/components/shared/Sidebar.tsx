"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Package,
  Tags,
  Building2,
  Armchair,
  CreditCard,
  TicketPercent,
  BadgePercent,
  Users,
  ClipboardList,
  BarChart3,
  MonitorSmartphone,
  ChefHat,
  ShoppingCart,
  Receipt,
  UserRound,
  LogOut,
} from "lucide-react";

import { cn } from "../../lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
}

const adminItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Products",
    href: "/admin/products",
    icon: Package,
  },
  {
    title: "Categories",
    href: "/admin/categories",
    icon: Tags,
  },
  {
    title: "Floors",
    href: "/admin/floors",
    icon: Building2,
  },
  {
    title: "Tables",
    href: "/admin/tables",
    icon: Armchair,
  },
  {
    title: "Payment Methods",
    href: "/admin/payment-methods",
    icon: CreditCard,
  },
  {
    title: "Coupons",
    href: "/admin/coupons",
    icon: TicketPercent,
  },
  {
    title: "Promotions",
    href: "/admin/promotions",
    icon: BadgePercent,
  },
  {
    title: "Employees",
    href: "/admin/employees",
    icon: Users,
  },
  {
    title: "Sessions",
    href: "/admin/sessions",
    icon: ClipboardList,
  },
  {
    title: "Reports",
    href: "/admin/reports",
    icon: BarChart3,
  },
];

const operationalItems: NavItem[] = [
  {
    title: "POS Terminal",
    href: "/pos/terminal",
    icon: ShoppingCart,
  },
  {
    title: "Orders",
    href: "/pos/orders",
    icon: Receipt,
  },
  {
    title: "Customers",
    href: "/pos/customers",
    icon: UserRound,
  },
  {
    title: "Kitchen Display",
    href: "/kds",
    icon: ChefHat,
  },
  {
    title: "Customer Display",
    href: "/customer-display",
    icon: MonitorSmartphone,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-72 flex-col border-r bg-white">
      <div className="border-b px-6 py-5">
        <h2 className="text-xl font-bold">
          Odoo Cafe POS
        </h2>

        <p className="text-sm text-muted-foreground">
          Restaurant Management
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-8 p-4">
          <div>
            <h3 className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Administration
            </h3>

            <nav className="space-y-1">
              {adminItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      pathname === item.href
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div>
            <h3 className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Operations
            </h3>

            <nav className="space-y-1">
              {operationalItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      pathname === item.href
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </ScrollArea>

      <div className="border-t p-4">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-red-50 hover:text-red-600">
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}