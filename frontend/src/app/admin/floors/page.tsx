"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Building2,
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Switch } from "@/components/ui/switch";

const floorSchema = z.object({
  name: z.string().min(2, "Floor name is required"),
  isActive: z.boolean(),
});

type FloorFormValues = z.infer<typeof floorSchema>;

interface Floor {
  id: string;
  name: string;
  isActive?: boolean;
  tableCount?: number;
}

export default function FloorsPage() {
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedFloor, setSelectedFloor] =
    useState<Floor | null>(null);

  const form = useForm<FloorFormValues>({
    resolver: zodResolver(floorSchema) as never,
    defaultValues: {
      name: "",
      isActive: true,
    },
  });

  const loadFloors = async (): Promise<void> => {
    try {
      setLoading(true);

      const response = await fetch("/api/floors");

      if (!response.ok) {
        throw new Error("Failed to load floors");
      }

      const result = await response.json();

      console.log(
        "Floors API Response:",
        result
      );

      const floorsData = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
        ? result.data
        : [];

      setFloors(floorsData);
    } catch (error) {
      console.error(
        "Error loading floors:",
        error
      );

      setFloors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFloors();
  }, []);

  const filteredFloors = useMemo(() => {
    const safeFloors = Array.isArray(floors)
      ? floors
      : [];

    return safeFloors.filter((floor) =>
      floor?.name
        ?.toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [floors, search]);

  const openCreateDialog = () => {
    setSelectedFloor(null);

    form.reset({
      name: "",
      isActive: true,
    });

    setDialogOpen(true);
  };

  const openEditDialog = (
    floor: Floor
  ) => {
    setSelectedFloor(floor);

    form.reset({
      name: floor.name,
      isActive: floor.isActive ?? true,
    });

    setDialogOpen(true);
  };

  const saveFloor = async (
    values: FloorFormValues
  ) => {
    try {
      const response = await fetch(
        selectedFloor
          ? `/api/floors/${selectedFloor.id}`
          : "/api/floors",
        {
          method: selectedFloor
            ? "PUT"
            : "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(values),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to save floor"
        );
      }

      setDialogOpen(false);

      await loadFloors();
    } catch (error) {
      console.error(
        "Save floor error:",
        error
      );
    }
  };

  const deleteFloor = async (
    floorId: string
  ) => {
    const confirmed = window.confirm(
      "Delete this floor?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/floors/${floorId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Delete failed"
        );
      }

      await loadFloors();
    } catch (error) {
      console.error(
        "Delete floor error:",
        error
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Floors
          </h1>

          <p className="text-muted-foreground">
            Manage restaurant floors
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={loadFloors}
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
            Add Floor
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search floor..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <Card>
          <CardContent className="flex h-40 items-center justify-center">
            Loading floors...
          </CardContent>
        </Card>
      ) : filteredFloors.length ===
        0 ? (
        <Card>
          <CardContent className="flex h-40 flex-col items-center justify-center gap-4">
            <Building2 className="h-10 w-10 text-muted-foreground" />

            <p>No floors found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredFloors.map(
            (floor) => (
              <Card
                key={floor.id}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>
                      {
                        floor.name
                      }
                    </CardTitle>

                    <Badge
                      variant={
                        floor.isActive
                          ? "default"
                          : "secondary"
                      }
                    >
                      {floor.isActive
                        ? "Active"
                        : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Tables:{" "}
                      {floor.tableCount ??
                        0}
                    </p>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          openEditDialog(
                            floor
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
                          deleteFloor(
                            floor.id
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

      <Dialog
        open={dialogOpen}
        onOpenChange={
          setDialogOpen
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedFloor
                ? "Edit Floor"
                : "Create Floor"}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(
                saveFloor
              )}
              className="space-y-4"
            >
              <FormField
                control={
                  form.control
                }
                name="name"
                render={({
                  field,
                }) => (
                  <FormItem>
                    <FormLabel>
                      Floor Name
                    </FormLabel>

                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Ground Floor"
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
                {selectedFloor
                  ? "Update Floor"
                  : "Create Floor"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}