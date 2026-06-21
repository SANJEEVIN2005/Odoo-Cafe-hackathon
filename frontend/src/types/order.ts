import { Product } from "./product";

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  product: Product;
}

export interface Order {
  id: string;
  orderNumber: string;
  status:
    | "DRAFT"
    | "SENT_TO_KITCHEN"
    | "PREPARING"
    | "COMPLETED"
    | "PAID"
    | "CANCELLED";

  subtotal: number;
  tax: number;
  discount: number;
  total: number;

  items: OrderItem[];
}