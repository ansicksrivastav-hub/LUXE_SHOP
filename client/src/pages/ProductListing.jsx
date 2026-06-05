import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../store/api.js';
import { useCartStore } from '../store/cartStore.js';
import { useAuthStore } from '../store/authStore.js';
import { Heart, Filter, SlidersHorizontal } from 'lucide-react';

export default function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '');
  const searchQuery = searchParams.get('search') || '';

  const { addToCart } = useCartStore();
  const { wishlist, toggleWishlist } = useAuthStore();

  useEffect(() => {
    // Sync filter dropdowns if URL params change
    setSelectedCategory(searchParams.get('category') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setSort(searchParams.get('sort') || '');
  }, [searchParams]);

  useEffect(() => {
    // Fetch categories
    api.get('/products/categories')
      .then(res => setCategories(res.data.categories))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    setLoading(true);
    // Construct Query String
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (selectedCategory) params.append('category', selectedCategory);
    if (minPrice) params.append('minPrice', minPrice);
    if (maxPrice) params.append('maxPrice', maxPrice);
    if (sort) params.append('sort', sort);

    api.get(`/products?${params.toString()}`)
      .then(res => {
        setProducts(res.data.products || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [searchQuery, selectedCategory, minPrice, maxPrice, sort]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const params = {};
    if (searchQuery) params.search = searchQuery;
    if (selectedCategory) params.category = selectedCategory;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (sort) params.sort = sort;
    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSort('');
    setSearchParams(searchQuery ? { search: searchQuery } : {});
  };

  return (
    <div style={{ padding: '40px 0' }}>
      <h2 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>
        {searchQuery ? `Search Results for "${searchQuery}"` : 'Browse Our Products'}
      </h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '40px' }}>
        Explore our curated collection of AI and smart technology gear.
      </p>

      <div style={{ display: 'flex', gap: '32px', alignItems: 'flex-start' }}>
        
        {/* Sidebar Filter Panel */}
        <form onSubmit={handleFilterSubmit} className="glass-card" style={{ width: '280px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
            <Filter size={18} />
            <h3 style={{ fontSize: '1.2rem' }}>Filters</h3>
          </div>

          {/* Category */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 500 }}>Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="glass-input"
              style={{ background: 'rgba(10,12,22,0.8)' }}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat.slug}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 500 }}>Price Range ($)</label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <input
                type="number"
                placeholder="Min"
                className="glass-input"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <span style={{ color: 'var(--text-muted)' }}>-</span>
              <input
                type="number"
                placeholder="Max"
                className="glass-input"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          {/* Sort */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 500 }}>Sort By</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="glass-input"
              style={{ background: 'rgba(10,12,22,0.8)' }}
            >
              <option value="">Latest Release</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
            <button type="submit" className="btn-primary" style={{ justifyContent: 'center' }}>
              Apply Filters
            </button>
            <button type="button" onClick={handleClearFilters} className="btn-secondary" style={{ justifyContent: 'center' }}>
              Clear All
            </button>
          </div>
        </form>

        {/* Product Grid Area */}
        <div style={{ flex: 1 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <span className="animate-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading products...</span>
            </div>
          ) : products.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '80px 20px' }}>
              <h3>No products found</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Try clearing filters or search terms.</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '24px'
            }}>
              {products.map(product => {
                const isWishlisted = wishlist.some(item => item._id === product._id || item === product._id);
                return (
                  <div key={product._id} className="glass-card glass-card-hover animate-fade-up" style={{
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
          )}
        </div>

      </div>
    </div>
  );
}
