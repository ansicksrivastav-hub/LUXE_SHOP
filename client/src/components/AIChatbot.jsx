import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Cpu, ShoppingCart } from 'lucide-react';
import { useChatStore } from '../store/chatStore.js';
import { useCartStore } from '../store/cartStore.js';
import { useAuthStore } from '../store/authStore.js';

export default function AIChatbot() {
  const { messages, sessionId, loading, isOpen, toggleChat, sendMessage, getHistory } = useChatStore();
  const { addToCart } = useCartStore();
  const { user } = useAuthStore();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && user) {
      getHistory();
    }
  }, [isOpen, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input);
    setInput('');
  };

  if (!user) return null; // Chatbot only for logged in users

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000 }}>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={toggleChat}
          className="btn-primary animate-glow"
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            justifyContent: 'center',
            boxShadow: '0 8px 30px rgba(139, 92, 246, 0.4)'
          }}
        >
          <MessageSquare size={28} />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="glass-card" style={{
          width: '380px',
          height: '520px',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          overflow: 'hidden',
          borderRadius: '20px',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #7c3aed 100%)',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: 'white'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Cpu size={20} />
              <div>
                <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>Nova AI Assistant</h4>
                <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>Online</span>
              </div>
            </div>
            <button onClick={toggleChat} style={{ color: 'white', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            {messages.map((msg, index) => (
              <div key={index} style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%'
              }}>
                <div style={{
                  background: msg.role === 'user' ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.05)',
                  border: msg.role === 'user' ? 'none' : '1px solid var(--glass-border)',
                  borderRadius: msg.role === 'user' ? '16px 16px 0 16px' : '16px 16px 16px 0',
                  padding: '12px 16px',
                  fontSize: '0.9rem',
                  lineHeight: '1.4',
                  whiteSpace: 'pre-line'
                }}>
                  {msg.content}
                </div>

                {/* Render recommended products if present */}
                {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                  <div style={{
                    marginTop: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    {msg.recommendedProducts.map((product) => (
                      <div key={product._id} className="glass-card" style={{
                        padding: '10px',
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'center',
                        borderRadius: '10px',
                        background: 'rgba(255, 255, 255, 0.02)'
                      }}>
                        <img
                          src={product.images?.[0] || 'https://via.placeholder.com/60'}
                          alt={product.name}
                          style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '6px' }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h5 style={{ margin: 0, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {product.name}
                          </h5>
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-secondary)', fontWeight: 600 }}>
                            ${product.price}
                          </span>
                        </div>
                        <button
                          onClick={() => addToCart(product._id, 1)}
                          className="btn-primary"
                          style={{ padding: '6px 10px', borderRadius: '6px' }}
                        >
                          <ShoppingCart size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf: 'flex-start', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '16px 16px 16px 0', padding: '12px 16px' }}>
                <span className="animate-glow" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Nova is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form */}
          <form onSubmit={handleSend} style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--glass-border)',
            display: 'flex',
            gap: '8px'
          }}>
            <input
              type="text"
              placeholder="Ask Nova something..."
              className="glass-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              style={{ padding: '10px 14px', borderRadius: '10px' }}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !input.trim()}
              style={{ padding: '10px', borderRadius: '10px' }}
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
