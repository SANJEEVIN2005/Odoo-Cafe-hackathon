"use client";

import { useEffect, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";

import ProductForm from "@/components/admin/ProductForm";

import { Input } from "@/components/ui/input";

import { Button } from "@/components/ui/button";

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

interface Product {
  id: string;
  name: string;
  categoryName: string;
  price: number;
  tax: number;
  description: string;
}

export default function ProductsPage() {
  const [products, setProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] =
    useState<boolean>(true);

  const [search, setSearch] =
    useState<string>("");

  const [open, setOpen] =
    useState<boolean>(false);

  const [selectedProduct,
    setSelectedProduct] =
    useState<Product | null>(
      null
    );

  const loadProducts =
    async (): Promise<void> => {
      try {
        setLoading(true);

        const response =
          await fetch(
            "/api/products"
          );

        if (!response.ok) {
          throw new Error(
            "Failed to load products"
          );
        }

        const data: Product[] =
          await response.json();

        setProducts(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    void loadProducts();
  }, []);

  const handleDelete =
    async (
      productId: string
    ): Promise<void> => {
      const confirmed =
        window.confirm(
          "Delete this product?"
        );

      if (!confirmed) {
        return;
      }

      try {
        const response =
          await fetch(
            `/api/products/${productId}`,
            {
              method: "DELETE",
            }
          );

        if (!response.ok) {
          throw new Error(
            "Delete failed"
          );
        }

        await loadProducts();
      } catch (error) {
        console.error(error);
      }
    };

  const filteredProducts =
    products.filter(
      (product) =>
        product.name
          .toLowerCase()
          .includes(
            search.toLowerCase()
          ) ||
        product.categoryName
          .toLowerCase()
          .includes(
            search.toLowerCase()
          )
    );

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Products
          </h1>

          <p className="text-muted-foreground">
            Manage restaurant menu
            items
          </p>
        </div>

        <Button
          onClick={() => {
            setSelectedProduct(
              null
            );

            setOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {/* Search */}

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search products..."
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

      {/* Products Table */}

      <Card>
        <CardHeader>
          <CardTitle>
            Product List
          </CardTitle>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="py-12 text-center">
              Loading products...
            </div>
          ) : filteredProducts.length ===
            0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No products found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    Product
                  </TableHead>

                  <TableHead>
                    Category
                  </TableHead>

                  <TableHead>
                    Price
                  </TableHead>

                  <TableHead>
                    Tax
                  </TableHead>

                  <TableHead>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredProducts.map(
                  (product) => (
                    <TableRow
                      key={
                        product.id
                      }
                    >
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {
                              product.name
                            }
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {
                              product.description
                            }
                          </p>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge>
                          {
                            product.categoryName
                          }
                        </Badge>
                      </TableCell>

                      <TableCell>
                        ₹
                        {
                          product.price
                        }
                      </TableCell>

                      <TableCell>
                        {
                          product.tax
                        }
                        %
                      </TableCell>

                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => {
                              setSelectedProduct(
                                product
                              );

                              setOpen(
                                true
                              );
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            size="icon"
                            variant="destructive"
                            onClick={() =>
                              void handleDelete(
                                product.id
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
          )}
        </CardContent>
      </Card>

      {/* Product Dialog */}

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedProduct
                ? "Edit Product"
                : "Create Product"}
            </DialogTitle>
          </DialogHeader>

          <ProductForm
            product={
              selectedProduct
            }
            onSuccess={() => {
              setOpen(false);

              void loadProducts();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}