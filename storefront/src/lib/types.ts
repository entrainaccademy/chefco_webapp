export interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  isActive: boolean;
}

export interface Product {
  _id: string;
  sku?: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  packSize?: number;
  packUnit?: "g" | "kg" | "ml" | "L" | "pcs";
  images: string[];
  category: Category | string;
  stock: number;
  isActive: boolean;
}

export const ORDER_STATUSES = ["pending", "accepted", "confirmed", "dispatched", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number] | "preparing" | "out_for_delivery";

export interface OrderItem {
  product: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: { name: string; phone: string; address?: string };
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  pincode: string;
  houseNo: string;
  street: string;
  city: string;
  state: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface Faq {
  _id: string;
  question: string;
  answer: string;
}

export interface StoreSettings {
  storeName: string;
  phone?: string;
  address?: string;
  deliveryCharge: number;
  supportEmail?: string;
  whatsappNumber?: string;
  aboutUs?: string;
  termsAndConditions?: string;
  privacyPolicy?: string;
  shippingPolicy?: string;
  returnCancellationPolicy?: string;
}
