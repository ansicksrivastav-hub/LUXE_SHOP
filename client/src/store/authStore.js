import { create } from 'zustand';
import api from './api.js';

export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: localStorage.getItem('accessToken') || null,
  loading: false,
  error: null,
  wishlist: [],
  addresses: [],

  clearError: () => set({ error: null }),

  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/register', { name, email, password });
      const { accessToken, user } = res.data;
      localStorage.setItem('accessToken', accessToken);
      set({ accessToken, user, addresses: user.addresses || [], loading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Registration failed', loading: false });
      return false;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/auth/login', { email, password });
      const { accessToken, user } = res.data;
      localStorage.setItem('accessToken', accessToken);
      set({ accessToken, user, addresses: user.addresses || [], loading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Login failed', loading: false });
      return false;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    }
    localStorage.removeItem('accessToken');
    set({ user: null, accessToken: null, wishlist: [], addresses: [], loading: false });
  },

  getMe: async () => {
    if (!get().accessToken) return;
    set({ loading: true });
    try {
      const res = await api.get('/auth/me');
      const { user } = res.data;
      set({ user, addresses: user.addresses || [], loading: false });
    } catch (err) {
      localStorage.removeItem('accessToken');
      set({ user: null, accessToken: null, loading: false });
    }
  },

  updateProfile: async (name, email) => {
    set({ loading: true, error: null });
    try {
      const res = await api.put('/users/profile', { name, email });
      set({ user: { ...get().user, ...res.data.user }, loading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Profile update failed', loading: false });
      return false;
    }
  },

  getWishlist: async () => {
    try {
      const res = await api.get('/users/wishlist');
      set({ wishlist: res.data.wishlist });
    } catch (err) {
      console.error('Wishlist error:', err);
    }
  },

  toggleWishlist: async (productId) => {
    try {
      const res = await api.post('/users/wishlist', { productId });
      set({ wishlist: res.data.wishlist });
    } catch (err) {
      console.error('Toggle wishlist error:', err);
    }
  },

  addAddress: async (address) => {
    try {
      const res = await api.post('/users/addresses', address);
      set({ addresses: res.data.addresses });
      return true;
    } catch (err) {
      console.error('Add address error:', err);
      return false;
    }
  },

  removeAddress: async (addressId) => {
    try {
      const res = await api.delete(`/users/addresses/${addressId}`);
      set({ addresses: res.data.addresses });
    } catch (err) {
      console.error('Remove address error:', err);
    }
  }
}));
