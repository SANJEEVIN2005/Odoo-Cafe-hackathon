"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  TicketPercent,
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

import {
  Switch,
} from "@/components/ui/switch";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const couponSchema = z.object({
  code: z
    .string()
    .min(2, "Coupon code required"),

  discountType: z.enum([
    "PERCENTAGE",
    "FIXED",
  ]),

  discountValue: z.coerce
    .number()
    .min(1),

  isActive: z.boolean(),
});

type CouponFormValues =
  z.infer<typeof couponSchema>;

interface Coupon {
  id: string;
  code: string;
  discountType:
    | "PERCENTAGE"
    | "FIXED";
  discountValue: number;
  isActive: boolean;
}

export default function CouponsPage() {
  const [coupons, setCoupons] =
    useState<Coupon[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [selectedCoupon, setSelectedCoupon] =
    useState<Coupon | null>(null);

  const form =
    useForm<CouponFormValues>({
      resolver:
        zodResolver(
          couponSchema
        ) as never,

      defaultValues: {
        code: "",
        discountType:
          "PERCENTAGE",
        discountValue: 0,
        isActive: true,
      },
    });

  const loadCoupons =
    async (): Promise<void> => {
      try {
        setLoading(true);

        const response =
          await fetch(
            "/api/coupons"
          );

        if (!response.ok) {
          throw new Error(
            "Failed to load coupons"
          );
        }

        const data =
          await response.json();

        setCoupons(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadCoupons();
  }, []);

  const filteredCoupons =
    useMemo(() => {
      return coupons.filter(
        (coupon) =>
          coupon.code
            .toLowerCase()
            .includes(
              search.toLowerCase()
            )
      );
    }, [coupons, search]);

  const openCreateDialog =
    () => {
      setSelectedCoupon(
        null
      );

      form.reset({
        code: "",
        discountType:
          "PERCENTAGE",
        discountValue: 0,
        isActive: true,
      });

      setDialogOpen(true);
    };

  const openEditDialog =
    (
      coupon: Coupon
    ) => {
      setSelectedCoupon(
        coupon
      );

      form.reset({
        code: coupon.code,
        discountType:
          coupon.discountType,
        discountValue:
          coupon.discountValue,
        isActive:
          coupon.isActive,
      });

      setDialogOpen(true);
    };

  const handleSubmitCoupon =
    async (
      values: CouponFormValues
    ) => {
      try {
        const response =
          await fetch(
            selectedCoupon
              ? `/api/coupons/${selectedCoupon.id}`
              : "/api/coupons",
            {
              method:
                selectedCoupon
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
            "Save failed"
          );
        }

        setDialogOpen(false);

        loadCoupons();
      } catch (error) {
        console.error(error);
      }
    };

  const handleDelete =
    async (
      couponId: string
    ) => {
      const confirmed =
        window.confirm(
          "Delete coupon?"
        );

      if (!confirmed) {
        return;
      }

      try {
        const response =
          await fetch(
            `/api/coupons/${couponId}`,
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

        loadCoupons();
      } catch (error) {
        console.error(error);
      }
    };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Coupons
          </h1>

          <p className="text-muted-foreground">
            Manage discount coupons
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={
              loadCoupons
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
            Add Coupon
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search coupon..."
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
            Loading coupons...
          </CardContent>
        </Card>
      ) : filteredCoupons.length ===
        0 ? (
        <Card>
          <CardContent className="flex h-40 flex-col items-center justify-center gap-4">
            <TicketPercent className="h-10 w-10 text-muted-foreground" />

            <p>
              No coupons found
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>
              Coupon List
            </CardTitle>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    Code
                  </TableHead>

                  <TableHead>
                    Type
                  </TableHead>

                  <TableHead>
                    Value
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
                {filteredCoupons.map(
                  (
                    coupon
                  ) => (
                    <TableRow
                      key={
                        coupon.id
                      }
                    >
                      <TableCell>
                        {
                          coupon.code
                        }
                      </TableCell>

                      <TableCell>
                        <Badge>
                          {
                            coupon.discountType
                          }
                        </Badge>
                      </TableCell>

                      <TableCell>
                        {coupon.discountType ===
                        "PERCENTAGE"
                          ? `${coupon.discountValue}%`
                          : `₹${coupon.discountValue}`}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={
                            coupon.isActive
                              ? "default"
                              : "secondary"
                          }
                        >
                          {coupon.isActive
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
                                coupon
                              )
                            }
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={() =>
                              handleDelete(
                                coupon.id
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
              {selectedCoupon
                ? "Edit Coupon"
                : "Create Coupon"}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(
                handleSubmitCoupon
              )}
              className="space-y-4"
            >
              <FormField
                control={
                  form.control
                }
                name="code"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem>
                    <FormLabel>
                      Coupon Code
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
                name="discountType"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem>
                    <FormLabel>
                      Discount Type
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
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>

                      <SelectContent>
                        <SelectItem value="PERCENTAGE">
                          Percentage
                        </SelectItem>

                        <SelectItem value="FIXED">
                          Fixed
                        </SelectItem>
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
                name="discountValue"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem>
                    <FormLabel>
                      Discount Value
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
                className="w-full"
                type="submit"
              >
                {selectedCoupon
                  ? "Update Coupon"
                  : "Create Coupon"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}