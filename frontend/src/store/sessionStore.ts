import { create } from "zustand";

export interface Session {
  id: string;

  openedAt: string;

  closedAt: string | null;

  openedBy: string;

  status: "OPEN" | "CLOSED";

  openingCash: number;

  closingCash: number;

  totalOrders: number;

  totalRevenue: number;

  cashRevenue: number;

  cardRevenue: number;

  upiRevenue: number;
}

interface SessionStore {
  currentSession: Session | null;

  sessions: Session[];

  openSession: (
    openingCash: number,
    openedBy: string
  ) => void;

  closeSession: (
    closingCash: number
  ) => void;

  addOrderRevenue: (
    amount: number,
    paymentMethod: "CASH" | "CARD" | "UPI"
  ) => void;

  getTodayRevenue: () => number;

  getCurrentSession: () => Session | null;

  clearSession: () => void;
}

export const useSessionStore =
  create<SessionStore>((set, get) => ({
    currentSession: null,

    sessions: [],

    openSession: (
      openingCash,
      openedBy
    ) => {
      const newSession: Session = {
        id: crypto.randomUUID(),

        openedAt:
          new Date().toISOString(),

        closedAt: null,

        openedBy,

        status: "OPEN",

        openingCash,

        closingCash: 0,

        totalOrders: 0,

        totalRevenue: 0,

        cashRevenue: 0,

        cardRevenue: 0,

        upiRevenue: 0,
      };

      set((state) => ({
        currentSession:
          newSession,

        sessions: [
          newSession,
          ...state.sessions,
        ],
      }));
    },

    closeSession: (
      closingCash
    ) => {
      const current =
        get().currentSession;

      if (!current) return;

      const updatedSession: Session =
        {
          ...current,

          status: "CLOSED",

          closedAt:
            new Date().toISOString(),

          closingCash,
        };

      set((state) => ({
        currentSession: null,

        sessions:
          state.sessions.map(
            (session) =>
              session.id ===
              updatedSession.id
                ? updatedSession
                : session
          ),
      }));
    },

    addOrderRevenue: (
      amount,
      paymentMethod
    ) => {
      const current =
        get().currentSession;

      if (!current) return;

      const updatedSession: Session =
        {
          ...current,

          totalOrders:
            current.totalOrders + 1,

          totalRevenue:
            current.totalRevenue +
            amount,

          cashRevenue:
            paymentMethod ===
            "CASH"
              ? current.cashRevenue +
                amount
              : current.cashRevenue,

          cardRevenue:
            paymentMethod ===
            "CARD"
              ? current.cardRevenue +
                amount
              : current.cardRevenue,

          upiRevenue:
            paymentMethod ===
            "UPI"
              ? current.upiRevenue +
                amount
              : current.upiRevenue,
        };

      set((state) => ({
        currentSession:
          updatedSession,

        sessions:
          state.sessions.map(
            (session) =>
              session.id ===
              updatedSession.id
                ? updatedSession
                : session
          ),
      }));
    },

    getTodayRevenue: () => {
      return get().sessions.reduce(
        (total, session) =>
          total +
          session.totalRevenue,
        0
      );
    },

    getCurrentSession: () => {
      return get().currentSession;
    },

    clearSession: () => {
      set({
        currentSession: null,
      });
    },
  }));