// customerDisplayStore.ts
import { create } from "zustand";

interface CustomerDisplayStore {
  view: "ORDER" | "PAYMENT" | "COMPLETED";
}

export const useCustomerDisplayStore =
  create<CustomerDisplayStore>(() => ({
    view: "ORDER",
  }));