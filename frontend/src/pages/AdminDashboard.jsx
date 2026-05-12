import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Package, Users, ShoppingBag, Plus, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders');
  
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Product State
  const [newProduct, setNewProduct] = useState({
    name: '', description: '', price: '', category: '', imageUrl: '', stock: ''
  });

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchAllData();
  }, [user, token, navigate]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [ordersRes, productsRes, usersRes] = await Promise.all([
        fetch('http://localhost:5000/api/orders', { headers }),
        fetch('http://localhost:5000/api/products'),
        fetch('http://localhost:5000/api/users', { headers })
      ]);

      if (ordersRes.ok) setOrders(await ordersRes.json());
      if (productsRes.ok) setProducts(await productsRes.json());
      if (usersRes.ok) setUsersList(await usersRes.json());
      
    } catch (error) {
      console.error('Failed to fetch admin data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          ...newProduct,
          price: Number(newProduct.price),
          stock: Number(newProduct.stock)
        })
      });
      if (res.ok) {
        const addedProduct = await res.json();
        setProducts([...products, addedProduct]);
        setNewProduct({ name: '', description: '', price: '', category: '', imageUrl: '', stock: '' });
        alert("Product added successfully!");
      } else {
        alert("Failed to add product.");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setProducts(products.filter(p => p._id !== id));
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Loading admin dashboard...</div>;

  return (
    <div>
      <div className="dashboard-header">
        <h2>Admin Portal</h2>
        <div>Welcome, {user?.name}</div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          className={activeTab === 'orders' ? 'btn' : 'btn btn-outline'} 
          onClick={() => setActiveTab('orders')}
        >
          <ShoppingBag size={18} /> Orders
        </button>
        <button 
          className={activeTab === 'products' ? 'btn' : 'btn btn-outline'} 
          onClick={() => setActiveTab('products')}
        >
          <Package size={18} /> Products
        </button>
        <button 
          className={activeTab === 'users' ? 'btn' : 'btn btn-outline'} 
          onClick={() => setActiveTab('users')}
        >
          <Users size={18} /> Users
        </button>
        <button 
          className="btn btn-outline" 
          onClick={() => navigate('/admin/analytics')}
          style={{ marginLeft: 'auto' }}
        >
          View Analytics
        </button>
      </div>

      {activeTab === 'orders' && (
        <div>
          <h3>All Customer Orders</h3>
          {orders.length === 0 ? <p>No orders found.</p> : (
            <table className="data-table" style={{ marginTop: '1rem' }}>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order._id}>
                    <td>{order._id.substring(0, 8)}...</td>
                    <td>{order.user?.name || 'Unknown'}</td>
                    <td>${order.total.toFixed(2)}</td>
                    <td>
                      <select 
                        value={order.status}
                        onChange={async (e) => {
                          const newStatus = e.target.value;
                          try {
                            const res = await fetch(`http://localhost:5000/api/orders/${order._id}/status`, {
                              method: 'PUT',
                              headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                              },
                              body: JSON.stringify({ status: newStatus })
                            });
                            if (res.ok) {
                              setOrders(orders.map(o => o._id === order._id ? { ...o, status: newStatus } : o));
                            } else {
                              alert('Failed to update status');
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        style={{
                          padding: '0.4rem',
                          borderRadius: '8px',
                          background: 'var(--bg-secondary)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-color)',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'products' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '12px', height: 'fit-content', border: 'var(--glass-border)' }}>
            <h3 style={{ marginBottom: '1.5rem' }}><Plus size={18} style={{ verticalAlign: 'middle' }}/> Add New Product</h3>
            <form onSubmit={handleAddProduct}>
              <div className="form-group"><input type="text" className="form-input" placeholder="Product Name" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} required /></div>
              <div className="form-group"><input type="text" className="form-input" placeholder="Category" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} required /></div>
              <div className="form-group"><input type="number" className="form-input" placeholder="Price ($)" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} required min="0" step="0.01"/></div>
              <div className="form-group"><input type="number" className="form-input" placeholder="Stock Quantity" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} required min="0" /></div>
              <div className="form-group"><input type="text" className="form-input" placeholder="Image URL" value={newProduct.imageUrl} onChange={e => setNewProduct({...newProduct, imageUrl: e.target.value})} /></div>
              <div className="form-group"><textarea className="form-input" placeholder="Product Description" rows="3" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} required></textarea></div>
              <button type="submit" className="btn" style={{ width: '100%', justifyContent: 'center' }}>Add Product</button>
            </form>
          </div>

          <div>
            <h3>Current Inventory</h3>
            {products.length === 0 ? <p>No products in inventory.</p> : (
              <table className="data-table" style={{ marginTop: '1rem' }}>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p._id}>
                      <td>{p.name}</td>
                      <td>${p.price.toFixed(2)}</td>
                      <td>{p.stock}</td>
                      <td>
                        <button onClick={() => handleDeleteProduct(p._id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}>
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div>
          <h3>Registered Users</h3>
          {usersList.length === 0 ? <p>No users found.</p> : (
            <table className="data-table" style={{ marginTop: '1rem' }}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge`} style={{ background: u.role === 'admin' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.1)', color: u.role === 'admin' ? '#60a5fa' : '#e2e8f0' }}>
                        {u.role}
                      </span>
                    </td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
