import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus } from 'lucide-react';

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useContext(CartContext);
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div style={{ textAlign: 'center', marginTop: '4rem' }}>
        <h2>Your Cart is Empty</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem' }}>Looks like you haven't added anything yet.</p>
        <Link to="/" className="btn">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div>
      <h2 style={{ marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>Shopping Cart</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div>
          {cart.map(item => (
            <div key={item.product._id} style={{ 
              display: 'flex', 
              gap: '1rem', 
              background: 'var(--bg-card)', 
              padding: '1rem', 
              borderRadius: '12px',
              marginBottom: '1rem',
              alignItems: 'center'
            }}>
              <img src={item.product.imageUrl} alt={item.product.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
              <div style={{ flex: 1 }}>
                <h4 style={{ marginBottom: '0.5rem' }}>{item.product.name}</h4>
                <div style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>${item.product.price.toFixed(2)}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button onClick={() => updateQuantity(item.product._id, -1)} className="btn btn-outline" style={{ padding: '0.2rem 0.5rem' }}><Minus size={14} /></button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.product._id, 1)} className="btn btn-outline" style={{ padding: '0.2rem 0.5rem' }}><Plus size={14} /></button>
              </div>
              <button onClick={() => removeFromCart(item.product._id)} style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', marginLeft: '1rem' }}>
                <Trash2 size={20} />
              </button>
            </div>
          ))}
        </div>
        
        <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '16px', height: 'fit-content', border: 'var(--glass-border)' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Order Summary</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span>Subtotal</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontWeight: 'bold', fontSize: '1.2rem' }}>
            <span>Total</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
          <button 
            className="btn" 
            style={{ width: '100%', justifyContent: 'center', marginTop: '2rem' }}
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
