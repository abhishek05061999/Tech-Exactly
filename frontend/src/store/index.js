import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  setUser: (user) => set({ user }),
  setToken: (token) => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
    set({ token });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null });
  }
}));

export const useInventoryStore = create((set) => ({
  products: [],
  orders: [],
  stockMovements: [],
  setProducts: (products) => set({ products }),
  setOrders: (orders) => set({ orders }),
  setStockMovements: (movements) => set({ stockMovements: movements })
}));
