import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom'; // ✅ Fixed: Added Link here
import api from '../store/api.js';
import { useAuthStore } from '../store/authStore.js';
import { DollarSign, ShoppingBag, Package, Users, AlertTriangle, RefreshCw, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }

    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data.stats);

      const ordersRes = await api.get('/orders/admin/all');
      setOrders(ordersRes.data.orders || []);

      const usersRes = await api.get('/admin/users');
      setUsers(usersRes.data.users || []);

      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.put(`/orders/${orderId}/status`, {
        status: newStatus,
        description: `Order status updated to ${newStatus} by admin.`
      });
      if (res.data.success) {
        // reload order list
        const ordersRes = await api.get('/orders/admin/all');
        setOrders(ordersRes.data.orders || []);
        
        // update stats too
        const statsRes = await api.get('/admin/stats');
        setStats(statsRes.data.stats);
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleToggleUserRole = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/role`);
      if (res.data.success) {
        const usersRes = await api.get('/admin/users');
        setUsers(usersRes.data.users || []);
      }
    } catch (err) {
      alert('Failed to change user role');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <span className="animate-glow" style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Generating admin metrics...</span>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h2 style={{ fontSize: '2.2rem', marginBottom: '8px' }}>Control Panel</h2>
          <p style={{ color: 'var(--text-muted)' }}>Admin dashboard control feeds, stock monitoring, and order fulfillments.</p>
        </div>
        <button onClick={loadDashboardData} className="btn-secondary" style={{ padding: '10px 16px' }}>
          <RefreshCw size={18} /> Refresh Feed
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
      }}>
        {/* KPI 1 */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--color-success)', padding: '14px', borderRadius: '12px' }}>
            <DollarSign size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Revenue</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>${stats?.totalSales}</h3>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(6,182,212,0.1)', color: 'var(--color-secondary)', padding: '14px', borderRadius: '12px' }}>
            <ShoppingBag size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Orders</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{stats?.totalOrders}</h3>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(139,92,246,0.1)', color: 'var(--color-primary)', padding: '14px', borderRadius: '12px' }}>
            <Package size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Items</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{stats?.totalProducts}</h3>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', padding: '14px', borderRadius: '12px' }}>
            <Users size={28} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Clients</span>
            <h3 style={{ fontSize: '1.6rem', marginTop: '4px' }}>{stats?.totalUsers}</h3>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '16px', marginBottom: '32px' }}>
        <button onClick={() => setActiveTab('overview')} style={{ cursor: 'pointer', fontSize: '1rem', fontWeight: 600, padding: '4px 12px', color: activeTab === 'overview' ? 'var(--color-primary)' : 'var(--text-muted)' }}>
          Overview
        </button>
        <button onClick={() => setActiveTab('orders')} style={{ cursor: 'pointer', fontSize: '1rem', fontWeight: 600, padding: '4px 12px', color: activeTab === 'orders' ? 'var(--color-primary)' : 'var(--text-muted)' }}>
          Orders Fulfillment ({orders.length})
        </button>
        <button onClick={() => setActiveTab('users')} style={{ cursor: 'pointer', fontSize: '1rem', fontWeight: 600, padding: '4px 12px', color: activeTab === 'users' ? 'var(--color-primary)' : 'var(--text-muted)' }}>
          Client Accounts ({users.length})
        </button>
      </div>

      {/* OVERVIEW PANEL */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '32px' }}>
          
          {/* Low Stock Alerts */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={20} color="var(--color-warning)" /> Low Stock Monitor
            </h3>
            {stats?.lowStockProducts.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>All product inventory levels are healthy.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {stats?.lowStockProducts.map(p => (
                  <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}>
                    <div>
                      <h5 style={{ fontSize: '0.95rem', margin: 0 }}>{p.name}</h5>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Remaining: <strong>{p.stock}</strong> items (Threshold: {p.lowStockThreshold})</span>
                    </div>
                    <span style={{ color: 'var(--color-warning)', fontSize: '0.85rem', fontWeight: 600 }}>Reorder Needed</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Orders log */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={20} color="var(--color-secondary)" /> Recent Orders
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {stats?.recentOrders.map(o => (
                <div key={o._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}>
                  <div>
                    <h5 style={{ fontSize: '0.9rem', margin: 0 }}>ID: #{o._id.substring(18)}</h5>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total: <strong>${o.totals.grandTotal}</strong> | Status: {o.status}</span>
                  </div>
                  <Link to={`/orders/track/${o._id}`} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>View</Link>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ORDERS FULFILLMENT PANEL */}
      {activeTab === 'orders' && (
        <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ padding: '16px 20px' }}>Order ID</th>
                <th style={{ padding: '16px 20px' }}>Client</th>
                <th style={{ padding: '16px 20px' }}>Date</th>
                <th style={{ padding: '16px 20px' }}>Total Price</th>
                <th style={{ padding: '16px 20px' }}>Fulfillment Status</th>
                <th style={{ padding: '16px 20px' }}>Fulfill Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o._id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '16px 20px', fontFamily: 'monospace' }}>#{o._id}</td>
                  <td style={{ padding: '16px 20px' }}>
                    <div>{o.user?.name}</div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{o.user?.email}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '16px 20px', fontWeight: 600 }}>${o.totals.grandTotal}</td>
                  <td style={{ padding: '16px 20px', textTransform: 'capitalize' }}>{o.status}</td>
                  <td style={{ padding: '16px 20px' }}>
                    {o.status !== 'delivered' && o.status !== 'cancelled' ? (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        {o.status === 'processing' && (
                          <button onClick={() => handleUpdateOrderStatus(o._id, 'shipped')} className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>Ship Out</button>
                        )}
                        {o.status === 'shipped' && (
                          <button onClick={() => handleUpdateOrderStatus(o._id, 'delivered')} className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'var(--color-success)' }}>Mark Delivered</button>
                        )}
                        <button onClick={() => handleUpdateOrderStatus(o._id, 'cancelled')} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', color: 'var(--color-danger)' }}>Abort</button>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No further actions</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CLIENT ACCOUNTS PANEL */}
      {activeTab === 'users' && (
        <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ padding: '16px 20px' }}>Client ID</th>
                <th style={{ padding: '16px 20px' }}>Name</th>
                <th style={{ padding: '16px 20px' }}>Email Address</th>
                <th style={{ padding: '16px 20px' }}>Authorization Role</th>
                <th style={{ padding: '16px 20px' }}>Permission Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                  <td style={{ padding: '16px 20px', fontFamily: 'monospace' }}>#{u._id}</td>
                  <td style={{ padding: '16px 20px' }}>{u.name}</td>
                  <td style={{ padding: '16px 20px' }}>{u.email}</td>
                  <td style={{ padding: '16px 20px', textTransform: 'uppercase', fontWeight: 600 }}>{u.role}</td>
                  <td style={{ padding: '16px 20px' }}>
                    {u._id !== user.id ? (
                      <button onClick={() => handleToggleUserRole(u._id)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                        Toggle {u.role === 'admin' ? 'User' : 'Admin'}
                      </button>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Superadmin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}