"use client";

import { useState } from "react";
import {
    Menu,
    Search,
    Bell,
    ChefHat,
} from "lucide-react";


import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    Avatar,
    AvatarFallback,
} from "@/components/ui/avatar";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
    Sheet,
    SheetContent,
    SheetTrigger,
} from "@/components/ui/sheet";

import Sidebar from "./Sidebar";

export default function Navbar() {
    const [search, setSearch] = useState("");


    return (
        <header className="sticky top-0 z-50 w-full border-b bg-white">
            <div className="flex h-16 items-center justify-between px-4 lg:px-6">
                {/* Left */}
                <div className="flex items-center gap-3">
                    {/* Mobile Sidebar */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="lg:hidden"
                            >
                                <Menu className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>

                        <SheetContent
                            side="left"
                            className="p-0"
                        >
                            <Sidebar />
                        </SheetContent>
                    </Sheet>

                    <div className="flex items-center gap-2">
                        <ChefHat className="h-7 w-7 text-orange-600" />

                        <div>
                            <h1 className="text-lg font-bold">
                                Odoo Cafe POS
                            </h1>

                            <p className="text-xs text-muted-foreground">
                                Restaurant Management System
                            </p>
                        </div>
                    </div>
                </div>

                {/* Center Search */}
                <div className="hidden w-full max-w-md md:flex">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />

                        <Input
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Search products..."
                            className="pl-9"
                        />
                    </div>
                </div>

                {/* Right */}
                <div className="flex items-center gap-3">
                    {/* Table Badge */}
                    

                    {/* Employee Badge */}
                    

                    {/* Notification */}
                    <Button
                        variant="ghost"
                        size="icon"
                    >
                        <Bell className="h-5 w-5" />
                    </Button>

                    {/* User Menu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="h-10 w-10 rounded-full p-0"
                            >
                                <Avatar>
                                    <AvatarFallback>
                                        U
                                    </AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                            align="end"
                            className="w-48"
                        >
                            <DropdownMenuItem>
                                Profile
                            </DropdownMenuItem>

                            <DropdownMenuItem>
                                Settings
                            </DropdownMenuItem>

                            <DropdownMenuItem>
                                Logout
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Mobile Search */}
            <div className="border-t p-3 md:hidden">
                <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />

                    <Input
                        value={search}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search products..."
                        className="pl-9"
                    />
                </div>
            </div>
        </header>
    );
}