import { create } from 'zustand';
import {
  CartItem,
  CategoryItem,
  Customer,
  EdgeConnectionState,
  Product,
  ProductVariant,
  SalePayload,
} from '@/types/pos';
import { edgeFetch } from '@/lib/api';

const CATALOG_CACHE_KEY = 'biashara_pos_catalog_v1';

interface PosState {
  products: Product[];
  categories: CategoryItem[];
  isSyncingCatalog: boolean;
  lastCatalogSyncAt: string | null;
  catalogError: string | null;

  cart: CartItem[];
  selectedCustomer: Customer | null;
  selectedCategory: string;
  searchQuery: string;
  discountPercent: number;
  taxPercent: number;
  edgeState: EdgeConnectionState;
  isCheckoutOpen: boolean;
  lastCompletedSale: SalePayload | null;

  // Catalog & Scanner Actions
  initCatalogFromCache: () => void;
  loadCatalog: () => Promise<void>;
  scanBarcode: (
    rawCode: string,
    allowOutOfStock?: boolean,
  ) => { status: 'added' | 'out_of_stock' | 'not_found'; label?: string };

  // Cart Actions
  addItem: (product: Product, variant: ProductVariant, allowOutOfStock?: boolean) => boolean;
  updateQuantity: (variantId: string, quantity: number, allowOutOfStock?: boolean) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  setCustomer: (customer: Customer | null) => void;
  setCategory: (category: string) => void;
  setSearch: (query: string) => void;
  setDiscount: (percent: number) => void;
  setTax: (percent: number) => void;
  setEdgeState: (state: EdgeConnectionState) => void;
  setCheckoutOpen: (open: boolean) => void;
  setLastCompletedSale: (sale: SalePayload | null) => void;

  // Computed calculations
  subtotal: () => number;
  discountAmount: () => number;
  taxAmount: () => number;
  grandTotal: () => number;
  totalItems: () => number;
}

function buildCategories(products: Product[]): CategoryItem[] {
  const counts = new Map<string, number>();
  for (const p of products) {
    const name = p.category_name || 'Uncategorized';
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ id: name, name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const usePosStore = create<PosState>((set, get) => ({
  products: [],
  categories: [],
  isSyncingCatalog: false,
  lastCatalogSyncAt: null,
  catalogError: null,

  cart: [],
  selectedCustomer: null,
  selectedCategory: 'ALL',
  searchQuery: '',
  discountPercent: 0,
  taxPercent: 0,
  edgeState: 'ONLINE_EDGE',
  isCheckoutOpen: false,
  lastCompletedSale: null,

  initCatalogFromCache: () => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(CATALOG_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.products)) {
          set({
            products: parsed.products,
            categories: buildCategories(parsed.products),
            lastCatalogSyncAt: parsed.syncedAt || null,
          });
        }
      }
    } catch {
      // ignore corrupted cache
    }
  },

  loadCatalog: async () => {
    set({ isSyncingCatalog: true, catalogError: null });

    const [productsRes, stockRes] = await Promise.all([
      edgeFetch<any>('products/?page_size=500'),
      edgeFetch<any>('inventory/stocks/?page_size=1000'),
    ]);

    if (productsRes.error || !productsRes.data) {
      set({
        isSyncingCatalog: false,
        edgeState: productsRes.status === 0 ? 'OFFLINE_LOCAL' : get().edgeState,
        catalogError: productsRes.error || 'Failed to sync catalog.',
      });
      return;
    }

    const rawProducts = Array.isArray(productsRes.data)
      ? productsRes.data
      : productsRes.data.results || [];
    const rawStocks =
      stockRes.data && !stockRes.error
        ? Array.isArray(stockRes.data)
          ? stockRes.data
          : stockRes.data.results || []
        : [];

    // Aggregate stock across warehouses per variant
    const stockByVariant = new Map<string, number>();
    const thresholdByVariant = new Map<string, number>();
    const warehouseByVariant = new Map<string, string>();
    let fallbackWarehouseId = '';

    for (const row of rawStocks) {
      const vid = row.variant || row.variant_id;
      const whId = row.warehouse || row.warehouse_id;
      if (whId && !fallbackWarehouseId) fallbackWarehouseId = whId;
      if (!vid) continue;
      const qty = Number(row.quantity || 0);
      stockByVariant.set(vid, (stockByVariant.get(vid) || 0) + qty);
      if (whId && (qty > 0 || !warehouseByVariant.has(vid))) {
        warehouseByVariant.set(vid, whId);
      }
      if (row.low_stock_threshold !== undefined) {
        thresholdByVariant.set(vid, Number(row.low_stock_threshold));
      }
    }

    const normalized: Product[] = rawProducts
      .filter((p: any) => p.is_active !== false)
      .map((p: any) => {
        const variants: ProductVariant[] = (p.variants || [])
          .filter((v: any) => v.is_active !== false)
          .map((v: any) => ({
            id: v.id,
            sku: v.sku || '',
            name: v.unit_of_measure || v.name || 'Unit',
            price: Number(v.price || 0),
            price_currency: v.price_currency || 'USD',
            cost_price: v.cost_price ? Number(v.cost_price) : undefined,
            barcode: v.barcode || '',
            unit_of_measure: v.unit_of_measure || 'Piece',
            warehouseId: warehouseByVariant.get(v.id) || fallbackWarehouseId || undefined,
            current_stock: stockByVariant.get(v.id) ?? 0,
            min_stock_alert: thresholdByVariant.get(v.id) ?? 5,
          }));
        return {
          id: p.id,
          name: p.name,
          category_id: p.category_name || p.category || 'Uncategorized',
          category_name: p.category_name || 'Uncategorized',
          description: p.description || '',
          variants,
        };
      })
      .filter((p: Product) => p.variants.length > 0);

    const syncedAt = new Date().toISOString();
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        CATALOG_CACHE_KEY,
        JSON.stringify({ products: normalized, syncedAt }),
      );
    }

    set({
      products: normalized,
      categories: buildCategories(normalized),
      isSyncingCatalog: false,
      lastCatalogSyncAt: syncedAt,
      edgeState: 'ONLINE_EDGE',
      catalogError: null,
    });
  },

  scanBarcode: (rawCode, allowOutOfStock = false) => {
    const code = rawCode.trim().toLowerCase();
    if (!code) return { status: 'not_found' };

    const { products, addItem } = get();
    for (const product of products) {
      for (const variant of product.variants) {
        const matchBarcode = variant.barcode && variant.barcode.toLowerCase() === code;
        const matchSku = variant.sku && variant.sku.toLowerCase() === code;
        if (matchBarcode || matchSku) {
          const added = addItem(product, variant, allowOutOfStock);
          if (!added) {
            return { status: 'out_of_stock', label: product.name };
          }
          return { status: 'added', label: product.name };
        }
      }
    }
    return { status: 'not_found' };
  },

  addItem: (product, variant, allowOutOfStock = false) => {
    const { cart } = get();
    const existing = cart.find((i) => i.variantId === variant.id);

    if (!allowOutOfStock && variant.current_stock <= 0) {
      return false;
    }

    if (existing) {
      if (!allowOutOfStock && existing.quantity >= variant.current_stock) {
        return false;
      }
      set({
        cart: cart.map((i) =>
          i.variantId === variant.id ? { ...i, quantity: i.quantity + 1 } : i,
        ),
      });
      return true;
    }

    const newItem: CartItem = {
      variantId: variant.id,
      productId: product.id,
      productName: product.name,
      variantName: variant.name,
      sku: variant.sku,
      barcode: variant.barcode,
      price: Number(variant.price),
      quantity: 1,
      maxStock: allowOutOfStock ? 999999 : variant.current_stock,
      warehouseId: variant.warehouseId,
    };

    set({ cart: [...cart, newItem] });
    return true;
  },

  updateQuantity: (variantId, quantity, allowOutOfStock = false) => {
    set((state) => {
      if (quantity <= 0) {
        return { cart: state.cart.filter((i) => i.variantId !== variantId) };
      }
      return {
        cart: state.cart.map((i) =>
          i.variantId === variantId
            ? { ...i, quantity: allowOutOfStock ? quantity : Math.min(quantity, i.maxStock) }
            : i,
        ),
      };
    });
  },

  removeItem: (variantId) => {
    set((state) => ({ cart: state.cart.filter((i) => i.variantId !== variantId) }));
  },

  clearCart: () => {
    set({ cart: [], selectedCustomer: null, discountPercent: 0 });
  },

  setCustomer: (selectedCustomer) => set({ selectedCustomer }),
  setCategory: (selectedCategory) => set({ selectedCategory }),
  setSearch: (searchQuery) => set({ searchQuery }),
  setDiscount: (discountPercent) => set({ discountPercent }),
  setTax: (taxPercent) => set({ taxPercent }),
  setEdgeState: (edgeState) => set({ edgeState }),
  setCheckoutOpen: (isCheckoutOpen) => set({ isCheckoutOpen }),
  setLastCompletedSale: (lastCompletedSale) => set({ lastCompletedSale }),

  subtotal: () => {
    const { cart } = get();
    return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  },

  discountAmount: () => {
    const { discountPercent } = get();
    const sub = get().subtotal();
    return sub * (discountPercent / 100);
  },

  taxAmount: () => {
    const { taxPercent } = get();
    const afterDiscount = get().subtotal() - get().discountAmount();
    return afterDiscount * (taxPercent / 100);
  },

  grandTotal: () => {
    return Math.max(0, get().subtotal() - get().discountAmount() + get().taxAmount());
  },

  totalItems: () => {
    return get().cart.reduce((acc, item) => acc + item.quantity, 0);
  },
}));
