/**
 * Biashara One POS PWA - Data Models & Interface Contracts
 */

export interface ProductVariant {
  id: string;
  sku: string;
  name?: string;
  price: number;
  cost_price?: number;
  barcode?: string;
  current_stock: number;
  min_stock_alert?: number;
}

export interface Product {
  id: string;
  name: string;
  category_id?: string;
  category_name?: string;
  description?: string;
  variants: ProductVariant[];
}

export interface CartItem {
  variantId: string;
  productId: string;
  productName: string;
  variantName?: string;
  sku: string;
  barcode?: string;
  price: number;
  quantity: number;
  maxStock: number;
}

export interface Customer {
  id: string;
  name: string;
  phone_number: string;
  current_debt: number;
  credit_limit: number;
}

export type PaymentMethod = 'CASH' | 'MOBILE_MONEY' | 'CARD' | 'CREDIT';

export interface PaymentLine {
  method: PaymentMethod;
  amount: number;
  reference?: string;
}

export interface SalePayload {
  id: string; // UUIDv7
  store_id: string;
  customer_id?: string | null;
  items: {
    id: string; // UUIDv7
    variant_id: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
  }[];
  payments: {
    id: string; // UUIDv7
    amount: number;
    payment_method: PaymentMethod;
    reference?: string;
  }[];
  total_amount: number;
  cash_tendered?: number;
  change_due?: number;
  notes?: string;
  created_at: string;
}

export interface CashierUser {
  id: string;
  username: string;
  email?: string;
  name?: string;
  full_name?: string;
  role: string;
  store_id?: string;
  store_name?: string;
  has_pin?: boolean;
}

export type EdgeConnectionState = 'ONLINE_EDGE' | 'OFFLINE_LOCAL' | 'CLOUD_SYNCING' | 'DISCONNECTED';
