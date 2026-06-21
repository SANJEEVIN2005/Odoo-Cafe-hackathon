export interface Product {
  id: string;
  name: string;
  price: number;
  tax: number;
  description: string;
  categoryId: string;
  categoryName: string;

  image: string;
  isAvailable: boolean;

  createdAt: string;
  updatedAt: string;
}