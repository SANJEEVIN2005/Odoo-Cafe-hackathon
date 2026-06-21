"use client";

import { useState } from "react";

import { z } from "zod";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Switch } from "@/components/ui/switch";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";

const employeeSchema = z.object({
  name: z
    .string()
    .min(2, "Name is required"),

  email: z
    .string()
    .email("Invalid email"),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),

  role: z.enum([
    "ADMIN",
    "CASHIER",
  ]),

  isActive: z.boolean(),
});

type EmployeeFormValues =
  z.infer<typeof employeeSchema>;

interface Employee {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "CASHIER";
  isActive: boolean;
}

interface EmployeeFormProps {
  employee?: Employee | null;

  onSuccess: () => void;
}

export default function EmployeeForm({
  employee,
  onSuccess,
}: EmployeeFormProps) {
  const [loading, setLoading] =
    useState<boolean>(false);

  const form =
    useForm<EmployeeFormValues>({
      resolver:
        zodResolver(employeeSchema),

      defaultValues: {
        name:
          employee?.name ?? "",

        email:
          employee?.email ?? "",

        password: "",

        role:
          employee?.role ??
          "CASHIER",

        isActive:
          employee?.isActive ??
          true,
      },
    });

  const onSubmit = async (
    values: EmployeeFormValues
  ): Promise<void> => {
    try {
      setLoading(true);

      const response =
        await fetch(
          employee
            ? `/api/employees/${employee.id}`
            : "/api/employees",
          {
            method: employee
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
          "Failed to save employee"
        );
      }

      onSuccess();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(
          onSubmit
        )}
        className="space-y-6"
      >
        {/* Name */}

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Full Name
              </FormLabel>

              <FormControl>
                <Input
                  placeholder="John Doe"
                  {...field}
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Email */}

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Email
              </FormLabel>

              <FormControl>
                <Input
                  type="email"
                  placeholder="john@example.com"
                  {...field}
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Password */}

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Password
              </FormLabel>

              <FormControl>
                <Input
                  type="password"
                  placeholder="Enter password"
                  {...field}
                />
              </FormControl>

              <FormDescription>
                {employee
                  ? "Enter a new password if you want to change it."
                  : "Minimum 6 characters"}
              </FormDescription>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Role */}

        <FormField
          control={form.control}
          name="role"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Role
              </FormLabel>

              <Select
                value={field.value}
                onValueChange={
                  field.onChange
                }
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                </FormControl>

                <SelectContent>
                  <SelectItem value="ADMIN">
                    Admin
                  </SelectItem>

                  <SelectItem value="CASHIER">
                    Cashier
                  </SelectItem>
                </SelectContent>
              </Select>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Active Status */}

        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <FormLabel>
                  Active Status
                </FormLabel>

                <FormDescription>
                  Enable or disable employee access
                </FormDescription>
              </div>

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

        {/* Submit */}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : employee
              ? "Update Employee"
              : "Create Employee"}
          </Button>
        </div>
      </form>
    </Form>
  );
}