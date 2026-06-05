import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../store/api.js';
import { useCartStore } from '../store/cartStore.js';
import { useAuthStore } from '../store/authStore.js';
import { Heart, Star, Sparkles, AlertTriangle } from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review Form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const { addToCart } = useCartStore();
  const { wishlist, toggleWishlist, user } = useAuthStore();

  useEffect(() => {
    setLoading(true);
    // Fetch product details
    api.get(`/products/${id}`)
      .then(res => {
        setProduct(res.data.product);
        // Fetch product reviews
        return api.get(`/reviews/${id}`);
      })
      .then(res => {
        setReviews(res.data.reviews || []);
        // Fetch general recommendations as related items
        return api.get('/products?limit=3');
      })
      .then(res => {
        setRelated(res.data.products || []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setReviewError('Review comment cannot be empty.');
      return;
    }

    try {
      const res = await api.post('/reviews', {
        productId: id,
        rating,
        comment
      });
      if (res.data.success) {
        setReviews([res.data.review, ...reviews]);
        setComment('');
        setRating(5);
        setReviewError('');
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <span className="animate-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading product details...</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '100px 20px', marginTop: '40px' }}>
        <h2>Product Not Found</h2>
        <Link to="/products" className="btn-primary" style={{ marginTop: '20px' }}>Back To Catalog</Link>
      </div>
    );
  }

  const isWishlisted = wishlist.some(item => item._id === product._id || item === product._id);
  const isLowStock = product.stock <= product.lowStockThreshold;

  return (
    <div style={{ padding: '40px 0', display: 'flex', flexDirection: 'column', gap: '64px' }}>
      
      {/* Product Detail Panel */}
      <div style={{ display: 'flex', gap: '48px', flexWrap: 'wrap' }}>
        
        {/* Gallery */}
        <div style={{ flex: '1 1 450px' }}>
          <div className="glass-card" style={{ padding: '12px', borderRadius: '20px' }}>
            <img
              src={product.images?.[0]}
              alt={product.name}
              style={{ width: '100%', height: '420px', objectFit: 'cover', borderRadius: '16px' }}
            />
          </div>
        </div>

        {/* Content Info */}
        <div style={{ flex: '1 1 450px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div>
            <span style={{ fontSize: '0.9rem', color: 'var(--color-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>
              {product.category?.name}
            </span>
            <h1 style={{ fontSize: '2.6rem', marginTop: '4px', marginBottom: '12px' }}>{product.name}</h1>
            
            {/* Rating Stars */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ display: 'flex', color: 'var(--color-warning)' }}>
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={18} fill={i < Math.round(product.ratings?.average || 0) ? 'currentColor' : 'none'} />
                ))}
              </div>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{product.ratings?.average}</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>({product.ratings?.count} reviews)</span>
            </div>
          </div>

          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'white' }}>
            ${product.price}
          </div>

          <p style={{ color: 'var(--text-muted)', lineHeight: '1.6', fontSize: '1.05rem' }}>
            {product.description}
          </p>

          {/* AI Tags Banner */}
          {product.aiTags && product.aiTags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                <Sparkles size={14} /> AI Analysis:
              </span>
              {product.aiTags.map((t, idx) => (
                <span key={idx} style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.2)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem' }}>
                  {t}
                </span>
              ))}
            </div>
          )}

          {/* Stock Notification */}
          {isLowStock ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-warning)', fontSize: '0.9rem', fontWeight: 600 }}>
              <AlertTriangle size={18} /> LOW STOCK: Only {product.stock} items left!
            </div>
          ) : (
            <div style={{ color: 'var(--color-success)', fontSize: '0.9rem', fontWeight: 600 }}>
              In Stock (Ready to Ship)
            </div>
          )}

          {/* CTA Buttons */}
          <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
            <button
              onClick={() => addToCart(product._id, 1)}
              className="btn-primary"
              disabled={product.stock === 0}
              style={{ flex: 1, justifyContent: 'center', padding: '14px' }}
            >
              {product.stock === 0 ? 'Out of Stock' : 'Add To Cart'}
            </button>
            
            <button
              onClick={() => toggleWishlist(product._id)}
              className="btn-secondary"
              style={{
                width: '52px',
                height: '52px',
                padding: 0,
                justifyContent: 'center',
                color: isWishlisted ? 'var(--color-danger)' : 'white'
              }}
            >
              <Heart size={20} fill={isWishlisted ? 'var(--color-danger)' : 'none'} />
            </button>
          </div>
        </div>

      </div>

      {/* Review Section */}
      <div style={{ display: 'flex', gap: '48px', flexWrap: 'wrap' }}>
        
        {/* Review Log */}
        <div style={{ flex: '1 1 500px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <h3 style={{ fontSize: '1.4rem' }}>Customer Feedback ({reviews.length})</h3>
          
          {reviews.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>No reviews yet. Be the first to review this product!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {reviews.map(review => (
                <div key={review._id} className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h5 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{review.userName}</h5>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', color: 'var(--color-warning)' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                    {/* Sentiment Analysis Tag */}
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: review.sentiment === 'positive' ? 'rgba(16,185,129,0.1)' : review.sentiment === 'negative' ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.05)',
                      color: review.sentiment === 'positive' ? 'var(--color-success)' : review.sentiment === 'negative' ? 'var(--color-danger)' : 'var(--text-muted)',
                      border: `1px solid ${review.sentiment === 'positive' ? 'rgba(16,185,129,0.2)' : review.sentiment === 'negative' ? 'rgba(239,68,68,0.2)' : 'var(--glass-border)'}`
                    }}>
                      AI Sentiment: {review.sentiment}
                    </span>
                  </div>

                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.4' }}>
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Review Form */}
        {user ? (
          <div style={{ flex: '1 1 350px' }}>
            <form onSubmit={handleReviewSubmit} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Write a Review</h3>

              {reviewError && (
                <div style={{ color: 'var(--color-danger)', fontSize: '0.85rem' }}>{reviewError}</div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Rating</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="glass-input"
                  style={{ background: 'rgba(10,12,22,0.8)' }}
                >
                  <option value="5">5 Stars (Excellent)</option>
                  <option value="4">4 Stars (Good)</option>
                  <option value="3">3 Stars (Average)</option>
                  <option value="2">2 Stars (Poor)</option>
                  <option value="1">1 Star (Terrible)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Comment</label>
                <textarea
                  rows="4"
                  placeholder="Share your thoughts about this product..."
                  className="glass-input"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ justifyContent: 'center' }}>
                Submit Review
              </button>
            </form>
          </div>
        ) : (
          <div style={{ flex: '1 1 350px' }} className="glass-card">
            <p style={{ color: 'var(--text-muted)' }}>
              Please <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>sign in</Link> to leave feedback.
            </p>
          </div>
        )}

      </div>

      {/* Recommendations Carousel */}
      <div>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '24px' }}>Nova Recommends Similar Products</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '24px'
        }}>
          {related.filter(r => r._id !== product._id).map(prod => (
            <div key={prod._id} className="glass-card glass-card-hover" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Link to={`/products/${prod._id}`}>
                <img src={prod.images?.[0]} alt={prod.name} style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '10px' }} />
              </Link>
              <div>
                <Link to={`/products/${prod._id}`}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '4px' }}>{prod.name}</h4>
                </Link>
                <span style={{ fontSize: '0.9rem', color: 'var(--color-secondary)', fontWeight: 600 }}>${prod.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
