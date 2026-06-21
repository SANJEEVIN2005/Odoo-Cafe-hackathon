import { create } from "zustand";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  tax: number;
  image?: string;
  category?: string;
}

interface CartStore {
  items: CartItem[];

  subtotal: number;
  taxTotal: number;
  discount: number;
  grandTotal: number;

  addItem: (item: CartItem) => void;

  removeItem: (id: string) => void;

  increaseQuantity: (id: string) => void;

  decreaseQuantity: (id: string) => void;

  updateQuantity: (
    id: string,
    quantity: number
  ) => void;

  applyDiscount: (
    discount: number
  ) => void;

  clearCart: () => void;

  calculateTotals: () => void;
}

export const useCartStore =
  create<CartStore>((set, get) => ({
    items: [],

    subtotal: 0,

    taxTotal: 0,

    discount: 0,

    grandTotal: 0,

    addItem: (item: CartItem) => {
      const items = [...get().items];

      const existingItem = items.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        items.push({
          ...item,
          quantity: 1,
        });
      }

      set({ items });

      get().calculateTotals();
    },

    removeItem: (id: string) => {
      const items = get().items.filter(
        (item) => item.id !== id
      );

      set({ items });

      get().calculateTotals();
    },

    increaseQuantity: (id: string) => {
      const items = get().items.map(
        (item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
      );

      set({ items });

      get().calculateTotals();
    },

    decreaseQuantity: (id: string) => {
      const items = get().items
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) => item.quantity > 0
        );

      set({ items });

      get().calculateTotals();
    },

    updateQuantity: (
      id: string,
      quantity: number
    ) => {
      const items = get().items.map(
        (item) =>
          item.id === id
            ? {
                ...item,
                quantity,
              }
            : item
      );

      set({ items });

      get().calculateTotals();
    },

    applyDiscount: (
      discount: number
    ) => {
      set({ discount });

      get().calculateTotals();
    },

    clearCart: () => {
      set({
        items: [],
        subtotal: 0,
        taxTotal: 0,
        discount: 0,
        grandTotal: 0,
      });
    },

    calculateTotals: () => {
      const items = get().items;

      const subtotal = items.reduce(
        (total, item) =>
          total +
          item.price * item.quantity,
        0
      );

      const taxTotal = items.reduce(
        (total, item) =>
          total +
          (item.price *
            item.quantity *
            item.tax) /
            100,
        0
      );

      const discount =
        get().discount;

      const grandTotal =
        subtotal +
        taxTotal -
        discount;

      set({
        subtotal,
        taxTotal,
        grandTotal:
          grandTotal > 0
            ? grandTotal
            : 0,
      });
    },
  }));