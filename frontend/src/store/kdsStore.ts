// kdsStore.ts
import { create } from "zustand";

interface KdsStore {
  selectedOrderId: string | null;
}

export const useKdsStore = create<KdsStore>(() => ({
  selectedOrderId: null,
}));