import { create } from 'zustand';
import { CartItem, Customer, EdgeConnectionState, Product, ProductVariant, SalePayload } from '@/types/pos';

interface PosState {
  cart: CartItem[];
  selectedCustomer: Customer | null;
  selectedCategory: string;
  searchQuery: string;
  discountPercent: number;
  taxPercent: number;
  edgeState: EdgeConnectionState;
  isCheckoutOpen: boolean;
  lastCompletedSale: SalePayload | null;

  // Actions
  addItem: (product: Product, variant: ProductVariant) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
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

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  selectedCustomer: null,
  selectedCategory: 'ALL',
  searchQuery: '',
  discountPercent: 0,
  taxPercent: 0,
  edgeState: 'ONLINE_EDGE',
  isCheckoutOpen: false,
  lastCompletedSale: null,

  addItem: (product, variant) => {
    set((state) => {
      const existing = state.cart.find((i) => i.variantId === variant.id);

      // Prevent exceeding stock if tracking stock
      if (existing) {
        if (existing.quantity >= variant.current_stock) {
          return state; // Stock limit reached
        }
        return {
          cart: state.cart.map((i) =>
            i.variantId === variant.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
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
        maxStock: variant.current_stock,
      };

      return { cart: [...state.cart, newItem] };
    });
  },

  updateQuantity: (variantId, quantity) => {
    set((state) => {
      if (quantity <= 0) {
        return { cart: state.cart.filter((i) => i.variantId !== variantId) };
      }
      return {
        cart: state.cart.map((i) =>
          i.variantId === variantId
            ? { ...i, quantity: Math.min(quantity, i.maxStock) }
            : i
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

  setCustomer: (customer) => set({ selectedCustomer: customer }),
  setCategory: (category) => set({ selectedCategory: category }),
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
    const taxable = get().subtotal() - get().discountAmount();
    return Math.max(0, taxable * (taxPercent / 100));
  },

  grandTotal: () => {
    const sub = get().subtotal();
    const disc = get().discountAmount();
    const tax = get().taxAmount();
    return Math.max(0, sub - disc + tax);
  },

  totalItems: () => {
    const { cart } = get();
    return cart.reduce((acc, item) => acc + item.quantity, 0);
  },
}));
