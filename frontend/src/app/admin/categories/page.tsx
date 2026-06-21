"use client";

import { useEffect, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";

import CategoryForm from "@/components/admin/CategoryForm";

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

interface Category {
  id: string;
  name: string;
  color: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] =
    useState<Category[]>([]);

  const [loading, setLoading] =
    useState<boolean>(true);

  const [search, setSearch] =
    useState<string>("");

  const [open, setOpen] =
    useState<boolean>(false);

  const [selectedCategory,
    setSelectedCategory] =
    useState<Category | null>(
      null
    );

  const loadCategories =
    async (): Promise<void> => {
      try {
        setLoading(true);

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
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    void loadCategories();
  }, []);

  const handleDelete =
    async (
      categoryId: string
    ): Promise<void> => {
      const confirmed =
        window.confirm(
          "Delete this category?"
        );

      if (!confirmed) {
        return;
      }

      try {
        const response =
          await fetch(
            `/api/categories/${categoryId}`,
            {
              method: "DELETE",
            }
          );

        if (!response.ok) {
          throw new Error(
            "Delete failed"
          );
        }

        await loadCategories();
      } catch (error) {
        console.error(error);
      }
    };

  const filteredCategories =
    categories.filter(
      (category) =>
        category.name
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
            Categories
          </h1>

          <p className="text-muted-foreground">
            Manage product categories
          </p>
        </div>

        <Button
          onClick={() => {
            setSelectedCategory(
              null
            );

            setOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      {/* Search */}

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search category..."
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

      {/* Category Table */}

      <Card>
        <CardHeader>
          <CardTitle>
            Category List
          </CardTitle>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="py-12 text-center">
              Loading categories...
            </div>
          ) : filteredCategories.length ===
            0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No categories found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    Name
                  </TableHead>

                  <TableHead>
                    Color
                  </TableHead>

                  <TableHead>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredCategories.map(
                  (category) => (
                    <TableRow
                      key={
                        category.id
                      }
                    >
                      <TableCell className="font-medium">
                        {
                          category.name
                        }
                      </TableCell>

                      <TableCell>
                        <Badge
                          style={{
                            backgroundColor:
                              category.color,
                          }}
                        >
                          {
                            category.color
                          }
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => {
                              setSelectedCategory(
                                category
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
                                category.id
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

      {/* Category Dialog */}

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedCategory
                ? "Edit Category"
                : "Create Category"}
            </DialogTitle>
          </DialogHeader>

          <CategoryForm
            category={
              selectedCategory
            }
            onSuccess={() => {
              setOpen(false);

              void loadCategories();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}