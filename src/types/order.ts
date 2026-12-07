export type OrderStatus =
  | "requested"
  | "accepted"
  | "rejected"
  | "cancelled"
  | "completed";

export interface OrderPerson {
  _id: string;
  name: string;
  email: string;
}

export interface OrderSummary {
  _id: string;
  product: string;
  productTitle: string;
  productImage: string;
  price: number;
  location: string;
  status: OrderStatus;
  buyer: OrderPerson;
  seller: OrderPerson;
  createdAt: string;
  updatedAt: string;
}
