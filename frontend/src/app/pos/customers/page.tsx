"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Search,
  Plus,
  Edit,
  Trash2,
  Users,
  RefreshCw,
  Mail,
  Phone,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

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
  DialogTrigger,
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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { z } from "zod";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

const customerSchema = z.object({
  name: z
    .string()
    .min(2, "Name is required"),

  email: z
    .string()
    .email("Invalid email"),

  phone: z
    .string()
    .min(10, "Phone number required"),
});

type CustomerFormValues =
  z.infer<typeof customerSchema>;

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] =
    useState<Customer[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);

  const form =
    useForm<CustomerFormValues>({
      resolver:
        zodResolver(customerSchema) as never,

      defaultValues: {
        name: "",
        email: "",
        phone: "",
      },
    });

  const loadCustomers =
    async (): Promise<void> => {
      try {
        setLoading(true);

        const response =
          await fetch("/api/customers");

        if (!response.ok) {
          throw new Error(
            "Failed to fetch customers"
          );
        }

        const data =
          await response.json();

        setCustomers(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers =
    useMemo(() => {
      return customers.filter(
        (customer) =>
          customer.name
            .toLowerCase()
            .includes(
              search.toLowerCase()
            ) ||
          customer.email
            .toLowerCase()
            .includes(
              search.toLowerCase()
            ) ||
          customer.phone.includes(
            search
          )
      );
    }, [customers, search]);

  const handleCreateCustomer =
    async (
      values: CustomerFormValues
    ) => {
      try {
        const response =
          await fetch(
            selectedCustomer
              ? `/api/customers/${selectedCustomer.id}`
              : "/api/customers",
            {
              method:
                selectedCustomer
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
            "Failed to save customer"
          );
        }

        form.reset();

        setDialogOpen(false);

        setSelectedCustomer(
          null
        );

        loadCustomers();
      } catch (error) {
        console.error(error);
      }
    };

  const handleDelete =
    async (
      customerId: string
    ) => {
      const confirmed =
        window.confirm(
          "Delete this customer?"
        );

      if (!confirmed) return;

      try {
        const response =
          await fetch(
            `/api/customers/${customerId}`,
            {
              method: "DELETE",
            }
          );

        if (!response.ok) {
          throw new Error(
            "Delete failed"
          );
        }

        loadCustomers();
      } catch (error) {
        console.error(error);
      }
    };

  const openEditDialog =
    (
      customer: Customer
    ) => {
      setSelectedCustomer(
        customer
      );

      form.reset({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      });

      setDialogOpen(true);
    };

  const openCreateDialog =
    () => {
      setSelectedCustomer(
        null
      );

      form.reset({
        name: "",
        email: "",
        phone: "",
      });

      setDialogOpen(true);
    };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Customers
          </h1>

          <p className="text-muted-foreground">
            Manage customer records
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={
              loadCustomers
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
            New Customer
          </Button>
        </div>
      </div>

      {/* Search */}

      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search customers..."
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

      {/* Loading */}

      {loading && (
        <Card>
          <CardContent className="flex h-40 items-center justify-center">
            Loading customers...
          </CardContent>
        </Card>
      )}

      {/* Empty */}

      {!loading &&
        filteredCustomers.length ===
          0 && (
          <Card>
            <CardContent className="flex h-40 flex-col items-center justify-center gap-4">
              <Users className="h-10 w-10 text-muted-foreground" />

              <p>
                No customers found
              </p>
            </CardContent>
          </Card>
        )}

      {/* Table */}

      {!loading &&
        filteredCustomers.length >
          0 && (
          <Card>
            <CardHeader>
              <CardTitle>
                Customer List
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
                      Email
                    </TableHead>

                    <TableHead>
                      Phone
                    </TableHead>

                    <TableHead>
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {filteredCustomers.map(
                    (
                      customer
                    ) => (
                      <TableRow
                        key={
                          customer.id
                        }
                      >
                        <TableCell>
                          {
                            customer.name
                          }
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            {
                              customer.email
                            }
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            {
                              customer.phone
                            }
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() =>
                                openEditDialog(
                                  customer
                                )
                              }
                            >
                              <Edit className="h-4 w-4" />
                            </Button>

                            <Button
                              size="icon"
                              variant="destructive"
                              onClick={() =>
                                handleDelete(
                                  customer.id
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

      {/* Dialog */}

      <Dialog
        open={dialogOpen}
        onOpenChange={
          setDialogOpen
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedCustomer
                ? "Edit Customer"
                : "Create Customer"}
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(
                handleCreateCustomer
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
                }: {
                  field: any;
                }) => (
                  <FormItem>
                    <FormLabel>
                      Name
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
                name="email"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem>
                    <FormLabel>
                      Email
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
                name="phone"
                render={({
                  field,
                }: {
                  field: any;
                }) => (
                  <FormItem>
                    <FormLabel>
                      Phone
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

              <Button
                className="w-full"
                type="submit"
              >
                {selectedCustomer
                  ? "Update Customer"
                  : "Create Customer"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}