"use client";

import { useEffect, useState } from "react";

import {
  CreditCard,
  Wallet,
  QrCode,
  Save,
  RefreshCw,
} from "lucide-react";

import { z } from "zod";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Switch } from "@/components/ui/switch";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Badge } from "@/components/ui/badge";

const paymentMethodSchema = z.object({
  cashEnabled: z.boolean(),

  cardEnabled: z.boolean(),

  upiEnabled: z.boolean(),

  upiId: z.string(),
});

type PaymentMethodFormValues =
  z.infer<
    typeof paymentMethodSchema
  >;

interface PaymentMethodConfig {
  cashEnabled: boolean;

  cardEnabled: boolean;

  upiEnabled: boolean;

  upiId: string;
}

export default function PaymentMethodsPage() {
  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [savedMessage, setSavedMessage] =
    useState("");

  const form =
    useForm<PaymentMethodFormValues>({
      resolver:
        zodResolver(
          paymentMethodSchema
        ) as never,

      defaultValues: {
        cashEnabled: true,
        cardEnabled: true,
        upiEnabled: true,
        upiId: "",
      },
    });

  const loadPaymentMethods =
    async (): Promise<void> => {
      try {
        setLoading(true);

        const response =
          await fetch(
            "/api/payment-methods"
          );

        if (!response.ok) {
          throw new Error(
            "Failed to load payment methods"
          );
        }

        const data: PaymentMethodConfig =
          await response.json();

        form.reset(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const savePaymentMethods =
    async (
      values: PaymentMethodFormValues
    ): Promise<void> => {
      try {
        setSaving(true);
        setSavedMessage("");

        const response =
          await fetch(
            "/api/payment-methods",
            {
              method: "PUT",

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
            "Failed to save payment methods"
          );
        }

        setSavedMessage(
          "Payment methods updated successfully"
        );
      } catch (error) {
        console.error(error);
      } finally {
        setSaving(false);
      }
    };

  const upiEnabled =
    form.watch("upiEnabled");

  const upiId =
    form.watch("upiId");

  if (loading) {
    return (
      <Card>
        <CardContent className="flex h-40 items-center justify-center">
          Loading payment methods...
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Payment Methods
          </h1>

          <p className="text-muted-foreground">
            Configure available payment options
          </p>
        </div>

        <Button
          variant="outline"
          onClick={
            loadPaymentMethods
          }
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {savedMessage && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-green-600 font-medium">
              {savedMessage}
            </p>
          </CardContent>
        </Card>
      )}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(
            savePaymentMethods
          )}
          className="space-y-6"
        >
          {/* Cash */}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Cash Payment
              </CardTitle>
            </CardHeader>

            <CardContent>
              <FormField
                control={
                  form.control
                }
                name="cashEnabled"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem className="flex items-center justify-between">
                    <FormLabel>
                      Enable Cash Payments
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
            </CardContent>
          </Card>

          {/* Card */}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Card / Digital Payment
              </CardTitle>
            </CardHeader>

            <CardContent>
              <FormField
                control={
                  form.control
                }
                name="cardEnabled"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem className="flex items-center justify-between">
                    <FormLabel>
                      Enable Card Payments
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
            </CardContent>
          </Card>

          {/* UPI */}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5" />
                  UPI QR Payment
                </CardTitle>

                <Badge>
                  Optional
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <FormField
                control={
                  form.control
                }
                name="upiEnabled"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem className="flex items-center justify-between">
                    <FormLabel>
                      Enable UPI Payments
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

              {upiEnabled && (
                <FormField
                  control={
                    form.control
                  }
                  name="upiId"
                  render={({
                    field,
                  }: {
                    field: any;
                  }) => (
                    <FormItem>
                      <FormLabel>
                        UPI ID
                      </FormLabel>

                      <FormControl>
                        <Input
                          {...field}
                          placeholder="cafe@upi"
                        />
                      </FormControl>

                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {upiEnabled &&
                upiId && (
                  <div className="rounded-lg border p-4">
                    <div className="flex flex-col items-center gap-3">
                      <QrCode className="h-24 w-24" />

                      <p className="text-sm text-muted-foreground">
                        QR Preview
                      </p>

                      <p className="font-medium">
                        {upiId}
                      </p>
                    </div>
                  </div>
                )}
            </CardContent>
          </Card>

          <Button
            type="submit"
            className="w-full"
            disabled={saving}
          >
            <Save className="mr-2 h-4 w-4" />

            {saving
              ? "Saving..."
              : "Save Payment Methods"}
          </Button>
        </form>
      </Form>
    </div>
  );
}