import React, { useState, useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useContext(CartContext);
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (!token) {
      navigate('/login');
      return;
    }
    
    setLoading(true);
    try {
      const orderItems = cart.map(item => ({
        product: item.product._id,
        quantity: item.quantity,
        price: item.product.price
      }));

      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: orderItems,
          total: cartTotal
        })
      });

      if (res.ok) {
        clearCart();
        navigate('/dashboard');
      } else {
        alert('Checkout failed. Please try again.');
      }
    } catch (error) {
      console.error(error);
      alert('An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) return <div style={{ textAlign: 'center', marginTop: '4rem' }}>Your cart is empty.</div>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }}>Checkout</h2>
      <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', border: 'var(--glass-border)' }}>
        <h3 style={{ marginBottom: '1rem' }}>Order Summary</h3>
        {cart.map(item => (
          <div key={item.product._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span>{item.quantity}x {item.product.name}</span>
            <span>${(item.quantity * item.product.price).toFixed(2)}</span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid var(--border-color)', margin: '1rem 0', padding: '1rem 0', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem' }}>
          <span>Total:</span>
          <span>${cartTotal.toFixed(2)}</span>
        </div>
        
        <button 
          className="btn" 
          style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
          onClick={handleCheckout}
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
};

export default Checkout;
