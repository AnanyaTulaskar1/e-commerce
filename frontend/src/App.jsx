import { useEffect, useState } from 'react';

const initialForm = { name: '', email: '', password: '' };

function App() {
  const [view, setView] = useState('products');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [] });
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user') || 'null')
  );
  const [authMode, setAuthMode] = useState('login');
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }, [token, user]);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      setMessage('Unable to load products');
    }
  };

  const fetchCart = async () => {
    if (!token) {
      setMessage('Please login to see cart');
      return;
    }
    try {
      const response = await fetch('/api/cart', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setCart(data);
    } catch (error) {
      setMessage('Unable to load cart');
    }
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    const url = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Authentication failed');
        return;
      }

      setToken(data.token);
      setUser(data.user || {
        id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
      });
      setMessage('Authentication successful');
      setForm(initialForm);
      setView('products');
    } catch (error) {
      setMessage('Network error during authentication');
    }
  };

  const handleAddToCart = async (productId) => {
    if (!token) {
      setMessage('Login first to add items to cart');
      return;
    }

    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || 'Unable to add cart item');
        return;
      }
      setCart(data);
      setMessage('Product added to cart');
    } catch (error) {
      setMessage('Unable to add to cart');
    }
  };

  const handleRemoveFromCart = async (productId) => {
    try {
      const response = await fetch(`/api/cart/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setCart(data);
      setMessage('Item removed from cart');
    } catch (error) {
      setMessage('Unable to remove item');
    }
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setMessage('Logged out');
  };

  return (
    <div className="app-container">
      <header>
        <div>
          <h1>ShopStream</h1>
          <p>Browse products and manage your cart.</p>
        </div>
        <div className="header-actions">
          {user ? (
            <>
              <span>{user.name} ({user.role})</span>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <button onClick={() => setView('auth')}>Login / Register</button>
          )}
        </div>
      </header>

      <nav>
        <button onClick={() => setView('products')}>Products</button>
        <button onClick={() => { setView('cart'); fetchCart(); }}>Cart</button>
      </nav>

      {message && <div className="message">{message}</div>}

      {view === 'auth' && (
        <div className="card auth-card">
          <h2>{authMode === 'login' ? 'Login' : 'Register'}</h2>
          <form onSubmit={handleAuthSubmit}>
            {authMode === 'register' && (
              <label>
                Name
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </label>
            <button type="submit">{authMode === 'login' ? 'Login' : 'Register'}</button>
          </form>
          <button
            className="secondary"
            onClick={() => {
              setAuthMode(authMode === 'login' ? 'register' : 'login');
              setMessage('');
            }}
          >
            {authMode === 'login' ? 'Need an account? Register' : 'Already registered? Login'}
          </button>
        </div>
      )}

      {view === 'products' && (
        <div className="grid">
          {products.map((product) => (
            <div key={product._id} className="card">
              {product.image && <img src={product.image} alt={product.name} />}
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <div className="product-meta">
                <span>₹{product.price}</span>
                <button onClick={() => handleAddToCart(product._id)}>Add to Cart</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'cart' && (
        <div>
          <h2>Your Cart</h2>
          {cart.items.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <div className="grid">
              {cart.items.map((item) => (
                <div key={item.product._id} className="card">
                  {item.product.image && <img src={item.product.image} alt={item.product.name} />}
                  <h3>{item.product.name}</h3>
                  <p>Qty: {item.quantity}</p>
                  <p>Price: ₹{item.product.price}</p>
                  <button onClick={() => handleRemoveFromCart(item.product._id)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
