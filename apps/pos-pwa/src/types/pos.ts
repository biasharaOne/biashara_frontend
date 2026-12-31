/**
 * Biashara One POS PWA - Data Models & Interface Contracts
 */

export interface ProductVariant {
  id: string;
  sku: string;
  name?: string;
  price: number;
  price_currency?: string;
  cost_price?: number;
  barcode?: string;
  unit_of_measure?: string;
  warehouseId?: string;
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

export interface CategoryItem {
  id: string;
  name: string;
  count: number;
}

export interface PosSettings {
  paper_size: '58mm' | '80mm';
  receipt_header: string;
  receipt_footer: string;
  show_dual_currency: boolean;
  allow_credit_sales: boolean;
  allow_discounts: boolean;
  allow_out_of_stock: boolean;
  allow_product_click: boolean;
}

export interface TenantContext {
  business_name: string;
  base_currency: string;
  exchange_rate: number;
  address: string;
  phone: string;
  tax_id: string;
  commerce_reg: string;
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
  warehouseId?: string;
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
  customer_name?: string;
  cashier_name?: string;
  currency: string;
  items: {
    id: string; // UUIDv7
    variant_id: string;
    product_name: string;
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
  payment_method: PaymentMethod;
  total_amount: number;
  paid_amount: number;
  debt_amount: number;
  cash_tendered?: number;
  change_due?: number;
  offline_queued?: boolean;
  verification_signature?: string;
  verification_url?: string;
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
