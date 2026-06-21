import { create } from "zustand";

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  description: string;
  price: number;
  tax: number;
  stock: number;
  image: string;
  isAvailable: boolean;
}

interface ProductStore {
  products: Product[];
  filteredProducts: Product[];
  selectedCategory: string;

  loadProducts: () => void;

  setCategory: (
    categoryId: string
  ) => void;

  searchProducts: (
    keyword: string
  ) => void;

  addProduct: (
    product: Product
  ) => void;

  updateProduct: (
    product: Product
  ) => void;

  deleteProduct: (
    id: string
  ) => void;
}

const sampleProducts: Product[] = [
  {
    id: "1",
    name: "Cappuccino",
    categoryId: "coffee",
    categoryName: "Coffee",
    description:
      "Fresh milk cappuccino",
    price: 120,
    tax: 5,
    stock: 100,
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93",
    isAvailable: true,
  },
  {
    id: "2",
    name: "Espresso",
    categoryId: "coffee",
    categoryName: "Coffee",
    description:
      "Strong espresso shot",
    price: 90,
    tax: 5,
    stock: 100,
    image:
      "https://images.unsplash.com/photo-1511920170033-f8396924c348",
    isAvailable: true,
  },
  {
    id: "3",
    name: "Veg Burger",
    categoryId: "burger",
    categoryName: "Burger",
    description:
      "Loaded veg burger",
    price: 180,
    tax: 5,
    stock: 50,
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
    isAvailable: true,
  },
  {
    id: "4",
    name: "French Fries",
    categoryId: "snacks",
    categoryName: "Snacks",
    description:
      "Crispy french fries",
    price: 140,
    tax: 5,
    stock: 60,
    image:
      "https://images.unsplash.com/photo-1576107232684-1279f390859f",
    isAvailable: true,
  },
  {
    id: "5",
    name: "Pizza",
    categoryId: "pizza",
    categoryName: "Pizza",
    description:
      "Cheese burst pizza",
    price: 320,
    tax: 5,
    stock: 40,
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591",
    isAvailable: true,
  },
  {
    id: "6",
    name: "Cold Coffee",
    categoryId: "coffee",
    categoryName: "Coffee",
    description:
      "Iced cold coffee",
    price: 160,
    tax: 5,
    stock: 80,
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735",
    isAvailable: true,
  },
  {
    id: "7",
    name: "Chocolate Cake",
    categoryId: "dessert",
    categoryName: "Dessert",
    description:
      "Rich chocolate cake",
    price: 150,
    tax: 5,
    stock: 35,
    image:
      "https://images.unsplash.com/photo-1578985545062-69928b1d9587",
    isAvailable: true,
  },
  {
    id: "8",
    name: "Fresh Lime Juice",
    categoryId: "juice",
    categoryName: "Juices",
    description:
      "Refreshing lime juice",
    price: 90,
    tax: 5,
    stock: 90,
    image:
      "https://images.unsplash.com/photo-1622597467836-f3285f2131b8",
    isAvailable: true,
  },
];

export const useProductStore =
  create<ProductStore>((set, get) => ({
    products: [],

    filteredProducts: [],

    selectedCategory: "all",

    loadProducts: () => {
      set({
        products: sampleProducts,
        filteredProducts:
          sampleProducts,
      });
    },

    setCategory: (
      categoryId
    ) => {
      const products =
        get().products;

      if (
        categoryId === "all"
      ) {
        set({
          selectedCategory:
            categoryId,
          filteredProducts:
            products,
        });

        return;
      }

      const filtered =
        products.filter(
          (product) =>
            product.categoryId ===
            categoryId
        );

      set({
        selectedCategory:
          categoryId,
        filteredProducts:
          filtered,
      });
    },

    searchProducts: (
      keyword
    ) => {
      const products =
        get().products;

      const filtered =
        products.filter(
          (product) =>
            product.name
              .toLowerCase()
              .includes(
                keyword.toLowerCase()
              ) ||
            product.description
              .toLowerCase()
              .includes(
                keyword.toLowerCase()
              )
        );

      set({
        filteredProducts:
          filtered,
      });
    },

    addProduct: (
      product
    ) => {
      const products = [
        ...get().products,
        product,
      ];

      set({
        products,
        filteredProducts:
          products,
      });
    },

    updateProduct: (
      updatedProduct
    ) => {
      const products =
        get().products.map(
          (product) =>
            product.id ===
            updatedProduct.id
              ? updatedProduct
              : product
        );

      set({
        products,
        filteredProducts:
          products,
      });
    },

    deleteProduct: (
      id
    ) => {
      const products =
        get().products.filter(
          (product) =>
            product.id !== id
        );

      set({
        products,
        filteredProducts:
          products,
      });
    },
  }));