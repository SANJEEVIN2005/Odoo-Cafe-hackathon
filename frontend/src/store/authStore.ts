import { create } from "zustand";

export type UserRole =
  | "ADMIN"
  | "MANAGER"
  | "CASHIER"
  | "WAITER"
  | "KITCHEN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthStore {
  user: User | null;

  isAuthenticated: boolean;

  isLoading: boolean;

  login: (
    credentials: LoginPayload
  ) => Promise<boolean>;

  logout: () => void;

  setUser: (
    user: User
  ) => void;

  hasRole: (
    role: UserRole
  ) => boolean;
}

const mockUsers = [
  {
    id: "1",
    name: "Admin User",
    email: "admin@odoocafe.com",
    password: "admin123",
    role: "ADMIN" as UserRole,
  },
  {
    id: "2",
    name: "Cashier User",
    email: "cashier@odoocafe.com",
    password: "cashier123",
    role: "CASHIER" as UserRole,
  },
  {
    id: "3",
    name: "Manager User",
    email: "manager@odoocafe.com",
    password: "manager123",
    role: "MANAGER" as UserRole,
  },
];

export const useAuthStore =
  create<AuthStore>((set, get) => ({
    user: null,

    isAuthenticated: false,

    isLoading: false,

    login: async (
      credentials
    ) => {
      try {
        set({
          isLoading: true,
        });

        await new Promise(
          (resolve) =>
            setTimeout(
              resolve,
              1000
            )
        );

        const foundUser =
          mockUsers.find(
            (user) =>
              user.email ===
                credentials.email &&
              user.password ===
                credentials.password
          );

        if (!foundUser) {
          set({
            isLoading: false,
          });

          return false;
        }

        const authUser: User = {
          id: foundUser.id,
          name: foundUser.name,
          email:
            foundUser.email,
          role:
            foundUser.role,
        };

        localStorage.setItem(
          "odoo-cafe-user",
          JSON.stringify(
            authUser
          )
        );

        set({
          user: authUser,
          isAuthenticated:
            true,
          isLoading: false,
        });

        return true;
      } catch (error) {
        console.error(error);

        set({
          isLoading: false,
        });

        return false;
      }
    },

    logout: () => {
      localStorage.removeItem(
        "odoo-cafe-user"
      );

      set({
        user: null,
        isAuthenticated:
          false,
      });
    },

    setUser: (user) => {
      set({
        user,
        isAuthenticated:
          true,
      });
    },

    hasRole: (role) => {
      const currentUser =
        get().user;

      if (!currentUser) {
        return false;
      }

      return (
        currentUser.role ===
        role
      );
    },
  }));