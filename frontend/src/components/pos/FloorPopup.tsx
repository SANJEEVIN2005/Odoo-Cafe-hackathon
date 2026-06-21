"use client";

import { useEffect, useState } from "react";

import {
  Building2,
  Armchair,
  Users,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
} from "@/components/ui/card";

interface Floor {
  id: string;
  name: string;
}

interface CafeTable {
  id: string;
  tableNumber: string;
  seats: number;
  isActive: boolean;
  floorId: string;
}

interface FloorPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  onTableSelect: (
    tableId: string,
    tableNumber: string
  ) => void;
}

export default function FloorPopup({
  open,
  onOpenChange,
  onTableSelect,
}: FloorPopupProps) {
  const [floors, setFloors] = useState<
    Floor[]
  >([]);

  const [tables, setTables] = useState<
    CafeTable[]
  >([]);

  const [loading, setLoading] =
    useState<boolean>(true);

  const [selectedFloorId,
    setSelectedFloorId] =
    useState<string>("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const floorResponse =
          await fetch("/api/floors");

        const floorResult =
          await floorResponse.json();

        const tableResponse =
          await fetch("/api/tables");

        const tableResult =
          await tableResponse.json();

        setFloors(
          floorResult.data || []
        );

        setTables(
          tableResult.data || []
        );

        if (
          floorResult.data?.length > 0
        ) {
          setSelectedFloorId(
            floorResult.data[0].id
          );
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      loadData();
    }
  }, [open]);

  const filteredTables =
    tables.filter(
      (table) =>
        table.floorId ===
        selectedFloorId
    );

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="max-h-[90vh] max-w-6xl overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Select Table
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            Loading floors...
          </div>
        ) : (
          <Tabs
            value={selectedFloorId}
            onValueChange={
              setSelectedFloorId
            }
          >
            <TabsList className="mb-6 flex w-full flex-wrap justify-start">
              {floors.map((floor) => (
                <TabsTrigger
                  key={floor.id}
                  value={floor.id}
                >
                  {floor.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {floors.map((floor) => (
              <TabsContent
                key={floor.id}
                value={floor.id}
              >
                {filteredTables.length ===
                0 ? (
                  <div className="py-10 text-center text-muted-foreground">
                    No tables available
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                    {filteredTables.map(
                      (table) => (
                        <Card
                          key={table.id}
                          className={`cursor-pointer transition-all hover:shadow-lg ${
                            table.isActive
                              ? "border-green-500"
                              : "border-slate-200"
                          }`}
                        >
                          <CardContent className="p-4">
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-lg font-bold">
                                  T-
                                  {
                                    table.tableNumber
                                  }
                                </span>

                                <Badge
                                  variant={
                                    table.isActive
                                      ? "default"
                                      : "secondary"
                                  }
                                >
                                  {table.isActive
                                    ? "Active"
                                    : "Free"}
                                </Badge>
                              </div>

                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Users className="h-4 w-4" />

                                {
                                  table.seats
                                }{" "}
                                Seats
                              </div>

                              <div className="flex justify-center py-3">
                                <Armchair className="h-10 w-10 text-slate-500" />
                              </div>

                              <Button
                                className="w-full"
                                onClick={() => {
                                  onTableSelect(
                                    table.id,
                                    table.tableNumber
                                  );

                                  onOpenChange(
                                    false
                                  );
                                }}
                              >
                                Select
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    )}
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}