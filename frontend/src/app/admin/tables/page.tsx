"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  Armchair,
} from "lucide-react";

import { z } from "zod";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Switch } from "@/components/ui/switch";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const tableSchema = z.object({
  floorId: z.string().min(1),

  tableNumber: z.string().min(1),

  seats: z.number().min(1),

  isActive: z.boolean(),
});

type TableFormValues =
  z.infer<typeof tableSchema>;

interface Floor {
  id: string;
  name: string;
}

interface TableData {
  id: string;
  floorId: string;
  floorName: string;
  tableNumber: string;
  seats: number;
  isActive: boolean;
}

export default function TablesPage() {
  const [tables, setTables] =
    useState<TableData[]>([]);

  const [floors, setFloors] =
    useState<Floor[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const [floorFilter, setFloorFilter] =
    useState("ALL");

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [selectedTable, setSelectedTable] =
    useState<TableData | null>(null);

  const form =
    useForm<TableFormValues>({
      resolver:
        zodResolver(
          tableSchema
        ) as never,

      defaultValues: {
        floorId: "",
        tableNumber: "",
        seats: 4,
        isActive: true,
      },
    });

  const loadTables = async (): Promise<void> => {
  try {
    setLoading(true);

    const response = await fetch("/api/tables");

    if (!response.ok) {
      throw new Error("Failed to load tables");
    }

    const result = await response.json();

    console.log("Tables API:", result);

    const tableData = Array.isArray(result)
      ? result
      : Array.isArray(result?.data)
      ? result.data
      : [];

    setTables(tableData);
  } catch (error) {
    console.error(error);
    setTables([]);
  } finally {
    setLoading(false);
  }
};

  const loadFloors = async (): Promise<void> => {
  try {
    const response = await fetch("/api/floors");

    if (!response.ok) {
      throw new Error("Failed to load floors");
    }

    const result = await response.json();

    console.log("Floors API:", result);

    const floorData = Array.isArray(result)
      ? result
      : Array.isArray(result?.data)
      ? result.data
      : [];

    setFloors(floorData);
  } catch (error) {
    console.error(error);
    setFloors([]);
  }
};

  const filteredTables = useMemo(() => {
  const safeTables = Array.isArray(tables)
    ? tables
    : [];

  return safeTables.filter((table) => {
    const searchMatch =
      table.tableNumber
        ?.toLowerCase()
        .includes(search.toLowerCase());

    const floorMatch =
      floorFilter === "ALL"
        ? true
        : table.floorId === floorFilter;

    return searchMatch && floorMatch;
  });
}, [tables, search, floorFilter]);
  const openCreateDialog =
    () => {
      setSelectedTable(null);

      form.reset({
        floorId: "",
        tableNumber: "",
        seats: 4,
        isActive: true,
      });

      setDialogOpen(true);
    };

  const openEditDialog =
    (
      table: TableData
    ) => {
      setSelectedTable(table);

      form.reset({
        floorId:
          table.floorId,

        tableNumber:
          table.tableNumber,

        seats:
          table.seats,

        isActive:
          table.isActive,
      });

      setDialogOpen(true);
    };

  const saveTable =
    async (
      values: TableFormValues
    ) => {
      try {
        const response =
          await fetch(
            selectedTable
              ? `/api/tables/${selectedTable.id}`
              : "/api/tables",
            {
              method:
                selectedTable
                  ? "PUT"
                  : "POST",

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify(
                values
              ),
            }
          );

        if (!response.ok) {
          throw new Error(
            "Failed to save table"
          );
        }

        setDialogOpen(false);

        loadTables();
      } catch (error) {
        console.error(error);
      }
    };

  const deleteTable =
    async (
      tableId: string
    ) => {
      const confirmed =
        window.confirm(
          "Delete table?"
        );

      if (!confirmed) {
        return;
      }

      try {
        const response =
          await fetch(
            `/api/tables/${tableId}`,
            {
              method:
                "DELETE",
            }
          );

        if (!response.ok) {
          throw new Error(
            "Delete failed"
          );
        }

        loadTables();
      } catch (error) {
        console.error(error);
      }
    };

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Tables
          </h1>

          <p className="text-muted-foreground">
            Manage restaurant tables
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={loadTables}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>

          <Button
            onClick={
              openCreateDialog
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Table
          </Button>
        </div>
      </div>

      {/* Filters */}

      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

              <Input
                placeholder="Search table..."
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
                className="pl-10"
              />
            </div>

            <Select
              value={floorFilter}
              onValueChange={
                setFloorFilter
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Floor" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="ALL">
                  All Floors
                </SelectItem>

                {floors.map(
                  (floor) => (
                    <SelectItem
                      key={
                        floor.id
                      }
                      value={
                        floor.id
                      }
                    >
                      {
                        floor.name
                      }
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Content */}

      {loading ? (
        <Card>
          <CardContent className="flex h-40 items-center justify-center">
            Loading tables...
          </CardContent>
        </Card>
      ) : filteredTables.length ===
        0 ? (
        <Card>
          <CardContent className="flex h-40 flex-col items-center justify-center gap-4">
            <Armchair className="h-10 w-10 text-muted-foreground" />
            <p>
              No tables found
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {filteredTables.map(
            (table) => (
              <Card
                key={table.id}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>
                      Table{" "}
                      {
                        table.tableNumber
                      }
                    </CardTitle>

                    <Badge
                      variant={
                        table.isActive
                          ? "default"
                          : "secondary"
                      }
                    >
                      {table.isActive
                        ? "Active"
                        : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="space-y-3">
                    <p>
                      Floor:{" "}
                      {
                        table.floorName
                      }
                    </p>

                    <p>
                      Seats:{" "}
                      {
                        table.seats
                      }
                    </p>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          openEditDialog(
                            table
                          )
                        }
                      >
                        <Pencil className="mr-2 h-4 w-4" />
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          deleteTable(
                            table.id
                          )
                        }
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          )}
        </div>
      )}

      {/* Dialog */}

      <Dialog
        open={dialogOpen}
        onOpenChange={
          setDialogOpen
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedTable
                ? "Edit Table"
                : "Create Table"}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(
                saveTable
              )}
              className="space-y-4"
            >
              <FormField
                control={
                  form.control
                }
                name="floorId"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem>
                    <FormLabel>
                      Floor
                    </FormLabel>

                    <Select
                      value={
                        field.value
                      }
                      onValueChange={
                        field.onChange
                      }
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Floor" />
                        </SelectTrigger>
                      </FormControl>

                      <SelectContent>
                        {floors.map(
                          (
                            floor
                          ) => (
                            <SelectItem
                              key={
                                floor.id
                              }
                              value={
                                floor.id
                              }
                            >
                              {
                                floor.name
                              }
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={
                  form.control
                }
                name="tableNumber"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem>
                    <FormLabel>
                      Table Number
                    </FormLabel>

                    <FormControl>
                      <Input
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={
                  form.control
                }
                name="seats"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem>
                    <FormLabel>
                      Seats
                    </FormLabel>

                    <FormControl>
                      <Input
                        type="number"
                        value={
                          field.value
                        }
                        onChange={(
                          e
                        ) =>
                          field.onChange(
                            Number(
                              e.target
                                .value
                            )
                          )
                        }
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={
                  form.control
                }
                name="isActive"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <FormLabel>
                      Active
                    </FormLabel>

                    <FormControl>
                      <Switch
                        checked={
                          field.value
                        }
                        onCheckedChange={
                          field.onChange
                        }
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
              >
                {selectedTable
                  ? "Update Table"
                  : "Create Table"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}