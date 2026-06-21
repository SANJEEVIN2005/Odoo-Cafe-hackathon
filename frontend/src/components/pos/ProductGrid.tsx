"use client";

import { useEffect, useMemo, useState } from "react";

import { Search, ShoppingCart } from "lucide-react";

import { Product } from "@/types/product";

import { useCartStore } from "@/store/cartStore";

import { getProducts } from "@/lib/api/products";

import { Input } from "@/components/ui/input";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import { Card, CardContent } from "@/components/ui/card";

import {
    Tabs,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";

export default function ProductGrid() {
    const addItem = useCartStore(
        (state) => state.addItem
    );

    const [products, setProducts] = useState<Product[]>(
        []
    );

    const [loading, setLoading] =
        useState<boolean>(true);

    const [search, setSearch] =
        useState<string>("");

    const [selectedCategory, setSelectedCategory] =
        useState<string>("ALL");

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await getProducts();

                setProducts(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const categories = useMemo(() => {
        const safeProducts = products || [];

        const uniqueCategories = Array.from(
            new Set(
                safeProducts.map(
                    (product) => product.categoryName
                )
            )
        );

        return ["ALL", ...uniqueCategories];
    }, [products]);

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesCategory =
                selectedCategory === "ALL"
                    ? true
                    : product.categoryName ===
                    selectedCategory;

            const matchesSearch =
                product.name
                    .toLowerCase()
                    .includes(search.toLowerCase());

            return (
                matchesCategory && matchesSearch
            );
        });
    }, [
        products,
        search,
        selectedCategory,
    ]);

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center">
                Loading products...
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Search */}

            <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                <Input
                    placeholder="Search products..."
                    value={search}
                    onChange={(
                        e: React.ChangeEvent<HTMLInputElement>
                    ) => setSearch(e.target.value)}
                    className="pl-9"
                />
            </div>

            {/* Category Tabs */}

            <Tabs
                value={selectedCategory}
                onValueChange={setSelectedCategory}
            >
                <TabsList className="flex w-full flex-wrap justify-start">
                    {categories.map((category) => (
                        <TabsTrigger
                            key={category}
                            value={category}
                        >
                            {category}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            {/* Empty State */}

            {filteredProducts.length === 0 ? (
                <Card>
                    <CardContent className="flex h-40 items-center justify-center">
                        No products found
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredProducts.map(
                        (product) => (
                            <Card
                                key={product.id}
                                className="transition hover:shadow-lg"
                            >
                                <CardContent className="space-y-4 p-4">
                                    <div>
                                        <h3 className="font-semibold">
                                            {product.name}
                                        </h3>

                                        <p className="text-sm text-muted-foreground">
                                            {
                                                product.description
                                            }
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <Badge>
                                            {
                                                product.categoryName
                                            }
                                        </Badge>

                                        <span className="font-bold">
                                            ₹{product.price}
                                        </span>
                                    </div>

                                    <Button
                                        className="w-full"
                                        onClick={() =>
                                            addItem({
                                                id: product.id,
                                                name: product.name,
                                                price: product.price,
                                                tax: product.tax,
                                                quantity: 1,
                                            })
                                        }
                                    >
                                        <ShoppingCart className="mr-2 h-4 w-4" />

                                        Add To Cart
                                    </Button>
                                </CardContent>
                            </Card>
                        )
                    )}
                </div>
            )}
        </div>
    );
}