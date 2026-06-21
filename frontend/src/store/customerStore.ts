import { create } from "zustand";

export interface Customer {
  id: string;

  name: string;

  phone: string;

  email?: string;

  address?: string;

  loyaltyPoints: number;

  totalOrders: number;

  totalSpent: number;

  createdAt: string;
}

interface CustomerStore {
  customers: Customer[];

  selectedCustomer: Customer | null;

  loadCustomers: () => void;

  addCustomer: (
    customer: Omit<
      Customer,
      | "id"
      | "createdAt"
      | "loyaltyPoints"
      | "totalOrders"
      | "totalSpent"
    >
  ) => void;

  updateCustomer: (
    customer: Customer
  ) => void;

  deleteCustomer: (
    customerId: string
  ) => void;

  selectCustomer: (
    customerId: string
  ) => void;

  clearSelectedCustomer: () => void;

  addOrderToCustomer: (
    customerId: string,
    orderAmount: number
  ) => void;

  searchCustomers: (
    keyword: string
  ) => Customer[];
}

const sampleCustomers: Customer[] = [
  {
    id: "1",
    name: "Rahul Sharma",
    phone: "9876543210",
    email: "rahul@gmail.com",
    address: "Chennai",
    loyaltyPoints: 120,
    totalOrders: 15,
    totalSpent: 8500,
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Priya",
    phone: "9876543211",
    email: "priya@gmail.com",
    address: "Coimbatore",
    loyaltyPoints: 90,
    totalOrders: 10,
    totalSpent: 5200,
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    name: "Arun",
    phone: "9876543212",
    email: "arun@gmail.com",
    address: "Salem",
    loyaltyPoints: 50,
    totalOrders: 6,
    totalSpent: 2800,
    createdAt: new Date().toISOString(),
  },
];

export const useCustomerStore =
  create<CustomerStore>((set, get) => ({
    customers: [],

    selectedCustomer: null,

    loadCustomers: () => {
      set({
        customers: sampleCustomers,
      });
    },

    addCustomer: (
      customer
    ) => {
      const newCustomer: Customer = {
        ...customer,

        id: crypto.randomUUID(),

        loyaltyPoints: 0,

        totalOrders: 0,

        totalSpent: 0,

        createdAt:
          new Date().toISOString(),
      };

      set((state) => ({
        customers: [
          newCustomer,
          ...state.customers,
        ],
      }));
    },

    updateCustomer: (
      updatedCustomer
    ) => {
      set((state) => ({
        customers:
          state.customers.map(
            (customer) =>
              customer.id ===
              updatedCustomer.id
                ? updatedCustomer
                : customer
          ),
      }));
    },

    deleteCustomer: (
      customerId
    ) => {
      set((state) => ({
        customers:
          state.customers.filter(
            (customer) =>
              customer.id !==
              customerId
          ),

        selectedCustomer:
          state.selectedCustomer
            ?.id === customerId
            ? null
            : state.selectedCustomer,
      }));
    },

    selectCustomer: (
      customerId
    ) => {
      const customer =
        get().customers.find(
          (c) =>
            c.id === customerId
        ) || null;

      set({
        selectedCustomer:
          customer,
      });
    },

    clearSelectedCustomer: () => {
      set({
        selectedCustomer: null,
      });
    },

    addOrderToCustomer: (
      customerId,
      orderAmount
    ) => {
      set((state) => ({
        customers:
          state.customers.map(
            (customer) => {
              if (
                customer.id !==
                customerId
              ) {
                return customer;
              }

              return {
                ...customer,

                totalOrders:
                  customer.totalOrders +
                  1,

                totalSpent:
                  customer.totalSpent +
                  orderAmount,

                loyaltyPoints:
                  customer.loyaltyPoints +
                  Math.floor(
                    orderAmount /
                      10
                  ),
              };
            }
          ),
      }));
    },

    searchCustomers: (
      keyword
    ) => {
      const search =
        keyword.toLowerCase();

      return get().customers.filter(
        (customer) =>
          customer.name
            .toLowerCase()
            .includes(
              search
            ) ||
          customer.phone.includes(
            keyword
          ) ||
          customer.email
            ?.toLowerCase()
            .includes(
              search
            )
      );
    },
  }));