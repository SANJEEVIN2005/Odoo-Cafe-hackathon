export interface DashboardResponse {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  activeTables: number;

  recentOrders: {
    id: string;
    orderNumber: string;
    tableNumber: string;
    amount: number;
    status: string;
  }[];

  topProducts: {
    id: string;
    name: string;
    soldCount: number;
  }[];
}

export async function getDashboardData(): Promise<DashboardResponse> {
  const response = await fetch("/api/dashboard");

  if (!response.ok) {
    throw new Error("Failed to fetch dashboard data");
  }

  return response.json();
}