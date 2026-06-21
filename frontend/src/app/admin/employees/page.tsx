"use client";

import { useEffect, useState } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";

import EmployeeForm from "@/components/admin/EmployeeForm";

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

interface Employee {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "CASHIER";
  isActive: boolean;
}

export default function EmployeesPage() {
  const [employees, setEmployees] =
    useState<Employee[]>([]);

  const [loading, setLoading] =
    useState<boolean>(true);

  const [search, setSearch] =
    useState<string>("");

  const [open, setOpen] =
    useState<boolean>(false);

  const [selectedEmployee,
    setSelectedEmployee] =
    useState<Employee | null>(
      null
    );

  const loadEmployees =
    async (): Promise<void> => {
      try {
        setLoading(true);

        const response =
          await fetch(
            "/api/employees"
          );

        if (!response.ok) {
          throw new Error(
            "Failed to load employees"
          );
        }

        const data: Employee[] =
          await response.json();

        setEmployees(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    void loadEmployees();
  }, []);

  const handleDelete =
    async (
      employeeId: string
    ): Promise<void> => {
      const confirmed =
        window.confirm(
          "Delete this employee?"
        );

      if (!confirmed) {
        return;
      }

      try {
        const response =
          await fetch(
            `/api/employees/${employeeId}`,
            {
              method: "DELETE",
            }
          );

        if (!response.ok) {
          throw new Error(
            "Delete failed"
          );
        }

        await loadEmployees();
      } catch (error) {
        console.error(error);
      }
    };

  const filteredEmployees =
    employees.filter(
      (employee) =>
        employee.name
          .toLowerCase()
          .includes(
            search.toLowerCase()
          ) ||
        employee.email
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
            Employees
          </h1>

          <p className="text-muted-foreground">
            Manage staff accounts
          </p>
        </div>

        <Button
          onClick={() => {
            setSelectedEmployee(
              null
            );

            setOpen(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Employee
        </Button>
      </div>

      {/* Search */}

      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

            <Input
              placeholder="Search employees..."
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

      {/* Table */}

      <Card>
        <CardHeader>
          <CardTitle>
            Employee List
          </CardTitle>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="py-12 text-center">
              Loading employees...
            </div>
          ) : filteredEmployees.length ===
            0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No employees found
            </div>
          ) : (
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
                    Role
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
                {filteredEmployees.map(
                  (employee) => (
                    <TableRow
                      key={
                        employee.id
                      }
                    >
                      <TableCell className="font-medium">
                        {
                          employee.name
                        }
                      </TableCell>

                      <TableCell>
                        {
                          employee.email
                        }
                      </TableCell>

                      <TableCell>
                        <Badge>
                          {
                            employee.role
                          }
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant={
                            employee.isActive
                              ? "default"
                              : "secondary"
                          }
                        >
                          {employee.isActive
                            ? "Active"
                            : "Archived"}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => {
                              setSelectedEmployee(
                                employee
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
                                employee.id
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

      {/* Employee Dialog */}

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {selectedEmployee
                ? "Edit Employee"
                : "Create Employee"}
            </DialogTitle>
          </DialogHeader>

          <EmployeeForm
            employee={
              selectedEmployee
            }
            onSuccess={() => {
              setOpen(false);

              void loadEmployees();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}