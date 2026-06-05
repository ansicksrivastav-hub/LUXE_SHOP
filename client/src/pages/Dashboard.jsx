import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import { useCartStore } from '../store/cartStore.js';
import api from '../store/api.js';
import { User, MapPin, ListOrdered, Heart, CheckCircle2, ChevronRight, ShoppingCart, Trash2 } from 'lucide-react';

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';
  const navigate = useNavigate();

  const { user, addresses, removeAddress, wishlist, getWishlist, toggleWishlist, updateProfile } = useAuthStore();
  const { addToCart } = useCartStore();

  const [orders, setOrders] = useState([]);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileMsg, setProfileMsg] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (activeTab === 'orders') {
      api.get('/orders/myorders')
        .then(res => setOrders(res.data.orders || []))
        .catch(err => console.error(err));
    } else if (activeTab === 'wishlist') {
      getWishlist();
    }
  }, [activeTab, user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const success = await updateProfile(profileName, profileEmail);
    if (success) {
      setProfileMsg('Profile updated successfully!');
      setTimeout(() => setProfileMsg(''), 3000);
    }
  };

  if (!user) return null;

  const tabs = [
    { key: 'profile', label: 'My Profile', icon: User },
    { key: 'orders', label: 'Order History', icon: ListOrdered },
    { key: 'wishlist', label: 'Wishlist', icon: Heart },
    { key: 'addresses', label: 'Address Book', icon: MapPin }
  ];

  return (
    <div style={{ padding: '40px 0' }}>
      <h2 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>User Dashboard</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>Manage settings, orders, wishlist and address logs.</p>

      <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        
        {/* Navigation Sidebar */}
        <div className="glass-card" style={{ width: '100%', maxWidth: '260px', padding: '16px', flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setSearchParams({ tab: tab.key })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '0.95rem',
                    fontWeight: isActive ? 600 : 500,
                    background: isActive ? 'var(--color-primary)' : 'transparent',
                    color: isActive ? 'white' : 'var(--text-muted)',
                    transition: 'background var(--transition-fast), color var(--transition-fast)'
                  }}
                >
                  <Icon size={18} /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Details Panels */}
        <div style={{ flex: 1, minWidth: '320px' }}>
          
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Edit Profile Information</h3>
              {profileMsg && (
                <div style={{ padding: '12px 16px', background: 'rgba(16,185,129,0.1)', border: '1px solid var(--color-success)', color: 'var(--color-success)', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
                  {profileMsg}
                </div>
              )}
              <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '400px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Name</label>
                  <input type="text" className="glass-input" value={profileName} onChange={e => setProfileName(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Email Address</label>
                  <input type="email" className="glass-input" value={profileEmail} onChange={e => setProfileEmail(e.target.value)} required />
                </div>
                <button type="submit" className="btn-primary" style={{ width: 'fit-content' }}>Save Profile</button>
              </form>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Order History ({orders.length})</h3>
              
              {orders.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>No orders placed yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {orders.map(order => (
                    <div key={order._id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      padding: '16px 20px',
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '12px',
                      gap: '16px'
                    }}>
                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Order ID: #{order._id}</div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '6px', fontSize: '0.9rem' }}>
                          <CheckCircle2 size={16} color="var(--color-success)" />
                          <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{order.status}</span>
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Date</div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 500, marginTop: '4px' }}>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Amount</div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 700, marginTop: '4px', color: 'var(--color-secondary)' }}>
                          ${order.totals.grandTotal}
                        </div>
                      </div>

                      <Link to={`/orders/track/${order._id}`} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                        Track Package <ChevronRight size={16} />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* WISHLIST TAB */}
          {activeTab === 'wishlist' && (
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.25rem' }}>My Wishlist ({wishlist.length})</h3>

              {wishlist.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Your wishlist is empty.</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
                  {wishlist.map(product => (
                    <div key={product._id} className="glass-card" style={{
                      padding: 0,
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      background: 'rgba(255,255,255,0.01)',
                      position: 'relative'
                    }}>
                      <button
                        onClick={() => toggleWishlist(product._id)}
                        style={{ position: 'absolute', top: '8px', right: '8px', padding: '6px', background: 'rgba(10,12,22,0.6)', border: '1px solid var(--glass-border)', borderRadius: '50%', color: 'var(--color-danger)', cursor: 'pointer' }}
                      >
                        <Trash2 size={16} />
                      </button>

                      <Link to={`/products/${product._id}`}>
                        <img src={product.images?.[0]} style={{ width: '100%', height: '140px', objectFit: 'cover' }} alt="" />
                      </Link>

                      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                        <Link to={`/products/${product._id}`}>
                          <h4 style={{ fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</h4>
                        </Link>
                        <span style={{ color: 'var(--color-secondary)', fontWeight: 700, fontSize: '0.95rem' }}>${product.price}</span>
                        <button onClick={() => addToCart(product._id, 1)} className="btn-primary" style={{ width: '100%', justifyContent: 'center', fontSize: '0.85rem', padding: '8px 12px' }}>
                          Add Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ADDRESSES TAB */}
          {activeTab === 'addresses' && (
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Address Book</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {addresses.map(addr => (
                  <div key={addr._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', border: '1px solid var(--glass-border)', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ fontSize: '0.9rem' }}>
                      <strong>{addr.street}</strong>, {addr.city}, {addr.state} {addr.zipCode}, {addr.country}
                      {addr.isDefault && <span style={{ marginLeft: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--color-success)', fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(16,185,129,0.2)' }}>Default</span>}
                    </div>
                    <button onClick={() => removeAddress(addr._id)} style={{ cursor: 'pointer', padding: '6px', color: 'var(--color-danger)' }} title="Remove Address">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={() => navigate('/checkout')} className="btn-secondary" style={{ width: 'fit-content' }}>Add New Address via Checkout</button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
