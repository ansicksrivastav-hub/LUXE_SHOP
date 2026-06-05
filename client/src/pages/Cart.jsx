import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/cartStore.js';
import { useAuthStore } from '../store/authStore.js';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight } from 'lucide-react';

export default function Cart() {
  const { cart, loading, getCart, updateQuantity, removeFromCart, getTotals } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      getCart();
    }
  }, [user]);

  if (!user) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '80px 20px', marginTop: '40px' }}>
        <h2>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '8px', marginBottom: '24px' }}>Please log in to view your shopping cart.</p>
        <Link to="/login" className="btn-primary">Sign In</Link>
      </div>
    );
  }

  if (loading && cart.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <span className="animate-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading cart...</span>
      </div>
    );
  }

  const totals = getTotals();

  return (
    <div style={{ padding: '40px 0' }}>
      <h2 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Shopping Cart</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>Manage items added to your basket before checkout.</p>

      {cart.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <ShoppingBag size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3>Your cart is empty</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px', marginBottom: '24px' }}>Find amazing deals in our shop catalog.</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          
          {/* Cart Table list */}
          <div style={{ flex: '1 1 650px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {cart.map(item => {
              if (!item.product) return null;
              return (
                <div key={item.product._id} className="glass-card" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px',
                  flexWrap: 'wrap',
                  padding: '16px 24px',
                  background: 'rgba(255,255,255,0.02)'
                }}>
                  <img
                    src={item.product.images?.[0]}
                    alt={item.product.name}
                    style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '10px' }}
                  />

                  <div style={{ flex: 1, minWidth: '150px' }}>
                    <Link to={`/products/${item.product._id}`}>
                      <h4 style={{ fontSize: '1.05rem', marginBottom: '4px' }}>{item.product.name}</h4>
                    </Link>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Category: {item.product.category?.name || 'General'}
                    </span>
                  </div>

                  <div style={{ fontSize: '1.1rem', fontWeight: 600, minWidth: '80px' }}>
                    ${item.product.price}
                  </div>

                  {/* Quantity Stepper */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '4px 8px' }}>
                    <button
                      onClick={() => updateQuantity(item.product._id, Math.max(1, item.quantity - 1))}
                      style={{ cursor: 'pointer', padding: '4px' }}
                    >
                      <Minus size={16} />
                    </button>
                    <span style={{ fontWeight: 600, fontSize: '0.95rem', minWidth: '20px', textAlign: 'center' }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                      style={{ cursor: 'pointer', padding: '4px' }}
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.product._id)}
                    style={{ cursor: 'pointer', padding: '8px', color: 'var(--color-danger)' }}
                    title="Remove from Cart"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Checkout Totals Summary */}
          <div className="glass-card" style={{ width: '100%', maxWidth: '350px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.25rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
              Order Summary
            </h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              <span>Subtotal</span>
              <span style={{ color: 'var(--text-main)' }}>${totals.subtotal}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              <span>Shipping Fee</span>
              <span style={{ color: 'var(--text-main)' }}>
                {totals.shippingFee === 0 ? 'FREE' : `$${totals.shippingFee}`}
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
              <span>Sales Tax (8%)</span>
              <span style={{ color: 'var(--text-main)' }}>${totals.tax}</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 700,
              fontSize: '1.2rem',
              borderTop: '1px solid var(--glass-border)',
              paddingTop: '16px',
              marginTop: '8px'
            }}>
              <span>Total Price</span>
              <span className="gradient-text-accent">${totals.grandTotal}</span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: '12px', padding: '14px' }}
            >
              Proceed to Checkout <ArrowRight size={18} />
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
