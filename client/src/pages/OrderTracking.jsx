import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../store/api.js';
import { useSocket } from '../hooks/useSocket.js';
import { Package, Truck, CheckCircle2, ShoppingBag, Calendar, AlertCircle } from 'lucide-react';

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set up real-time socket events for order status changes
  const { emit } = useSocket('orderStatusUpdated', (updatedOrder) => {
    if (updatedOrder._id === id) {
      setOrder(updatedOrder);
    }
  });

  useEffect(() => {
    // Join socket room for this order
    emit('joinOrderRoom', id);
  }, [id, emit]);

  useEffect(() => {
    setLoading(true);
    api.get(`/orders/${id}`)
      .then(res => {
        setOrder(res.data.order);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <span className="animate-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Locating tracking details...</span>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '100px 20px', marginTop: '40px' }}>
        <h2>Order Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>We couldn't locate any transaction history with this ID.</p>
        <Link to="/products" className="btn-primary" style={{ marginTop: '20px' }}>Go Shop</Link>
      </div>
    );
  }

  // Get status steps configuration
  const steps = [
    { key: 'processing', label: 'Processing Order', icon: Package },
    { key: 'shipped', label: 'Dispatched & Shipped', icon: Truck },
    { key: 'delivered', label: 'Package Delivered', icon: CheckCircle2 }
  ];

  const getStepIndex = (status) => {
    if (status === 'processing') return 0;
    if (status === 'shipped') return 1;
    if (status === 'delivered') return 2;
    return -1; // cancelled
  };

  const currentStepIdx = getStepIndex(order.status);

  return (
    <div style={{ padding: '40px 0', maxWidth: '850px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Track Order</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
        Live shipment progress tracking. Powered by real-time WebSockets feed.
      </p>

      {/* Timeline Tracking Steps */}
      {order.status === 'cancelled' ? (
        <div className="glass-card" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          background: 'rgba(239, 68, 68, 0.05)',
          borderColor: 'var(--color-danger)',
          color: 'var(--color-danger)',
          marginBottom: '32px'
        }}>
          <AlertCircle size={32} />
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Order Cancelled</h4>
            <p style={{ color: 'rgba(239, 68, 68, 0.8)', fontSize: '0.9rem', marginTop: '4px' }}>
              This order has been aborted. Refunds are processed immediately.
            </p>
          </div>
        </div>
      ) : (
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', padding: '32px 40px', marginBottom: '40px', flexWrap: 'wrap', gap: '24px' }}>
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = idx <= currentStepIdx;
            const isActive = idx === currentStepIdx;
            
            return (
              <div key={step.key} style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                flex: 1,
                position: 'relative',
                minWidth: '120px'
              }}>
                {/* Connecting Line */}
                {idx < steps.length - 1 && (
                  <div style={{
                    position: 'absolute',
                    top: '20px',
                    left: '50%',
                    right: '-50%',
                    height: '2px',
                    background: idx < currentStepIdx ? 'var(--color-primary)' : 'var(--glass-border)',
                    zIndex: 0
                  }} />
                )}

                {/* Circle Icon */}
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isCompleted ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${isCompleted ? 'var(--color-primary)' : 'var(--glass-border)'}`,
                  color: isCompleted ? 'white' : 'var(--text-muted)',
                  zIndex: 1,
                  boxShadow: isActive ? '0 0 15px var(--color-primary-glow)' : 'none',
                  transition: 'background var(--transition-fast), border-color var(--transition-fast)'
                }}>
                  <Icon size={20} />
                </div>

                <span style={{
                  marginTop: '12px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  textAlign: 'center',
                  color: isActive ? 'var(--color-primary)' : isCompleted ? 'var(--text-main)' : 'var(--text-muted)'
                }}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
        
        {/* Order Details Breakdown */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag size={18} color="var(--color-secondary)" /> Items Purchased
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {order.items.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <img src={item.image} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '6px' }} alt="" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h5 style={{ fontSize: '0.9rem', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</h5>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Quantity: {item.quantity}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>${item.price * item.quantity}</div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--glass-border)', marginTop: '20px', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
            <span>Total Paid</span>
            <span className="gradient-text-accent" style={{ fontSize: '1.1rem' }}>${order.totals.grandTotal}</span>
          </div>
        </div>

        {/* Timeline Log Feed */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={18} color="var(--color-primary)" /> Transit Feed
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative', paddingLeft: '20px' }}>
            {/* vertical connection bar */}
            <div style={{ position: 'absolute', top: '8px', bottom: '8px', left: '4px', width: '2px', background: 'var(--glass-border)' }} />

            {order.timeline.map((event, idx) => (
              <div key={idx} style={{ position: 'relative' }}>
                {/* node dot */}
                <div style={{
                  position: 'absolute',
                  left: '-20px',
                  top: '4px',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: idx === order.timeline.length - 1 ? 'var(--color-primary)' : 'var(--text-muted)'
                }} />
                <div>
                  <h5 style={{ fontSize: '0.9rem', margin: 0, textTransform: 'capitalize' }}>{event.status}</h5>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '2px' }}>{event.description}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                    {new Date(event.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
