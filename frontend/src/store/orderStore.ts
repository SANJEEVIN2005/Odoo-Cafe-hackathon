import { create } from "zustand";

export type OrderStatus =
  | "PENDING"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  tax: number;
}

export interface Order {
  id: string;

  orderNumber: string;

  customerName?: string;

  tableNumber?: string;

  items: OrderItem[];

  subtotal: number;

  taxTotal: number;

  discount: number;

  grandTotal: number;

  paymentMethod:
    | "CASH"
    | "CARD"
    | "UPI";

  status: OrderStatus;

  createdAt: string;
}

interface OrderStore {
  orders: Order[];

  currentOrder: Order | null;

  createOrder: (
    order: Omit<Order, "id" | "orderNumber" | "createdAt">
  ) => void;

  updateOrderStatus: (
    orderId: string,
    status: OrderStatus
  ) => void;

  deleteOrder: (
    orderId: string
  ) => void;

  setCurrentOrder: (
    orderId: string
  ) => void;

  clearCurrentOrder: () => void;

  getOrderById: (
    orderId: string
  ) => Order | undefined;

  getTodayRevenue: () => number;

  getPendingOrders: () => Order[];

  getCompletedOrders: () => Order[];
}

export const useOrderStore =
  create<OrderStore>((set, get) => ({
    orders: [],

    currentOrder: null,

    createOrder: (order) => {
      const newOrder: Order = {
        ...order,

        id: crypto.randomUUID(),

        orderNumber: `ORD-${Date.now()}`,

        createdAt:
          new Date().toISOString(),
      };

      set((state) => ({
        orders: [
          newOrder,
          ...state.orders,
        ],
        currentOrder:
          newOrder,
      }));
    },

    updateOrderStatus: (
      orderId,
      status
    ) => {
      set((state) => ({
        orders:
          state.orders.map(
            (order) =>
              order.id ===
              orderId
                ? {
                    ...order,
                    status,
                  }
                : order
          ),
      }));

      const current =
        get().currentOrder;

      if (
        current &&
        current.id === orderId
      ) {
        set({
          currentOrder: {
            ...current,
            status,
          },
        });
      }
    },

    deleteOrder: (
      orderId
    ) => {
      set((state) => ({
        orders:
          state.orders.filter(
            (order) =>
              order.id !==
              orderId
          ),
      }));

      if (
        get().currentOrder?.id ===
        orderId
      ) {
        set({
          currentOrder: null,
        });
      }
    },

    setCurrentOrder: (
      orderId
    ) => {
      const order =
        get().orders.find(
          (o) =>
            o.id === orderId
        ) || null;

      set({
        currentOrder: order,
      });
    },

    clearCurrentOrder: () => {
      set({
        currentOrder: null,
      });
    },

    getOrderById: (
      orderId
    ) => {
      return get().orders.find(
        (order) =>
          order.id === orderId
      );
    },

    getTodayRevenue: () => {
      return get().orders
        .filter(
          (order) =>
            order.status ===
            "COMPLETED"
        )
        .reduce(
          (
            total,
            order
          ) =>
            total +
            order.grandTotal,
          0
        );
    },

    getPendingOrders: () => {
      return get().orders.filter(
        (order) =>
          order.status ===
            "PENDING" ||
          order.status ===
            "PREPARING"
      );
    },

    getCompletedOrders: () => {
      return get().orders.filter(
        (order) =>
          order.status ===
          "COMPLETED"
      );
    },
  }));