import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore.js';
import { useAuthStore } from '../store/authStore.js';
import api from '../store/api.js';
import { CreditCard, MapPin, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function Checkout() {
  const { cart, getTotals, clearCart } = useCartStore();
  const { user, addresses, addAddress } = useAuthStore();
  const navigate = useNavigate();

  // Address form
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('');
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [showAddressForm, setShowAddressForm] = useState(false);

  // Payment form
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cart.length === 0) {
      navigate('/cart');
    }
  }, [cart]);

  const handleAddAddressSubmit = async (e) => {
    e.preventDefault();
    const success = await addAddress({ street, city, state, zipCode, country });
    if (success) {
      setStreet('');
      setCity('');
      setState('');
      setZipCode('');
      setCountry('');
      setShowAddressForm(false);
      setSelectedAddressIndex(addresses.length); // select the newly added address
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    
    // Validate address
    const activeAddress = addresses[selectedAddressIndex];
    if (!activeAddress) {
      setError('Please select or add a shipping address.');
      return;
    }

    setPaymentLoading(true);
    setError('');

    const totals = getTotals();

    try {
      // 1. Get Payment Intent
      const intentRes = await api.post('/payments/create-payment-intent', { amount: totals.grandTotal });
      const { clientSecret } = intentRes.data;

      // 2. Submit order to backend
      const orderRes = await api.post('/orders', {
        items: cart.map(item => ({
          product: item.product._id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          image: item.product.images?.[0]
        })),
        shippingAddress: {
          street: activeAddress.street,
          city: activeAddress.city,
          state: activeAddress.state,
          zipCode: activeAddress.zipCode,
          country: activeAddress.country
        },
        paymentDetails: {
          paymentMethod: 'Stripe',
          paymentId: clientSecret,
          status: 'paid' // Automatically tag as paid for test flow
        },
        totals
      });

      if (orderRes.data.success) {
        await clearCart();
        navigate(`/orders/track/${orderRes.data.order._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Transaction failed. Please try again.');
    } finally {
      setPaymentLoading(false);
    }
  };

  if (!user) return null;

  const totals = getTotals();

  return (
    <div style={{ padding: '40px 0' }}>
      <Link to="/cart" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', marginBottom: '24px' }}>
        <ArrowLeft size={16} /> Back to Cart
      </Link>

      <h2 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Secure Checkout</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>Fill in shipping credentials and complete payment.</p>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid var(--color-danger)',
          color: 'var(--color-danger)',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '24px',
          fontSize: '0.9rem'
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        
        {/* Left Forms */}
        <div style={{ flex: '1 1 550px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Shipping Address Selection */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={20} color="var(--color-primary)" /> Shipping Address
            </h3>

            {addresses.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                {addresses.map((addr, idx) => (
                  <label key={addr._id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: `1px solid ${selectedAddressIndex === idx ? 'var(--color-primary)' : 'var(--glass-border)'}`,
                    background: selectedAddressIndex === idx ? 'rgba(139,92,246,0.05)' : 'rgba(255,255,255,0.01)',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="radio"
                      name="shippingAddress"
                      checked={selectedAddressIndex === idx}
                      onChange={() => setSelectedAddressIndex(idx)}
                    />
                    <div style={{ fontSize: '0.9rem' }}>
                      <strong>{addr.street}</strong>, {addr.city}, {addr.state} {addr.zipCode}, {addr.country}
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>No address saved. Add one below.</p>
            )}

            {!showAddressForm ? (
              <button type="button" onClick={() => setShowAddressForm(true)} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Add New Address
              </button>
            ) : (
              <form onSubmit={handleAddAddressSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderTop: '1px solid var(--glass-border)', paddingTop: '20px', marginTop: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                  <input type="text" placeholder="Street Address" required className="glass-input" value={street} onChange={e => setStreet(e.target.value)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <input type="text" placeholder="City" required className="glass-input" value={city} onChange={e => setCity(e.target.value)} />
                  <input type="text" placeholder="State" required className="glass-input" value={state} onChange={e => setState(e.target.value)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <input type="text" placeholder="Zip Code" required className="glass-input" value={zipCode} onChange={e => setZipCode(e.target.value)} />
                  <input type="text" placeholder="Country" required className="glass-input" value={country} onChange={e => setCountry(e.target.value)} />
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button type="submit" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>Save Address</button>
                  <button type="button" onClick={() => setShowAddressForm(false)} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>Cancel</button>
                </div>
              </form>
            )}
          </div>

          {/* Secure Payment details */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={20} color="var(--color-secondary)" /> Card Information
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Card Number</label>
                <input
                  type="text"
                  placeholder="4242 4242 4242 4242 (Stripe Test Card)"
                  required
                  className="glass-input"
                  value={cardNumber}
                  onChange={e => setCardNumber(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Expiry Date</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    required
                    className="glass-input"
                    value={expiry}
                    onChange={e => setExpiry(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>CVC</label>
                  <input
                    type="text"
                    placeholder="123"
                    required
                    className="glass-input"
                    value={cvc}
                    onChange={e => setCvc(e.target.value)}
                  />
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <ShieldCheck size={16} color="var(--color-success)" /> SSL encrypted transaction checkout
              </div>
            </div>
          </div>
        </div>

        {/* Right Checkout Summary */}
        <div className="glass-card" style={{ width: '100%', maxWidth: '380px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.25rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>Checkout Basket</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '180px', overflowY: 'auto' }}>
            {cart.map(item => (
              <div key={item.product._id} style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '0.9rem' }}>
                <img src={item.product.images?.[0]} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} alt="" />
                <div style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {item.product.name} <span style={{ color: 'var(--text-muted)' }}>x{item.quantity}</span>
                </div>
                <div style={{ fontWeight: 600 }}>${item.product.price * item.quantity}</div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal</span>
              <span>${totals.subtotal}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Shipping Fee</span>
              <span>{totals.shippingFee === 0 ? 'FREE' : `$${totals.shippingFee}`}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Tax</span>
              <span>${totals.tax}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 700, color: 'white', marginTop: '6px' }}>
              <span>Grand Total</span>
              <span className="gradient-text-accent">${totals.grandTotal}</span>
            </div>
          </div>

          <button
            onClick={handlePlaceOrder}
            className="btn-primary"
            disabled={paymentLoading}
            style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: '8px' }}
          >
            {paymentLoading ? 'Processing Secure Payment...' : `Pay & Place Order $${totals.grandTotal}`}
          </button>
        </div>

      </div>
    </div>
  );
}
