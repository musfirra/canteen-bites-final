import { create } from "zustand";
import { MenuItem } from "@/types/menu";

interface PreOrderItem {
  item: MenuItem;
  quantity: number;
}

interface CustomerDetails {
  name: string;
  phone: string;
  pickupTime: string;
  notes: string;
}

interface PreOrderStore {
  items: PreOrderItem[];
  customerDetails: CustomerDetails;
  addItem: (item: MenuItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearItems: () => void;
  setCustomerDetails: (details: Partial<CustomerDetails>) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  reset: () => void;
}

const initialCustomerDetails: CustomerDetails = {
  name: "",
  phone: "",
  pickupTime: "15",
  notes: "",
};

export const usePreOrder = create<PreOrderStore>((set, get) => ({
  items: [],
  customerDetails: initialCustomerDetails,

  addItem: (item) => {
    set((state) => {
      const existingItem = state.items.find((i) => i.item.id === item.id);
      if (existingItem) {
        return {
          items: state.items.map((i) =>
            i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { items: [...state.items, { item, quantity: 1 }] };
    });
  },

  removeItem: (itemId) => {
    set((state) => ({
      items: state.items.filter((i) => i.item.id !== itemId),
    }));
  },

  updateQuantity: (itemId, quantity) => {
    set((state) => {
      if (quantity <= 0) {
        return { items: state.items.filter((i) => i.item.id !== itemId) };
      }
      return {
        items: state.items.map((i) =>
          i.item.id === itemId ? { ...i, quantity } : i
        ),
      };
    });
  },

  clearItems: () => set({ items: [] }),

  setCustomerDetails: (details) => {
    set((state) => ({
      customerDetails: { ...state.customerDetails, ...details },
    }));
  },

  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },

  getTotalPrice: () => {
    return get().items.reduce(
      (total, item) => total + item.item.price * item.quantity,
      0
    );
  },

  reset: () => set({ items: [], customerDetails: initialCustomerDetails }),
}));
