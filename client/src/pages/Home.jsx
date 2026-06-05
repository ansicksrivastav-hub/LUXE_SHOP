import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../store/api.js';
import { ArrowRight, Sparkles, ShieldCheck, Zap, Heart } from 'lucide-react';
import { useAuthStore } from '../store/authStore.js';
import { useCartStore } from '../store/cartStore.js';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const { wishlist, toggleWishlist, user } = useAuthStore();
  const { addToCart } = useCartStore();

  useEffect(() => {
    // Fetch categories
    api.get('/products/categories')
      .then(res => setCategories(res.data.categories))
      .catch(err => console.error('Fetch categories error:', err));

    // Fetch recommendations/featured
    const endpoint = user ? '/ai/recommendations' : '/products?limit=4';
    api.get(endpoint)
      .then(res => {
        const prod = res.data.products || res.data.products;
        setRecommendations(prod || []);
      })
      .catch(err => console.error('Fetch recommendations error:', err));
  }, [user]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '80px', paddingBottom: '80px' }}>
      
      {/* Hero Section */}
      <section className="glass-card animate-fade-up" style={{
        marginTop: '40px',
        padding: '80px 40px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Abstract blur background elements */}
        <div style={{
          position: 'absolute',
          top: '-20%',
          left: '20%',
          width: '300px',
          height: '300px',
          background: 'var(--color-primary-glow)',
          filter: 'blur(100px)',
          borderRadius: '50%',
          zIndex: -1
        }} />

        <h1 style={{
          fontSize: '3.6rem',
          lineHeight: '1.1',
          maxWidth: '800px',
          marginBottom: '24px',
          fontWeight: 800
        }}>
          Experience the Future of{' '}
          <span className="gradient-text-accent">Intelligent Shopping</span>
        </h1>

        <p style={{
          color: 'var(--text-muted)',
          fontSize: '1.2rem',
          maxWidth: '600px',
          lineHeight: '1.6',
          marginBottom: '40px'
        }}>
          Discover handpicked items, chat with our real-time smart assistant, and enjoy automated payments and trackings.
        </p>

        <div style={{ display: 'flex', gap: '16px' }}>
          <Link to="/products" className="btn-primary" style={{ fontSize: '1.05rem', padding: '14px 32px' }}>
            Explore Catalog <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Premium Features Grid */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '0 20px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.2rem', marginBottom: '48px' }}>
          Why Shop at <span className="gradient-text-accent">LUXE SHOP</span>
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '32px'
        }}>
          <div className="glass-card glass-card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ color: 'var(--color-primary)' }}><Sparkles size={36} /></div>
            <h3>AI Shopping Agent</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Chat with Nova to receive styling advice, product dimensions, or instant shipping information.
            </p>
          </div>
          <div className="glass-card glass-card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ color: 'var(--color-secondary)' }}><Zap size={36} /></div>
            <h3>Automated Inventory</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Real-time stock feeds ensure you never purchase items out of stock, with proactive replenishment alerts.
            </p>
          </div>
          <div className="glass-card glass-card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ color: 'var(--color-success)' }}><ShieldCheck size={36} /></div>
            <h3>Secured Checkouts</h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>
              Complete purchases securely using Stripe payment gateways with standard encryption standards.
            </p>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '0 20px' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '32px' }}>Browse Categories</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '24px'
        }}>
          {categories.map(cat => (
            <Link key={cat._id} to={`/products?category=${cat.slug}`} className="glass-card glass-card-hover" style={{
              padding: 0,
              overflow: 'hidden',
              display: 'block'
            }}>
              <img
                src={cat.image || 'https://via.placeholder.com/300x200'}
                alt={cat.name}
                style={{ width: '100%', height: '180px', objectFit: 'cover' }}
              />
              <div style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{cat.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{cat.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Personalized Recommendations Section */}
      {recommendations.length > 0 && (
        <section style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '0 20px' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>
            {user ? 'Recommended For You' : 'Trending Now'}
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '0.95rem' }}>
            {user ? 'Tailored to your shopping profile by Nova\'s recommendation engine.' : 'Our top products of the week.'}
          </p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '24px'
          }}>
            {recommendations.map(product => {
              const isWishlisted = wishlist.some(item => item._id === product._id || item === product._id);
              return (
                <div key={product._id} className="glass-card glass-card-hover" style={{
                  padding: 0,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative'
                }}>
                  <button
                    onClick={() => toggleWishlist(product._id)}
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'rgba(10, 12, 22, 0.6)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      zIndex: 2,
                      color: isWishlisted ? 'var(--color-danger)' : 'white'
                    }}
                  >
                    <Heart size={18} fill={isWishlisted ? 'var(--color-danger)' : 'none'} />
                  </button>

                  <Link to={`/products/${product._id}`} style={{ display: 'block' }}>
                    <img
                      src={product.images?.[0]}
                      alt={product.name}
                      style={{ width: '100%', height: '220px', objectFit: 'cover' }}
                    />
                  </Link>

                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <Link to={`/products/${product._id}`}>
                        <h4 style={{ fontSize: '1.1rem' }}>{product.name}</h4>
                      </Link>
                      <span style={{ color: 'var(--color-secondary)', fontWeight: 700 }}>
                        ${product.price}
                      </span>
                    </div>

                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px', flex: 1 }}>
                      {product.description.substring(0, 80)}...
                    </p>

                    <button
                      onClick={() => addToCart(product._id, 1)}
                      className="btn-primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                    >
                      Add To Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
}
