export interface Category {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const ORDER_STATUSES = [
  "pending",
  "accepted",
  "confirmed",
  "dispatched",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    phone: string;
    address?: string;
  };
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  totalOrders: number;
  totalProducts: number;
  totalCategories: number;
  totalCustomers: number;
  totalRevenue: number;
  ordersByStatus: Partial<Record<OrderStatus, number>>;
  topProducts: { name: string; quantitySold: number; revenue: number }[];
}

export interface Customer {
  phone: string;
  name: string;
  address?: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string;
}

export interface CustomerAccount {
  _id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  actorName: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  entityLabel: string;
  details?: string;
  createdAt: string;
}

export interface Settings {
  storeName: string;
  phone?: string;
  address?: string;
  deliveryCharge: number;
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
  createdAt: string;
  updatedAt: string;
}
