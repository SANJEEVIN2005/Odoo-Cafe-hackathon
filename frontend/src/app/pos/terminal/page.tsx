"use client";

import ProductGrid from "@/components/pos/ProductGrid";
import CartSection from "@/components/pos/CartSection";
import OrderView from "@/components/pos/OrderView";

import { useCartStore } from "@/store/cartStore";
import { createOrder } from "@/lib/api/orders";

export default function TerminalPage() {
  const {
    items,
    subtotal,
    taxTotal,
    discount,
    grandTotal,
    clearCart,
  } = useCartStore();

  const handleAssignCustomer = () => {
    alert("Customer assignment feature coming soon");
  };

  const handleApplyCoupon = () => {
    alert("Coupon feature coming soon");
  };

  const handleSendToKitchen = async () => {
    try {
      if (items.length === 0) {
        alert("Cart is empty");
        return;
      }

      const orderData = {
        items: items.map((item) => ({
          productId: item.id,
          productName: item.name,
          quantity: item.quantity,
          unitPrice: item.price,
          taxRate: item.tax,
          lineTotal: item.price * item.quantity,
        })),
        subtotal,
        taxAmount: taxTotal,
        discountAmount: discount,
        totalAmount: grandTotal,
        status: "PENDING",
        createdAt: new Date().toISOString(),
      };

      console.log("Creating Order:", orderData);

      const response = await createOrder(orderData);

      console.log("Order Created:", response);

      alert("Order sent to kitchen successfully!");

      clearCart();
    } catch (error) {
      console.error("Order Creation Error:", error);

      alert("Failed to create order");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      {/* Page Header */}
      <div className="mb-4">
        <h1 className="text-3xl font-bold">
          POS Terminal
        </h1>

        <p className="text-muted-foreground">
          Manage orders, customers and payments
        </p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Products */}
        <div className="xl:col-span-7">
          <ProductGrid />
        </div>

        {/* Cart */}
        <div className="xl:col-span-5">
          <CartSection />
        </div>
      </div>

      {/* Order Summary */}
      <div className="mt-4">
        <OrderView
          onAssignCustomer={handleAssignCustomer}
          onApplyCoupon={handleApplyCoupon}
          onSendToKitchen={handleSendToKitchen}
        />
      </div>
    </div>
  );
}