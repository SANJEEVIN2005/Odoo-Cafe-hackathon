"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  BadgePercent,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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

const promotionSchema = z.object({
  name: z.string().min(2),

  promotionType: z.enum([
    "PRODUCT",
    "ORDER",
  ]),

  minimumQuantity: z.number(),

  minimumOrderAmount: z.number(),

  discountPercentage: z
    .number()
    .min(1)
    .max(100),

  isActive: z.boolean(),
});

type PromotionFormValues =
  z.infer<typeof promotionSchema>;

interface Promotion {
  id: string;
  name: string;

  promotionType:
    | "PRODUCT"
    | "ORDER";

  minimumQuantity: number;

  minimumOrderAmount: number;

  discountPercentage: number;

  isActive: boolean;
}

export default function PromotionsPage() {
  const [promotions, setPromotions] =
    useState<Promotion[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [selectedPromotion,
    setSelectedPromotion] =
    useState<Promotion | null>(
      null
    );

  const form =
    useForm<PromotionFormValues>({
      resolver:
        zodResolver(
          promotionSchema
        ) as never,

      defaultValues: {
        name: "",

        promotionType:
          "PRODUCT",

        minimumQuantity: 1,

        minimumOrderAmount: 0,

        discountPercentage: 5,

        isActive: true,
      },
    });

  const loadPromotions =
    async (): Promise<void> => {
      try {
        setLoading(true);

        const response =
          await fetch(
            "/api/promotions"
          );

        if (!response.ok) {
          throw new Error(
            "Failed to load promotions"
          );
        }

        const data =
          await response.json();

        setPromotions(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadPromotions();
  }, []);

  const filteredPromotions =
    useMemo(() => {
      return promotions.filter(
        (promotion) =>
          promotion.name
            .toLowerCase()
            .includes(
              search.toLowerCase()
            )
      );
    }, [
      promotions,
      search,
    ]);

  const openCreateDialog =
    () => {
      setSelectedPromotion(
        null
      );

      form.reset({
        name: "",
        promotionType:
          "PRODUCT",
        minimumQuantity: 1,
        minimumOrderAmount: 0,
        discountPercentage: 5,
        isActive: true,
      });

      setDialogOpen(true);
    };

  const openEditDialog =
    (
      promotion: Promotion
    ) => {
      setSelectedPromotion(
        promotion
      );

      form.reset({
        name: promotion.name,
        promotionType:
          promotion.promotionType,
        minimumQuantity:
          promotion.minimumQuantity,
        minimumOrderAmount:
          promotion.minimumOrderAmount,
        discountPercentage:
          promotion.discountPercentage,
        isActive:
          promotion.isActive,
      });

      setDialogOpen(true);
    };

  const savePromotion =
    async (
      values: PromotionFormValues
    ) => {
      try {
        const response =
          await fetch(
            selectedPromotion
              ? `/api/promotions/${selectedPromotion.id}`
              : "/api/promotions",
            {
              method:
                selectedPromotion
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
            "Failed to save"
          );
        }

        setDialogOpen(false);

        loadPromotions();
      } catch (error) {
        console.error(error);
      }
    };

  const deletePromotion =
    async (
      promotionId: string
    ) => {
      const confirmed =
        window.confirm(
          "Delete promotion?"
        );

      if (!confirmed) {
        return;
      }

      try {
        const response =
          await fetch(
            `/api/promotions/${promotionId}`,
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

        loadPromotions();
      } catch (error) {
        console.error(error);
      }
    };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Promotions
          </h1>

          <p className="text-muted-foreground">
            Automated discount rules
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={
              loadPromotions
            }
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
            Add Promotion
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search promotion..."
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
            Loading promotions...
          </CardContent>
        </Card>
      ) : filteredPromotions.length ===
        0 ? (
        <Card>
          <CardContent className="flex h-40 flex-col items-center justify-center gap-4">
            <BadgePercent className="h-10 w-10 text-muted-foreground" />
            <p>
              No promotions found
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>
              Promotion List
            </CardTitle>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    Name
                  </TableHead>

                  <TableHead>
                    Type
                  </TableHead>

                  <TableHead>
                    Trigger
                  </TableHead>

                  <TableHead>
                    Discount
                  </TableHead>

                  <TableHead>
                    Status
                  </TableHead>

                  <TableHead>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredPromotions.map(
                  (
                    promotion
                  ) => (
                    <TableRow
                      key={
                        promotion.id
                      }
                    >
                      <TableCell>
                        {
                          promotion.name
                        }
                      </TableCell>

                      <TableCell>
                        <Badge>
                          {
                            promotion.promotionType
                          }
                        </Badge>
                      </TableCell>

                      <TableCell>
                        {promotion.promotionType ===
                        "PRODUCT"
                          ? `Min Qty: ${promotion.minimumQuantity}`
                          : `Min Amount: ₹${promotion.minimumOrderAmount}`}
                      </TableCell>

                      <TableCell>
                        {
                          promotion.discountPercentage
                        }
                        %
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={
                            promotion.isActive
                              ? "default"
                              : "secondary"
                          }
                        >
                          {promotion.isActive
                            ? "Active"
                            : "Inactive"}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() =>
                              openEditDialog(
                                promotion
                              )
                            }
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={() =>
                              deletePromotion(
                                promotion.id
                              )
                            }
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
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
              {selectedPromotion
                ? "Edit Promotion"
                : "Create Promotion"}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(
                savePromotion
              )}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }: { field: any }) => (
                  <FormItem>
                    <FormLabel>
                      Promotion Name
                    </FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="promotionType"
                render={({ field }: { field: any }) => (
                  <FormItem>
                    <FormLabel>
                      Promotion Type
                    </FormLabel>

                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>

                      <SelectContent>
                        <SelectItem value="PRODUCT">
                          Product Level
                        </SelectItem>

                        <SelectItem value="ORDER">
                          Order Level
                        </SelectItem>
                      </SelectContent>
                    </Select>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="minimumQuantity"
                render={({ field }: { field: any }) => (
                  <FormItem>
                    <FormLabel>
                      Minimum Quantity
                    </FormLabel>

                    <FormControl>
                      <Input
                        type="number"
                        value={field.value}
                        onChange={(e) =>
                          field.onChange(
                            Number(e.target.value)
                          )
                        }
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="minimumOrderAmount"
                render={({ field }: { field: any }) => (
                  <FormItem>
                    <FormLabel>
                      Minimum Order Amount
                    </FormLabel>

                    <FormControl>
                      <Input
                        type="number"
                        value={field.value}
                        onChange={(e) =>
                          field.onChange(
                            Number(e.target.value)
                          )
                        }
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="discountPercentage"
                render={({ field }: { field: any }) => (
                  <FormItem>
                    <FormLabel>
                      Discount %
                    </FormLabel>

                    <FormControl>
                      <Input
                        type="number"
                        value={field.value}
                        onChange={(e) =>
                          field.onChange(
                            Number(e.target.value)
                          )
                        }
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }: { field: any }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <FormLabel>
                      Active
                    </FormLabel>

                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
              >
                {selectedPromotion
                  ? "Update Promotion"
                  : "Create Promotion"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}