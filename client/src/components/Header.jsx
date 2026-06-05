import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, User, LogOut, LayoutDashboard, MessageSquare } from 'lucide-react';
import { useAuthStore } from '../store/authStore.js';
import { useCartStore } from '../store/cartStore.js';
import { useChatStore } from '../store/chatStore.js';

export default function Header() {
  const { user, logout } = useAuthStore();
  const { cart } = useCartStore();
  const { toggleChat } = useChatStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search)}`);
    }
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="glass-card" style={{
      borderRadius: '0 0 16px 16px',
      borderTop: 'none',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '16px 40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            fontSize: '1.6rem',
            fontWeight: 800,
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.03em'
          }} className="gradient-text-accent">
            LUXE SHOP
          </span>
        </Link>

        <nav style={{ display: 'flex', gap: '24px', fontSize: '0.95rem', fontWeight: 500 }}>
          <Link to="/products" style={{ color: 'var(--text-muted)', transition: 'color var(--transition-fast)' }}
                onMouseEnter={(e) => e.target.style.color = 'var(--text-main)'}
                onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>
            Shop Catalog
          </Link>
        </nav>
      </div>

      <form onSubmit={handleSearchSubmit} style={{ flex: 1, maxWidth: '400px', margin: '0 24px' }}>
        <input
          type="text"
          placeholder="Search semantic products (e.g. laptop)..."
          className="glass-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Chat toggle */}
        <button onClick={toggleChat} style={{ cursor: 'pointer', position: 'relative', padding: '6px' }} title="AI Assistant">
          <MessageSquare size={22} color="var(--text-muted)" />
        </button>

        {/* Wishlist */}
        <Link to="/dashboard?tab=wishlist" style={{ position: 'relative', padding: '6px' }} title="Wishlist">
          <Heart size={22} color="var(--text-muted)" />
        </Link>

        {/* Cart */}
        <Link to="/cart" style={{ position: 'relative', padding: '6px' }} title="Shopping Cart">
          <ShoppingCart size={22} color="var(--text-muted)" />
          {cartCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-2px',
              right: '-2px',
              background: 'var(--color-primary)',
              color: 'white',
              borderRadius: '50%',
              width: '18px',
              height: '18px',
              fontSize: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>
              {cartCount}
            </span>
          )}
        </Link>

        {/* Auth profile / links */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {user.role === 'admin' && (
              <Link to="/admin" title="Admin Dashboard">
                <LayoutDashboard size={22} color="var(--color-secondary)" />
              </Link>
            )}
            
            <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.85rem',
                fontWeight: 'bold',
                color: 'white'
              }}>
                {user.name[0].toUpperCase()}
              </div>
            </Link>

            <button onClick={logout} style={{ cursor: 'pointer', padding: '6px' }} title="Sign Out">
              <LogOut size={22} color="var(--color-danger)" />
            </button>
          </div>
        ) : (
          <Link to="/login" className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.9rem' }}>
            <User size={16} /> Sign In
          </Link>
        )}
      </div>
    </header>
  );
}
