import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Menu, 
  User, 
  ChevronRight, 
  Star, 
  MapPin, 
  ChevronLeft,
  Package,
  CreditCard,
  CheckCircle,
  X,
  Plus,
  Minus,
  Trash2
} from 'lucide-react';

// --- Configuration ---
const API_URL = 'http://localhost:5000/api'; // Change this to your backend URL

// --- Utility Components ---
const RatingStars = ({ rating }) => {
  return (
    <div className="flex items-center text-yellow-500">
      {[...Array(5)].map((_, i) => (
        <Star key={i} size={16} fill={i < Math.floor(rating) ? "currentColor" : "none"} className={i < Math.floor(rating) ? "" : "text-gray-300"} />
      ))}
      <span className="ml-1 text-sm text-blue-600 hover:underline cursor-pointer">{rating}</span>
    </div>
  );
};

// --- App Component ---
export default function App() {
  const [user, setUser] = useState(null); 
  const [view, setView] = useState('home'); 
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]); 
  const [orders, setOrders] = useState([]); 
  const [searchQuery, setSearchQuery] = useState('');
  const [authMode, setAuthMode] = useState('login');
  const [loading, setLoading] = useState(true);

  // --- API Calls ---

  // 1. Fetch Products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_URL}/products`);
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error("Failed to fetch products. Ensure backend is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // 2. Fetch User Data (Cart & Orders)
  useEffect(() => {
    if (!user) return;
    
    const fetchData = async () => {
      try {
        const cartRes = await fetch(`${API_URL}/cart?userId=${user.id}`);
        const cartData = await cartRes.json();
        setCart(cartData);

        const ordersRes = await fetch(`${API_URL}/orders?userId=${user.id}`);
        const ordersData = await ordersRes.json();
        setOrders(ordersData);
      } catch (err) {
        console.error("Error loading user data");
      }
    };
    fetchData();
  }, [user]);

  const handleAuth = async (email, password) => {
    try {
      const endpoint = authMode === 'login' ? 'login' : 'signup';
      const res = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        setView('home');
      } else {
        alert(data.message || "Auth failed");
      }
    } catch (err) {
      alert("Backend connection error");
    }
  };

  const addToCart = async (product) => {
    if (!user) { setView('auth'); return; }
    
    try {
      const res = await fetch(`${API_URL}/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productId: product.id, quantity: 1 })
      });
      const updatedCart = await res.json();
      setCart(updatedCart);
    } catch (err) {
      console.error("Add to cart failed");
    }
  };

  const updateCartQuantity = async (productId, delta) => {
    const item = cart.find(i => i.productId === productId);
    if (!item) return;
    const newQty = item.quantity + delta;
    
    try {
      const res = await fetch(`${API_URL}/cart/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, productId, quantity: newQty })
      });
      const updatedCart = await res.json();
      setCart(updatedCart);
    } catch (err) {
      console.error("Update failed");
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const res = await fetch(`${API_URL}/cart/${productId}?userId=${user.id}`, {
        method: 'DELETE'
      });
      const updatedCart = await res.json();
      setCart(updatedCart);
    } catch (err) {
      console.error("Delete failed");
    }
  };

  const placeOrder = async () => {
    if (cart.length === 0) return;
    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, items: cart, total: cartTotal })
      });
      const data = await res.json();
      setOrders([data.order, ...orders]);
      setCart([]);
      setView('orders');
    } catch (err) {
      alert("Order placement failed");
    }
  };

  const cartTotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  }, [cart]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // --- Shared Layout Components ---

  const Header = () => (
    <header className="bg-slate-900 text-white sticky top-0 z-50">
      <div className="max-w-[1500px] mx-auto flex items-center p-2 gap-4">
        <div onClick={() => setView('home')} className="p-2 border border-transparent hover:border-white cursor-pointer rounded-sm">
          <span className="text-2xl font-bold">raj store<span className="text-orange-400">.</span></span>
        </div>

        <div className="hidden lg:flex flex-col p-2 border border-transparent hover:border-white cursor-pointer rounded-sm">
          <span className="text-xs text-gray-400">Deliver to</span>
          <div className="flex items-center gap-1 font-bold"><MapPin size={16} /> <span>hyderabad</span></div>
        </div>

        <div className="flex-1 flex h-10">
          <input 
            type="text" 
            className="flex-1 px-4 text-black outline-none rounded-l-md" 
            placeholder="Search Amazon"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="bg-orange-400 hover:bg-orange-500 text-slate-900 px-4 rounded-r-md">
            <Search size={22} />
          </button>
        </div>

        <div onClick={() => !user ? setView('auth') : setView('orders')} className="flex flex-col p-2 cursor-pointer border border-transparent hover:border-white">
          <span className="text-xs">Hello, {!user ? 'sign in' : user.name}</span>
          <span className="font-bold">Account</span>
        </div>

        <div onClick={() => setView('cart')} className="relative flex items-end p-2 cursor-pointer border border-transparent hover:border-white">
          <ShoppingCart size={32} />
          <span className="absolute top-1 right-2 bg-orange-500 text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
            {cart.reduce((a, b) => a + b.quantity, 0)}
          </span>
          <span className="font-bold ml-1">Cart</span>
        </div>
      </div>
    </header>
  );

  // --- View Components ---

  const HomeView = () => (
    <div className="bg-gray-200 min-h-screen">
      <div className="h-64 md:h-96 w-full bg-slate-400 overflow-hidden relative">
         <img src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1500&q=80" className="w-full h-full object-cover opacity-80" alt="Hero" />
         <div className="absolute inset-0 bg-gradient-to-t from-gray-200 to-transparent" />
      </div>
      <div className="max-w-[1500px] mx-auto px-4 -mt-24 relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredProducts.map(product => (
          <div key={product.id} className="bg-white p-5 flex flex-col shadow-sm">
            <h3 className="text-lg font-bold mb-2 h-14 overflow-hidden">{product.name}</h3>
            <div className="h-48 mb-4 cursor-pointer" onClick={() => { setSelectedProduct(product); setView('product'); }}>
              <img src={product.image} className="w-full h-full object-contain" alt={product.name} />
            </div>
            <RatingStars rating={product.rating} />
            <div className="mt-4 flex justify-between items-center">
              <span className="text-xl font-bold">${product.price}</span>
              <button onClick={() => addToCart(product)} className="bg-yellow-400 px-4 py-1 rounded text-sm font-medium">Add</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ProductView = () => {
    if (!selectedProduct) { setView('home'); return null; }
    return (
      <div className="max-w-[1200px] mx-auto p-8 bg-white grid grid-cols-1 md:grid-cols-2 gap-12">
        <img src={selectedProduct.image} className="w-full max-h-[500px] object-contain" alt="" />
        <div className="space-y-4">
          <h1 className="text-3xl font-medium">{selectedProduct.name}</h1>
          <RatingStars rating={selectedProduct.rating} />
          <div className="text-2xl font-bold border-t border-b py-4">${selectedProduct.price}</div>
          <p className="text-gray-700">{selectedProduct.description}</p>
          <button onClick={() => addToCart(selectedProduct)} className="w-full bg-yellow-400 py-3 rounded-full font-bold">Add to Cart</button>
        </div>
      </div>
    );
  };

  const CartView = () => (
    <div className="max-w-[1000px] mx-auto p-8">
      <h1 className="text-2xl font-bold border-b pb-4 mb-4">Shopping Cart</h1>
      {cart.length === 0 ? (
        <div className="text-center py-20">Your cart is empty.</div>
      ) : (
        <div className="space-y-6">
          {cart.map(item => (
            <div key={item.productId} className="flex gap-4 border-b pb-6">
              <img src={item.image} className="w-32 h-32 object-contain" alt="" />
              <div className="flex-1">
                <h3 className="font-bold">{item.name}</h3>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center border rounded">
                    <button onClick={() => updateCartQuantity(item.productId, -1)} className="px-2 py-1 bg-gray-100">-</button>
                    <span className="px-4">{item.quantity}</span>
                    <button onClick={() => updateCartQuantity(item.productId, 1)} className="px-2 py-1 bg-gray-100">+</button>
                  </div>
                  <button onClick={() => removeFromCart(item.productId)} className="text-blue-600 text-sm">Delete</button>
                </div>
              </div>
              <div className="text-lg font-bold">${(item.price * item.quantity).toFixed(2)}</div>
            </div>
          ))}
          <div className="text-right text-xl font-bold">Subtotal: ${cartTotal.toFixed(2)}</div>
          <button onClick={() => setView('checkout')} className="w-full bg-orange-400 py-3 rounded font-bold mt-4">Proceed to Checkout</button>
        </div>
      )}
    </div>
  );

  const OrdersView = () => (
    <div className="max-w-[800px] mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Your Orders</h1>
      {orders.length === 0 ? <p>No orders yet.</p> : orders.map(order => (
        <div key={order.id} className="border rounded-lg mb-6 overflow-hidden">
          <div className="bg-gray-100 p-4 flex justify-between text-sm">
            <span>ORDER PLACED: {new Date(order.created_at).toLocaleDateString()}</span>
            <span className="font-bold">TOTAL: ${order.total}</span>
          </div>
          <div className="p-4">
            {JSON.parse(order.items_json).map((item, idx) => (
              <div key={idx} className="flex gap-4 mb-2">
                <img src={item.image} className="w-12 h-12 object-contain" alt="" />
                <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const AuthView = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    return (
      <div className="min-h-screen flex flex-col items-center pt-20 bg-white">
        <div className="w-full max-w-[350px] border p-8 rounded shadow-sm">
          <h1 className="text-2xl font-medium mb-6">{authMode === 'login' ? 'Sign-In' : 'Create Account'}</h1>
          <input className="w-full border p-2 mb-4" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <input className="w-full border p-2 mb-4" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
          <button onClick={() => handleAuth(email, password)} className="w-full bg-yellow-400 py-2 font-medium">Continue</button>
          <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="w-full text-blue-600 text-sm mt-4">
            {authMode === 'login' ? 'Create an account' : 'Back to login'}
          </button>
        </div>
      </div>
    );
  };

  const CheckoutView = () => (
    <div className="max-w-[600px] mx-auto p-8 text-center">
      <h1 className="text-2xl font-bold mb-8">Review Order</h1>
      <div className="border p-6 rounded">
          <p className="text-xl mb-4">Total: ${cartTotal.toFixed(2)}</p>
          <button onClick={placeOrder} className="w-full bg-yellow-400 py-3 rounded font-bold">Place Order</button>
      </div>
    </div>
  );

  if (loading) return <div className="h-screen flex items-center justify-center">Connecting to Backend...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {view !== 'auth' && <Header />}
      <main>
        {view === 'home' && <HomeView />}
        {view === 'product' && <ProductView />}
        {view === 'cart' && <CartView />}
        {view === 'orders' && <OrdersView />}
        {view === 'checkout' && <CheckoutView />}
        {view === 'auth' && <AuthView />}
      </main>
    </div>
  );
}