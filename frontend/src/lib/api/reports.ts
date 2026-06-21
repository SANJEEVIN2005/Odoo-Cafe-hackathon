export interface RevenueTrend {
  date: string;
  revenue: number;
}

export interface OrdersTrend {
  date: string;
  orders: number;
}

export interface CategoryDistribution {
  name: string;
  value: number;
}

export interface ReportsResponse {
  revenueTrend: RevenueTrend[];
  ordersTrend: OrdersTrend[];
  categoryDistribution: CategoryDistribution[];
}

export async function getReportsData(
  period: string
): Promise<ReportsResponse> {
  const response = await fetch(
    `/api/reports?period=${period}`
  );

  if (!response.ok) {
    throw new Error("Failed to load reports");
  }

  return response.json();
}