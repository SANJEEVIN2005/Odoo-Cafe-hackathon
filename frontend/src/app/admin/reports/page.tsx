"use client";

import { useEffect, useState } from "react";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  Cell,
} from "recharts";

import {
  FileText,
  Download,
} from "lucide-react";

import {
  getReportsData,
  ReportsResponse,
} from "@/lib/api/reports";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Skeleton } from "@/components/ui/skeleton";

const PIE_COLORS = [
  "#2563eb",
  "#16a34a",
  "#dc2626",
  "#f59e0b",
  "#9333ea",
];

export default function ReportsPage() {
  const [period, setPeriod] =
    useState<string>("today");

  const [loading, setLoading] =
    useState<boolean>(true);

  const [error, setError] =
    useState<string>("");

  const [data, setData] =
    useState<ReportsResponse | null>(
      null
    );

  useEffect(() => {
    const loadReports =
      async () => {
        try {
          setLoading(true);

          const result =
            await getReportsData(
              period
            );

          setData(result);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load reports"
          );
        } finally {
          setLoading(false);
        }
      };

    loadReports();
  }, [period]);

  const exportPdf = () => {
    console.log(
      "PDF Export"
    );
  };

  const exportExcel = () => {
    console.log(
      "Excel Export"
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-500 bg-red-50 p-6 text-red-600">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-lg border p-6">
        No report data found
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Reports &
            Analytics
          </h1>

          <p className="text-muted-foreground">
            Business
            insights and
            trends
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Select
            value={period}
            onValueChange={
              setPeriod
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="today">
                Today
              </SelectItem>

              <SelectItem value="week">
                Week
              </SelectItem>

              <SelectItem value="month">
                Month
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={
              exportPdf
            }
          >
            <FileText className="mr-2 h-4 w-4" />

            PDF
          </Button>

          <Button
            onClick={
              exportExcel
            }
          >
            <Download className="mr-2 h-4 w-4" />

            Excel
          </Button>
        </div>
      </div>

      {/* Revenue Chart */}

      <Card>
        <CardHeader>
          <CardTitle>
            Revenue Trend
          </CardTitle>
        </CardHeader>

        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart
                data={
                  data.revenueTrend
                }
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="date" />

                <YAxis />

                <Tooltip />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563eb"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Bottom Charts */}

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Orders */}

        <Card>
          <CardHeader>
            <CardTitle>
              Orders Trend
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-[350px]">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={
                    data.ordersTrend
                  }
                >
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis dataKey="date" />

                  <YAxis />

                  <Tooltip />

                  <Legend />

                  <Bar
                    dataKey="orders"
                    fill="#16a34a"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Categories */}

        <Card>
          <CardHeader>
            <CardTitle>
              Top Categories
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="h-[350px]">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={
                      data.categoryDistribution
                    }
                    dataKey="value"
                    nameKey="name"
                    outerRadius={
                      120
                    }
                    label
                  >
                    {data.categoryDistribution.map(
                      (
                        _,
                        index
                      ) => (
                        <Cell
                          key={
                            index
                          }
                          fill={
                            PIE_COLORS[
                              index %
                                PIE_COLORS.length
                            ]
                          }
                        />
                      )
                    )}
                  </Pie>

                  <Tooltip />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}