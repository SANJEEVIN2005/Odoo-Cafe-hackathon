import { Product } from "@/types/product";

export async function getProducts(): Promise<Product[]> {
  try {
    const response = await fetch("/api/products");

    console.log("Response Status:", response.status);

    const result = await response.json();

    console.log("Products Response:", result);

    if (Array.isArray(result)) {
      return result;
    }

    if (Array.isArray(result.data)) {
      return result.data;
    }

    if (Array.isArray(result.products)) {
      return result.products;
    }

    return [];
  } catch (error) {
    console.error("Products API Error:", error);
    return [];
  }
}