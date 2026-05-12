import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, TrendingUp, DollarSign, Package, Users } from 'lucide-react';

const AdminAnalytics = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, totalProducts: 0, totalUsers: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    const fetchAnalytics = async () => {
      try {
        const headers = { 'Authorization': `Bearer ${token}` };
        const [ordersRes, productsRes, usersRes] = await Promise.all([
          fetch('http://localhost:5000/api/orders', { headers }),
          fetch('http://localhost:5000/api/products'),
          fetch('http://localhost:5000/api/users', { headers })
        ]);

        const orders = await ordersRes.json();
        const products = await productsRes.json();
        const users = await usersRes.json();

        const revenue = orders.reduce((sum, order) => sum + order.total, 0);

        setStats({
          totalRevenue: revenue,
          totalOrders: orders.length,
          totalProducts: products.length,
          totalUsers: users.length
        });
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [user, token, navigate]);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading analytics...</div>;

  return (
    <div>
      <div className="dashboard-header">
        <h2><TrendingUp size={24} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }}/> Store Analytics</h2>
        <Link to="/admin" className="btn btn-outline"><ArrowLeft size={16} /> Back to Dashboard</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
        
        <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', border: 'var(--glass-border)', textAlign: 'center' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.2)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#60a5fa' }}>
            <DollarSign size={32} />
          </div>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '0.5rem' }}>Total Revenue</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>${stats.totalRevenue.toFixed(2)}</div>
        </div>

        <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', border: 'var(--glass-border)', textAlign: 'center' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.2)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#34d399' }}>
            <Package size={32} />
          </div>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '0.5rem' }}>Total Orders</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.totalOrders}</div>
        </div>

        <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', border: 'var(--glass-border)', textAlign: 'center' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.2)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#fbbf24' }}>
            <Package size={32} />
          </div>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '0.5rem' }}>Products Listed</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.totalProducts}</div>
        </div>

        <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', border: 'var(--glass-border)', textAlign: 'center' }}>
          <div style={{ background: 'rgba(139, 92, 246, 0.2)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#a78bfa' }}>
            <Users size={32} />
          </div>
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '0.5rem' }}>Registered Users</h3>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.totalUsers}</div>
        </div>

      </div>
    </div>
  );
};

export default AdminAnalytics;
