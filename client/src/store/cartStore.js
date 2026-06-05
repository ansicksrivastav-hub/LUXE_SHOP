import { create } from 'zustand';
import api from './api.js';

export const useCartStore = create((set, get) => ({
  cart: [],
  loading: false,

  getCart: async () => {
    // If not authenticated, return empty
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    set({ loading: true });
    try {
      const res = await api.get('/cart');
      set({ cart: res.data.cart, loading: false });
    } catch (err) {
      console.error('Fetch cart error:', err);
      set({ loading: false });
    }
  },

  addToCart: async (productId, quantity = 1) => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      alert('Please log in to add items to your cart.');
      return false;
    }

    set({ loading: true });
    try {
      const res = await api.post('/cart/add', { productId, quantity });
      set({ cart: res.data.cart, loading: false });
      return true;
    } catch (err) {
      console.error('Add to cart error:', err);
      set({ loading: false });
      return false;
    }
  },

  updateQuantity: async (productId, quantity) => {
    set({ loading: true });
    try {
      const res = await api.put('/cart/update', { productId, quantity });
      set({ cart: res.data.cart, loading: false });
    } catch (err) {
      console.error('Update quantity error:', err);
      set({ loading: false });
    }
  },

  removeFromCart: async (productId) => {
    set({ loading: true });
    try {
      const res = await api.delete(`/cart/${productId}`);
      set({ cart: res.data.cart, loading: false });
    } catch (err) {
      console.error('Remove from cart error:', err);
      set({ loading: false });
    }
  },

  clearCart: async () => {
    set({ loading: true });
    try {
      await api.delete('/cart');
      set({ cart: [], loading: false });
    } catch (err) {
      console.error('Clear cart error:', err);
      set({ loading: false });
    }
  },

  getTotals: () => {
    const cart = get().cart;
    const subtotal = cart.reduce((acc, item) => {
      const price = item.product?.price || 0;
      return acc + price * item.quantity;
    }, 0);
    
    const tax = subtotal * 0.08; // 8% sales tax
    const shippingFee = subtotal > 50 || subtotal === 0 ? 0 : 9.99;
    const discount = 0; // standard mock
    const grandTotal = subtotal + tax + shippingFee - discount;

    return {
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      shippingFee,
      discount,
      grandTotal: Math.round(grandTotal * 100) / 100
    };
  }
}));
