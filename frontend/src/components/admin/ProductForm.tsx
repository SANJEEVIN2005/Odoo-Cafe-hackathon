"use client";

import { useEffect, useState } from "react";

import { z } from "zod";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Textarea } from "@/components/ui/textarea";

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
} from "@/components/ui/form";

const productSchema = z.object({
    name: z
        .string()
        .min(2, "Product name is required"),

    categoryId: z
        .string()
        .min(1, "Category is required"),

    price: z.number(),

    tax: z.number(),

    description: z
        .string()
        .min(2, "Description is required"),
});

type ProductFormValues =
    z.infer<typeof productSchema>;

interface Category {
    id: string;
    name: string;
}

interface Product {
    id: string;
    name: string;
    categoryId?: string;
    price: number;
    tax: number;
    description: string;
}

interface ProductFormProps {
    product?: Product | null;
    onSuccess: () => void;
}

export default function ProductForm({
    product,
    onSuccess,
}: ProductFormProps) {
    const [loading, setLoading] =
        useState<boolean>(false);

    const [categories, setCategories] =
        useState<Category[]>([]);

    const form =
        useForm<ProductFormValues>({
            resolver:
                zodResolver(productSchema) as never,

            defaultValues: {
                name: product?.name ?? "",
                categoryId:
                    product?.categoryId ?? "",
                price: product?.price ?? 0,
                tax: product?.tax ?? 0,
                description:
                    product?.description ?? "",
            },
        });
    useEffect(() => {
        const loadCategories =
            async (): Promise<void> => {
                try {
                    const response =
                        await fetch(
                            "/api/categories"
                        );

                    if (!response.ok) {
                        throw new Error(
                            "Failed to load categories"
                        );
                    }

                    const data: Category[] =
                        await response.json();

                    setCategories(data);
                } catch (error) {
                    console.error(error);
                }
            };

        void loadCategories();
    }, []);

    const onSubmit = async (
        values: ProductFormValues
    ): Promise<void> => {
        try {
            setLoading(true);

            const response =
                await fetch(
                    product
                        ? `/api/products/${product.id}`
                        : "/api/products",
                    {
                        method: product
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
                    "Failed to save product"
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
                {/* Product Name */}

                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }: { field: any }) => (
                        <FormItem>
                            <FormLabel>
                                Product Name
                            </FormLabel>

                            <FormControl>
                                <Input
                                    placeholder="Burger"
                                    {...field}
                                />
                            </FormControl>

                            <FormMessage />
                        </FormItem>
                    )}
                />

                {/* Category */}

                <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }: { field: any }) => (
                        <FormItem>
                            <FormLabel>
                                Category
                            </FormLabel>

                            <Select
                                onValueChange={
                                    field.onChange
                                }
                                value={field.value}
                            >
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                </FormControl>

                                <SelectContent>
                                    {categories.map(
                                        (
                                            category
                                        ) => (
                                            <SelectItem
                                                key={
                                                    category.id
                                                }
                                                value={
                                                    category.id
                                                }
                                            >
                                                {
                                                    category.name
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

                {/* Price */}

                <FormField
                    control={form.control}
                    name="price"
                    render={({ field }: { field: any }) => (
                        <FormItem>
                            <FormLabel>
                                Price
                            </FormLabel>

                            <FormControl>
                                <Input
                                    type="number"
                                    placeholder="100"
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

                {/* Tax */}

                <FormField
                    control={form.control}
                    name="tax"
                    render={({ field }: { field: any }) => (
                        <FormItem>
                            <FormLabel>
                                Tax %
                            </FormLabel>

                            <FormControl>
                                <Input
                                    type="number"
                                    placeholder="5"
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

                {/* Description */}

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }: { field: any }) => (
                        <FormItem>
                            <FormLabel>
                                Description
                            </FormLabel>

                            <FormControl>
                                <Textarea
                                    rows={4}
                                    placeholder="Product description..."
                                    {...field}
                                />
                            </FormControl>

                            <FormMessage />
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
                            : product
                                ? "Update Product"
                                : "Create Product"}
                    </Button>
                </div>
            </form>
        </Form>
    );
}