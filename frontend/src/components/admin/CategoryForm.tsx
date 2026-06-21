"use client";

import { z } from "zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const categorySchema = z.object({
  name: z
    .string()
    .min(2, "Category name is required"),

  color: z
    .string()
    .min(4, "Color is required"),
});

type CategoryFormValues =
  z.infer<typeof categorySchema>;

interface Category {
  id: string;
  name: string;
  color: string;
}

interface CategoryFormProps {
  category?: Category | null;

  onSuccess: () => void;
}

export default function CategoryForm({
  category,
  onSuccess,
}: CategoryFormProps) {
  const [loading, setLoading] =
    useState<boolean>(false);

  const form =
    useForm<CategoryFormValues>({
      resolver:
        zodResolver(categorySchema),

      defaultValues: {
        name:
          category?.name ?? "",

        color:
          category?.color ??
          "#2563eb",
      },
    });

  const onSubmit = async (
    values: CategoryFormValues
  ): Promise<void> => {
    try {
      setLoading(true);

      const response =
        await fetch(
          category
            ? `/api/categories/${category.id}`
            : "/api/categories",
          {
            method: category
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
          "Failed to save category"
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
        {/* Category Name */}

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Category Name
              </FormLabel>

              <FormControl>
                <Input
                  placeholder="Coffee"
                  {...field}
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Color */}

        <FormField
          control={form.control}
          name="color"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Category Color
              </FormLabel>

              <FormControl>
                <Input
                  type="color"
                  {...field}
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />

        {/* Preview */}

        <div className="rounded-lg border p-4">
          <p className="mb-2 text-sm font-medium">
            Preview
          </p>

          <div className="flex items-center gap-3">
            <div
              className="h-6 w-6 rounded-full border"
              style={{
                backgroundColor:
                  form.watch(
                    "color"
                  ),
              }}
            />

            <span className="font-medium">
              {form.watch(
                "name"
              ) || "Category"}
            </span>
          </div>
        </div>

        {/* Submit */}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : category
              ? "Update Category"
              : "Create Category"}
          </Button>
        </div>
      </form>
    </Form>
  );
}