"use client";

import { useEffect, useState } from "react";

import {
  PlayCircle,
  StopCircle,
  RefreshCw,
  CalendarDays,
  Receipt,
  IndianRupee,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SessionSummary {
  id: string;

  status: "OPEN" | "CLOSED";

  openedAt: string;

  closedAt: string | null;

  totalSales: number;

  totalOrders: number;

  cashSales: number;

  cardSales: number;

  upiSales: number;
}

export default function SessionsPage() {
  const [loading, setLoading] =
    useState(true);

  const [session, setSession] =
    useState<SessionSummary | null>(null);

  const [history, setHistory] =
    useState<SessionSummary[]>([]);

  const [closeDialogOpen, setCloseDialogOpen] =
    useState(false);

  const loadSessionData =
    async (): Promise<void> => {
      try {
        setLoading(true);

        const [currentResponse, historyResponse] =
          await Promise.all([
            fetch("/api/sessions/current"),
            fetch("/api/sessions"),
          ]);

        if (
          !currentResponse.ok ||
          !historyResponse.ok
        ) {
          throw new Error(
            "Failed to load sessions"
          );
        }

        const currentData =
          await currentResponse.json();

        const historyData =
          await historyResponse.json();

        setSession(currentData);

        setHistory(historyData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadSessionData();
  }, []);

  const openSession =
    async (): Promise<void> => {
      try {
        const response =
          await fetch(
            "/api/sessions/open",
            {
              method: "POST",
            }
          );

        if (!response.ok) {
          throw new Error(
            "Failed to open session"
          );
        }

        loadSessionData();
      } catch (error) {
        console.error(error);
      }
    };

  const closeSession =
    async (): Promise<void> => {
      try {
        const response =
          await fetch(
            "/api/sessions/close",
            {
              method: "POST",
            }
          );

        if (!response.ok) {
          throw new Error(
            "Failed to close session"
          );
        }

        setCloseDialogOpen(false);

        loadSessionData();
      } catch (error) {
        console.error(error);
      }
    };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex h-40 items-center justify-center">
          Loading sessions...
        </CardContent>
      </Card>
    );
  }

  const isOpen =
    session?.status === "OPEN";

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            POS Sessions
          </h1>

          <p className="text-muted-foreground">
            Manage POS opening and closing sessions
          </p>
        </div>

        <Button
          variant="outline"
          onClick={loadSessionData}
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Current Session */}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              Current Session
            </CardTitle>

            <Badge
              variant={
                isOpen
                  ? "default"
                  : "secondary"
              }
            >
              {isOpen
                ? "OPEN"
                : "CLOSED"}
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          {session ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div>
                <p className="text-sm text-muted-foreground">
                  Opened At
                </p>

                <p className="font-semibold">
                  {new Date(
                    session.openedAt
                  ).toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Orders
                </p>

                <p className="font-semibold">
                  {session.totalOrders}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Revenue
                </p>

                <p className="font-semibold">
                  ₹
                  {session.totalSales.toFixed(
                    2
                  )}
                </p>
              </div>

              <div>
                {isOpen ? (
                  <Button
                    variant="destructive"
                    onClick={() =>
                      setCloseDialogOpen(
                        true
                      )
                    }
                  >
                    <StopCircle className="mr-2 h-4 w-4" />
                    Close Session
                  </Button>
                ) : (
                  <Button
                    onClick={
                      openSession
                    }
                  >
                    <PlayCircle className="mr-2 h-4 w-4" />
                    Open Session
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 py-6">
              <p>
                No active session
              </p>

              <Button
                onClick={
                  openSession
                }
              >
                <PlayCircle className="mr-2 h-4 w-4" />
                Open Session
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Summary Cards */}

      {session && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <IndianRupee className="h-8 w-8" />

              <div>
                <p className="text-sm text-muted-foreground">
                  Cash Sales
                </p>

                <p className="text-xl font-bold">
                  ₹
                  {session.cashSales.toFixed(
                    2
                  )}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <Receipt className="h-8 w-8" />

              <div>
                <p className="text-sm text-muted-foreground">
                  Card Sales
                </p>

                <p className="text-xl font-bold">
                  ₹
                  {session.cardSales.toFixed(
                    2
                  )}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <CalendarDays className="h-8 w-8" />

              <div>
                <p className="text-sm text-muted-foreground">
                  UPI Sales
                </p>

                <p className="text-xl font-bold">
                  ₹
                  {session.upiSales.toFixed(
                    2
                  )}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Session History */}

      <Card>
        <CardHeader>
          <CardTitle>
            Session History
          </CardTitle>
        </CardHeader>

        <CardContent>
          {history.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              No session history found
            </div>
          ) : (
            <div className="space-y-4">
              {history.map(
                (item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <p className="font-semibold">
                        Session #
                        {item.id.slice(
                          0,
                          8
                        )}
                      </p>

                      <p className="text-sm text-muted-foreground">
                        {new Date(
                          item.openedAt
                        ).toLocaleString()}
                      </p>
                    </div>

                    <div>
                      <p className="font-semibold">
                        ₹
                        {item.totalSales.toFixed(
                          2
                        )}
                      </p>

                      <p className="text-sm text-muted-foreground">
                        {
                          item.totalOrders
                        }{" "}
                        Orders
                      </p>
                    </div>

                    <Badge
                      variant={
                        item.status ===
                        "OPEN"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>
                )
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Close Session Dialog */}

      <Dialog
        open={closeDialogOpen}
        onOpenChange={
          setCloseDialogOpen
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Close Session
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p>
              Are you sure you want
              to close this POS
              session?
            </p>

            {session && (
              <Card>
                <CardContent className="space-y-2 pt-6">
                  <p>
                    Orders:{" "}
                    {
                      session.totalOrders
                    }
                  </p>

                  <p>
                    Revenue: ₹
                    {session.totalSales.toFixed(
                      2
                    )}
                  </p>
                </CardContent>
              </Card>
            )}

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() =>
                  setCloseDialogOpen(
                    false
                  )
                }
              >
                Cancel
              </Button>

              <Button
                variant="destructive"
                onClick={
                  closeSession
                }
              >
                Close Session
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}