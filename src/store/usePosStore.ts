import { create } from 'zustand';

export interface CartItem {
  variantId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  maxQuantity?: number; // based on current stock
  warehouseId: string;
}

interface PosState {
  cart: CartItem[];
  customerId: string | null;
  warehouseId: string | null; // The active warehouse for the POS session
  
  // Actions
  setWarehouse: (id: string) => void;
  setCustomer: (id: string | null) => void;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  
  // Computed (getters)
  cartTotal: () => number;
  itemCount: () => number;
}

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  customerId: null,
  warehouseId: null,

  setWarehouse: (id) => set({ warehouseId: id }),
  setCustomer: (id) => set({ customerId: id }),

  addItem: (item) => {
    set((state) => {
      const existingItem = state.cart.find((i) => i.variantId === item.variantId);
      if (existingItem) {
        return {
          cart: state.cart.map((i) =>
            i.variantId === item.variantId
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }
      return { cart: [...state.cart, { ...item, quantity: 1 }] };
    });
  },

  updateQuantity: (variantId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(variantId);
      return;
    }
    set((state) => ({
      cart: state.cart.map((i) =>
        i.variantId === variantId ? { ...i, quantity } : i
      ),
    }));
  },

  removeItem: (variantId) => {
    set((state) => ({
      cart: state.cart.filter((i) => i.variantId !== variantId),
    }));
  },

  clearCart: () => set({ cart: [], customerId: null }),

  cartTotal: () => {
    return get().cart.reduce((total, item) => total + item.price * item.quantity, 0);
  },

  itemCount: () => {
    return get().cart.reduce((count, item) => count + item.quantity, 0);
  },
}));
