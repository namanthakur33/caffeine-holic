import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Coffee, ShoppingBag, Plus, Minus, X, Check, Clock, MapPin, Phone, User,
  Lock, LayoutDashboard, Package, Settings, ChevronRight, AlertCircle,
  CheckCircle2, XCircle, Search, LogOut, MessageCircle, ClipboardList,
  Wallet, ArrowLeft, RefreshCw,
} from 'lucide-react';
import { Button, Field, inputStyle, ErrorText, Row, Toast, CupBadge, IcedCoffeeArt } from '@/components/ui';
import { DAY_LABELS, DEFAULT_HOURS, formatTime12h, getStoreStatus } from '@/lib/hours';
import { getConfig, setConfig, createOrder, updateOrder, subscribeOrders, notifyNewOrder } from '@/lib/data';

const DEFAULT_PRODUCTS = [
  { id: 'classic', name: 'Classic Cold Coffee', size: '300 ml', price: 45, description: 'Smooth, creamy and refreshing — our everyday cold coffee, brewed fresh and poured over ice.', tags: ['Smooth', 'Creamy', 'Refreshing'], available: true, signature: false },
  { id: 'special', name: 'Caffeine Holic Special', size: '350 ml', price: 55, description: 'Richer, creamier and extra chocolatey. Our signature cold coffee, made for the serious cravings.', tags: ['Rich', 'Creamy', 'Extra Chocolatey'], available: true, signature: true },
];

const DEFAULT_PAYMENT = {
  upiId: '', instructions: 'Pay after you receive your coffee — cash or UPI, your choice.',
  whatsappNumber: '918299378427', codEnabled: true, upiEnabled: true,
};

const ORDER_STATUSES = ['NEW', 'ACCEPTED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'COMPLETED', 'CANCELLED'];
const STATUS_META = {
  NEW: { label: 'New', color: '#C97C3D', icon: AlertCircle },
  ACCEPTED: { label: 'Accepted', color: '#3D7FC9', icon: Check },
  PREPARING: { label: 'Preparing', color: '#8A5A2E', icon: Coffee },
  READY: { label: 'Ready', color: '#5B8C5A', icon: CheckCircle2 },
  OUT_FOR_DELIVERY: { label: 'Out for delivery', color: '#3D7FC9', icon: ClipboardList },
  DELIVERED: { label: 'Delivered', color: '#5B8C5A', icon: CheckCircle2 },
  COMPLETED: { label: 'Completed', color: '#3E6B45', icon: CheckCircle2 },
  CANCELLED: { label: 'Cancelled', color: '#B14A3E', icon: XCircle },
};
const NEXT_STATUS = {
  NEW: ['ACCEPTED', 'CANCELLED'], ACCEPTED: ['PREPARING', 'CANCELLED'], PREPARING: ['READY', 'CANCELLED'],
  READY: ['OUT_FOR_DELIVERY', 'CANCELLED'], OUT_FOR_DELIVERY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: ['COMPLETED'], COMPLETED: [], CANCELLED: [],
};
const DEFAULT_PASSCODE = 'holic2026';

export default function App() {
  const [view, setView] = useState('home');
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [hours, setHours] = useState(DEFAULT_HOURS);
  const [payment, setPayment] = useState(DEFAULT_PAYMENT);
  const [passcode, setPasscode] = useState(DEFAULT_PASSCODE);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, kind = 'ok') => {
    setToast({ msg, kind });
    setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    (async () => {
      const [p, h, pay, pass] = await Promise.all([
        getConfig('products', DEFAULT_PRODUCTS),
        getConfig('hours', DEFAULT_HOURS),
        getConfig('payment', DEFAULT_PAYMENT),
        getConfig('passcode', DEFAULT_PASSCODE),
      ]);
      setProducts(p); setHours(h); setPayment(pay); setPasscode(pass);
      setLoading(false);
    })();
    const unsub = subscribeOrders(setOrders);
    return () => unsub();
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const storeStatus = useMemo(() => getStoreStatus(hours, now), [hours, now]);

  const addToCart = (productId) => {
    setCart((c) => {
      const existing = c.find((i) => i.id === productId);
      if (existing) return c.map((i) => (i.id === productId ? { ...i, qty: i.qty + 1 } : i));
      return [...c, { id: productId, qty: 1 }];
    });
    showToast('Added to cart');
  };
  const changeQty = (productId, delta) => {
    setCart((c) => c.map((i) => (i.id === productId ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0));
  };
  const removeFromCart = (productId) => setCart((c) => c.filter((i) => i.id !== productId));

  const cartItems = cart.map((i) => {
    const product = products.find((p) => p.id === i.id);
    return product ? { ...product, qty: i.qty } : null;
  }).filter(Boolean);
  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cartItems.reduce((s, i) => s + i.qty * i.price, 0);

  const placeOrder = async (form) => {
    const order = {
      customerName: form.name, phone: form.phone, room: form.room,
      items: cartItems.map((i) => ({ productId: i.id, name: i.name, price: i.price, qty: i.qty })),
      subtotal: cartTotal, deliveryFee: 0, total: cartTotal,
      paymentMethod: form.paymentMethod, paymentStatus: 'PENDING', orderStatus: 'NEW',
    };
    const id = await createOrder(order);
    const fullOrder = { id, ...order };
    setCart([]);
    setLastOrder(fullOrder);
    setView('confirmation');
    notifyNewOrder(fullOrder);
  };

  const handleUpdateOrder = async (orderId, patch) => { await updateOrder(orderId, patch); };
  const saveProducts = async (next) => { setProducts(next); await setConfig('products', next); };
  const saveHours = async (next) => { setHours(next); await setConfig('hours', next); };
  const savePayment = async (next) => { setPayment(next); await setConfig('payment', next); };
  const savePasscode = async (next) => { setPasscode(next); await setConfig('passcode', next); };

  if (loading) {
    return (
      <Shell>
        <div style={{ minHeight: 420, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
          <Coffee size={36} color="var(--caramel)" />
          <p style={{ color: 'var(--espresso)', opacity: 0.6 }}>Brewing things up…</p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      {toast && <Toast msg={toast.msg} kind={toast.kind} />}
      {view !== 'admin' && view !== 'adminLogin' && (
        <Nav view={view} setView={setView} cartCount={cartCount} storeStatus={storeStatus} onCartClick={() => setCartOpen(true)} />
      )}
      {view === 'home' && <Home storeStatus={storeStatus} hours={hours} setView={setView} />}
      {view === 'menu' && <MenuPage products={products} storeStatus={storeStatus} addToCart={addToCart} />}
      {view === 'checkout' && (
        <CheckoutPage cartItems={cartItems} cartTotal={cartTotal} payment={payment} storeStatus={storeStatus} onBack={() => setView('menu')} onPlace={placeOrder} />
      )}
      {view === 'confirmation' && lastOrder && <ConfirmationPage order={lastOrder} payment={payment} setView={setView} />}
      {view === 'track' && <TrackPage orders={orders} />}
      {view === 'adminLogin' && (
        <AdminLogin passcode={passcode} onSuccess={() => { setIsAdmin(true); setView('admin'); }} onCancel={() => setView('home')} />
      )}
      {view === 'admin' && isAdmin && (
        <AdminDashboard
          orders={orders} products={products} hours={hours} payment={payment} passcode={passcode}
          onUpdateOrder={handleUpdateOrder} onSaveProducts={saveProducts} onSaveHours={saveHours}
          onSavePayment={savePayment} onSavePasscode={savePasscode}
          onLogout={() => { setIsAdmin(false); setView('home'); }} showToast={showToast}
        />
      )}
      {cartOpen && (
        <CartDrawer items={cartItems} total={cartTotal} storeStatus={storeStatus} onClose={() => setCartOpen(false)}
          onChangeQty={changeQty} onRemove={removeFromCart} onCheckout={() => { setCartOpen(false); setView('checkout'); }} />
      )}
      {view !== 'admin' && view !== 'adminLogin' && <Footer setView={setView} payment={payment} />}
    </Shell>
  );
}

function Shell({ children }) {
  return <div style={{ minHeight: '100%', position: 'relative', overflowX: 'hidden' }}>{children}</div>;
}

function Nav({ view, setView, cartCount, onCartClick }) {
  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 100, background: 'var(--espresso)', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <button onClick={() => setView('home')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 9 }}>
        <div style={{ width: 34, height: 34, borderRadius: '10px 10px 10px 2px', background: 'var(--caramel)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Coffee size={18} color="var(--espresso)" />
        </div>
        <span style={{ color: 'var(--cream)', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 19 }}>Caffeine Holic</span>
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button onClick={() => setView('menu')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(251,244,233,0.8)', fontSize: 14, fontWeight: 600, padding: '8px 12px' }}>Menu</button>
        <button onClick={() => setView('track')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(251,244,233,0.8)', fontSize: 14, fontWeight: 600, padding: '8px 12px' }}>Track order</button>
        <button onClick={onCartClick} style={{ background: 'rgba(251,244,233,0.1)', border: 'none', cursor: 'pointer', borderRadius: 999, width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <ShoppingBag size={18} color="var(--cream)" />
          {cartCount > 0 && <span style={{ position: 'absolute', top: -4, right: -4, background: 'var(--caramel)', color: 'var(--espresso)', borderRadius: 999, fontSize: 11, fontWeight: 800, minWidth: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' }}>{cartCount}</span>}
        </button>
      </div>
    </div>
  );
}

function Home({ storeStatus, hours, setView }) {
  return (
    <div>
      <section style={{ background: 'linear-gradient(180deg, #1E140F 0%, #2A1D14 100%)', padding: '56px 24px 70px', display: 'flex', flexWrap: 'wrap-reverse', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <div style={{ flex: '1 1 380px', maxWidth: 480 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: storeStatus.isOpen ? 'rgba(91,140,90,0.18)' : 'rgba(177,74,62,0.18)', border: `1px solid ${storeStatus.isOpen ? '#5B8C5A' : '#B14A3E'}`, borderRadius: 999, padding: '6px 14px', marginBottom: 22 }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: storeStatus.isOpen ? '#5B8C5A' : '#B14A3E' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: storeStatus.isOpen ? '#8FCB8D' : '#E39187' }}>{storeStatus.isOpen ? "We're open" : storeStatus.message}</span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px, 6vw, 60px)', lineHeight: 1.03, color: 'var(--cream)', margin: '0 0 18px', fontWeight: 600 }}>Cold coffee.<br />Better days.</h1>
          <p style={{ fontSize: 17, color: 'rgba(251,244,233,0.65)', lineHeight: 1.6, marginBottom: 32, maxWidth: 400 }}>Freshly made cold coffee, delivered straight to your hostel room. No delivery fee, no fuss.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Button variant="primary" size="lg" onClick={() => setView('menu')}>Order now <ChevronRight size={18} /></Button>
            <Button variant="outlineLight" size="lg" onClick={() => setView('menu')}>View menu</Button>
          </div>
        </div>
        <div style={{ flex: '1 1 300px', display: 'flex', justifyContent: 'center' }}><IcedCoffeeArt /></div>
      </section>

      <section style={{ padding: '20px 24px 80px', maxWidth: 640, margin: '0 auto' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, textAlign: 'center', marginBottom: 24 }}>When we brew</h2>
        <div style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(30,20,15,0.08)' }}>
          {Object.keys(DAY_LABELS).map((key, i) => (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '13px 20px', borderTop: i === 0 ? 'none' : '1px solid rgba(30,20,15,0.06)', fontSize: 14.5 }}>
              <span style={{ fontWeight: 700 }}>{DAY_LABELS[key]}</span>
              <span style={{ opacity: 0.7 }}>{formatTime12h(hours[key].open)} – {formatTime12h(hours[key].close)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function MenuPage({ products, storeStatus, addToCart }) {
  return (
    <div style={{ padding: '40px 20px 80px', maxWidth: 900, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, marginBottom: 8 }}>Cold coffee, done right</h1>
        <p style={{ opacity: 0.6, fontSize: 14.5 }}>Free room delivery • Pay after delivery</p>
      </div>
      {!storeStatus.isOpen && (
        <div style={{ background: '#FBEAE7', border: '1px solid #E5B7AE', borderRadius: 14, padding: '13px 18px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 10, color: '#8C3327', fontSize: 14, fontWeight: 600 }}>
          <Clock size={17} /> We're currently closed. {storeStatus.message}.
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22 }}>
        {products.filter((p) => p.available).map((p) => (
          <div key={p.id} style={{ background: 'var(--espresso)', borderRadius: '26px 26px 26px 4px', padding: 24, position: 'relative' }}>
            {p.signature && <span style={{ position: 'absolute', top: 18, right: 18, background: 'var(--caramel)', color: 'var(--espresso)', fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 999 }}>Signature</span>}
            <CupBadge signature={p.signature} />
            <h3 style={{ color: 'var(--cream)', fontSize: 20, margin: '16px 0 4px', fontFamily: 'var(--font-display)' }}>{p.name}</h3>
            <span style={{ color: 'var(--caramel)', fontSize: 13, fontWeight: 700 }}>{p.size}</span>
            <p style={{ color: 'rgba(251,244,233,0.6)', fontSize: 14, lineHeight: 1.55, margin: '10px 0 14px' }}>{p.description}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
              {p.tags.map((t) => <span key={t} style={{ fontSize: 11.5, color: 'var(--cream)', background: 'rgba(251,244,233,0.08)', padding: '4px 10px', borderRadius: 999 }}>{t}</span>)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: 'var(--cream)' }}>₹{p.price}</span>
              <Button variant="primary" onClick={() => addToCart(p.id)} disabled={!storeStatus.isOpen}><Plus size={16} /> Add</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const qtyBtnStyle = { width: 26, height: 26, borderRadius: '50%', border: '1px solid rgba(30,20,15,0.15)', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' };

function CartDrawer({ items, total, storeStatus, onClose, onChangeQty, onRemove, onCheckout }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 150, display: 'flex', justifyContent: 'flex-end' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(30,20,15,0.5)' }} />
      <div style={{ position: 'relative', width: 'min(400px, 100%)', background: 'var(--cream)', height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px 22px', borderBottom: '1px solid rgba(30,20,15,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: 0 }}>Your cart</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={22} /></button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 22px' }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', opacity: 0.5 }}><ShoppingBag size={32} style={{ marginBottom: 12 }} /><p>Your cart is empty.</p></div>
          ) : items.map((item) => (
            <div key={item.id} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(30,20,15,0.06)' }}>
              <CupBadge signature={item.signature} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>{item.name}</div>
                <div style={{ fontSize: 13, opacity: 0.6 }}>₹{item.price} · {item.size}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button onClick={() => onChangeQty(item.id, -1)} style={qtyBtnStyle}><Minus size={13} /></button>
                <span style={{ fontWeight: 700, minWidth: 16, textAlign: 'center' }}>{item.qty}</span>
                <button onClick={() => onChangeQty(item.id, 1)} style={qtyBtnStyle}><Plus size={13} /></button>
              </div>
              <button onClick={() => onRemove(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', opacity: 0.4 }}><X size={16} /></button>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <div style={{ padding: 22, borderTop: '1px solid rgba(30,20,15,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 14 }}><span style={{ opacity: 0.6 }}>Delivery</span><span style={{ fontWeight: 700, color: '#5B8C5A' }}>Free</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18, fontSize: 19 }}><span style={{ fontWeight: 700 }}>Total</span><span style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>₹{total}</span></div>
            <Button variant="dark" size="lg" style={{ width: '100%' }} onClick={onCheckout} disabled={!storeStatus.isOpen}>{storeStatus.isOpen ? 'Checkout' : 'Currently closed'}</Button>
          </div>
        )}
      </div>
    </div>
  );
}

function PayOption({ label, active, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ flex: 1, padding: '12px 10px', borderRadius: 12, cursor: 'pointer', fontSize: 13, fontWeight: 700, border: `1.5px solid ${active ? 'var(--caramel-dark)' : 'rgba(30,20,15,0.15)'}`, background: active ? 'rgba(210,144,63,0.12)' : '#fff', color: 'var(--espresso)' }}>{label}</button>
  );
}

function CheckoutPage({ cartItems, cartTotal, payment, storeStatus, onBack, onPlace }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [room, setRoom] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(payment.codEnabled ? 'COD' : 'UPI');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (cartItems.length === 0) {
    return <div style={{ padding: 60, textAlign: 'center' }}><p style={{ opacity: 0.6, marginBottom: 20 }}>Your cart is empty.</p><Button variant="dark" onClick={onBack}>Back to menu</Button></div>;
  }

  const validate = () => {
    const e = {};
    if (name.trim().length < 2) e.name = 'Enter your full name.';
    if (!/^\d{10}$/.test(phone.replace(/\D/g, '').slice(-10))) e.phone = 'Enter a valid 10-digit phone number.';
    if (room.trim().length < 1) e.room = 'Enter your hostel room number.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onPlace({ name: name.trim(), phone: phone.replace(/\D/g, '').slice(-10), room: room.trim(), paymentMethod });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '36px 20px 80px', maxWidth: 760, margin: '0 auto' }}>
      <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 24, fontSize: 14, fontWeight: 700, opacity: 0.7 }}><ArrowLeft size={16} /> Back to menu</button>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, marginBottom: 28 }}>Checkout</h1>
      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
        <form onSubmit={handleSubmit} style={{ flex: '1 1 340px' }}>
          <Field label="Full name"><input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aditi Sharma" />{errors.name && <ErrorText>{errors.name}</ErrorText>}</Field>
          <Field label="Phone number"><input style={inputStyle} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" inputMode="numeric" />{errors.phone && <ErrorText>{errors.phone}</ErrorText>}</Field>
          <Field label="Your hostel room number"><input style={inputStyle} value={room} onChange={(e) => setRoom(e.target.value)} placeholder="e.g. B-204" />{errors.room && <ErrorText>{errors.room}</ErrorText>}</Field>
          <Field label="Payment method">
            <div style={{ display: 'flex', gap: 10 }}>
              {payment.codEnabled && <PayOption label="Cash on delivery" active={paymentMethod === 'COD'} onClick={() => setPaymentMethod('COD')} />}
              {payment.upiEnabled && <PayOption label="UPI (pay after delivery)" active={paymentMethod === 'UPI'} onClick={() => setPaymentMethod('UPI')} />}
            </div>
          </Field>
          <p style={{ fontSize: 13, opacity: 0.55, marginBottom: 24 }}>{payment.instructions}</p>
          <Button type="submit" variant="dark" size="lg" style={{ width: '100%' }} disabled={submitting || !storeStatus.isOpen}>
            {submitting ? 'Placing order…' : storeStatus.isOpen ? `Place order · ₹${cartTotal}` : 'Currently closed'}
          </Button>
        </form>
        <div style={{ flex: '1 1 260px', background: '#fff', borderRadius: 18, padding: 22, height: 'fit-content', border: '1px solid rgba(30,20,15,0.08)' }}>
          <h3 style={{ fontSize: 15, marginBottom: 14 }}>Order summary</h3>
          {cartItems.map((i) => <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}><span>{i.qty} × {i.name}</span><span>₹{i.qty * i.price}</span></div>)}
          <div style={{ borderTop: '1px solid rgba(30,20,15,0.1)', marginTop: 10, paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>Total</span><span>₹{cartTotal}</span></div>
        </div>
      </div>
    </div>
  );
}

function ConfirmationPage({ order, payment, setView }) {
  const waMessage = encodeURIComponent(`Hi Caffeine Holic! Order ${order.id} — ${order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')} — Total ₹${order.total}. Room: ${order.room}.`);
  return (
    <div style={{ padding: '50px 20px 80px', maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
      <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#5B8C5A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}><Check size={30} color="#fff" /></div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 8 }}>Order placed successfully!</h1>
      <p style={{ opacity: 0.6, marginBottom: 28 }}>We've got it — sit tight, your coffee's on the way.</p>
      <div style={{ background: '#fff', borderRadius: 18, padding: 24, textAlign: 'left', border: '1px solid rgba(30,20,15,0.08)', marginBottom: 20 }}>
        <Row label="Order ID" value={order.id} />
        <Row label="Room" value={order.room} />
        {order.items.map((i, idx) => <Row key={idx} label={`${i.qty} × ${i.name}`} value={`₹${i.qty * i.price}`} />)}
        <Row label="Total" value={`₹${order.total}`} bold />
        <Row label="Payment" value={`${order.paymentMethod} · ${order.paymentStatus}`} />
        <Row label="Status" value={STATUS_META[order.orderStatus].label} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Button variant="dark" size="lg" onClick={() => setView('track')}>Track my order</Button>
        <a href={`https://wa.me/${payment.whatsappNumber}?text=${waMessage}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
          <Button variant="outline" size="lg" style={{ width: '100%' }}><MessageCircle size={16} /> Message us on WhatsApp</Button>
        </a>
        <Button variant="ghost" onClick={() => setView('home')}>Back to home</Button>
      </div>
    </div>
  );
}

function TrackPage({ orders }) {
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const search = () => {
    const match = orders.find((o) => o.id.toLowerCase() === orderId.trim().toLowerCase() && o.phone === phone.replace(/\D/g, '').slice(-10));
    if (!match) { setError('No order found with that ID and phone number.'); setResult(null); return; }
    setError(''); setResult(match);
  };

  return (
    <div style={{ padding: '40px 20px 80px', maxWidth: 480, margin: '0 auto' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, marginBottom: 8, textAlign: 'center' }}>Track your order</h1>
      <p style={{ opacity: 0.6, fontSize: 14, textAlign: 'center', marginBottom: 28 }}>Enter your order ID and the phone number you used at checkout.</p>
      <Field label="Order ID"><input style={inputStyle} value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="Paste your order ID" /></Field>
      <Field label="Phone number"><input style={inputStyle} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit number" inputMode="numeric" /></Field>
      <Button variant="dark" size="lg" style={{ width: '100%' }} onClick={search}><Search size={16} /> Find order</Button>
      {error && <p style={{ color: '#B14A3E', fontSize: 13.5, marginTop: 14, textAlign: 'center' }}>{error}</p>}
      {result && (
        <div style={{ marginTop: 26, background: '#fff', borderRadius: 18, padding: 22, border: '1px solid rgba(30,20,15,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            {React.createElement(STATUS_META[result.orderStatus].icon, { size: 18, color: STATUS_META[result.orderStatus].color })}
            <span style={{ fontWeight: 800, color: STATUS_META[result.orderStatus].color }}>{STATUS_META[result.orderStatus].label}</span>
          </div>
          <Row label="Order ID" value={result.id} />
          {result.items.map((i, idx) => <Row key={idx} label={`${i.qty} × ${i.name}`} value={`₹${i.qty * i.price}`} />)}
          <Row label="Total" value={`₹${result.total}`} bold />
          <Row label="Payment status" value={result.paymentStatus} />
        </div>
      )}
    </div>
  );
}

function AdminLogin({ passcode, onSuccess, onCancel }) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const submit = (e) => { e.preventDefault(); if (input === passcode) onSuccess(); else setError('Incorrect passcode.'); };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <form onSubmit={submit} style={{ background: '#fff', borderRadius: 20, padding: 32, width: 'min(360px, 100%)', border: '1px solid rgba(30,20,15,0.08)' }}>
        <div style={{ width: 48, height: 48, borderRadius: '14px 14px 14px 3px', background: 'var(--espresso)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}><Lock size={20} color="var(--caramel)" /></div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 6 }}>Admin sign in</h2>
        <p style={{ fontSize: 13, opacity: 0.55, marginBottom: 20 }}>Enter the admin passcode to manage orders, menu, and settings.</p>
        <input type="password" style={inputStyle} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Passcode" autoFocus />
        {error && <ErrorText>{error}</ErrorText>}
        <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
          <Button variant="ghost" onClick={onCancel} style={{ flex: 1 }}>Cancel</Button>
          <Button variant="dark" type="submit" style={{ flex: 1 }}>Sign in</Button>
        </div>
      </form>
    </div>
  );
}

function AdminDashboard({ orders, products, hours, payment, passcode, onUpdateOrder, onSaveProducts, onSaveHours, onSavePayment, onSavePasscode, onLogout, showToast }) {
  const [tab, setTab] = useState('overview');
  const todayStr = new Date().toDateString();
  const orderDate = (o) => (o.createdAtClient ? new Date(o.createdAtClient) : new Date());
  const todaysOrders = orders.filter((o) => orderDate(o).toDateString() === todayStr);
  const stats = {
    todayOrders: todaysOrders.length,
    todayRevenue: todaysOrders.filter((o) => o.orderStatus !== 'CANCELLED').reduce((s, o) => s + o.total, 0),
    pending: orders.filter((o) => !['COMPLETED', 'CANCELLED'].includes(o.orderStatus)).length,
    completed: orders.filter((o) => o.orderStatus === 'COMPLETED').length,
    pendingPayments: orders.filter((o) => o.paymentStatus === 'PENDING').length,
    totalOrders: orders.length,
    totalRevenue: orders.filter((o) => o.orderStatus !== 'CANCELLED').reduce((s, o) => s + o.total, 0),
  };
  const newOrdersCount = orders.filter((o) => o.orderStatus === 'NEW').length;
  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ClipboardList, badge: newOrdersCount },
    { id: 'products', label: 'Menu', icon: Package },
    { id: 'hours', label: 'Hours', icon: Clock },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 200, background: 'var(--espresso)', padding: '24px 14px', flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 30, padding: '0 8px' }}>
          <Coffee size={20} color="var(--caramel)" />
          <span style={{ color: 'var(--cream)', fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600 }}>Admin</span>
        </div>
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 12px', borderRadius: 10, border: 'none', background: tab === t.id ? 'rgba(210,144,63,0.16)' : 'transparent', color: tab === t.id ? 'var(--caramel)' : 'rgba(251,244,233,0.65)', cursor: 'pointer', fontSize: 14, fontWeight: 700, marginBottom: 4, textAlign: 'left' }}>
            <t.icon size={16} /> {t.label}
            {t.badge > 0 && <span style={{ marginLeft: 'auto', background: '#B14A3E', color: '#fff', fontSize: 10.5, fontWeight: 800, borderRadius: 999, padding: '1px 7px' }}>{t.badge}</span>}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <button onClick={onLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '11px 12px', borderRadius: 10, border: 'none', background: 'transparent', color: 'rgba(251,244,233,0.5)', cursor: 'pointer', fontSize: 13.5, fontWeight: 700 }}><LogOut size={16} /> Log out</button>
      </aside>
      <main style={{ flex: 1, padding: '26px 24px 90px', maxWidth: 980 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, margin: '0 0 22px' }}>{tabs.find((t) => t.id === tab).label}</h1>
        {tab === 'overview' && <OverviewTab stats={stats} />}
        {tab === 'orders' && <OrdersTab orders={orders} onUpdateOrder={onUpdateOrder} showToast={showToast} />}
        {tab === 'products' && <ProductsTab products={products} onSave={onSaveProducts} showToast={showToast} />}
        {tab === 'hours' && <HoursTab hours={hours} onSave={onSaveHours} showToast={showToast} />}
        {tab === 'settings' && <SettingsTab payment={payment} passcode={passcode} onSavePayment={onSavePayment} onSavePasscode={onSavePasscode} showToast={showToast} />}
      </main>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div style={{ background: '#fff', border: '1px solid rgba(30,20,15,0.08)', borderRadius: 16, padding: '18px 20px' }}>
      <div style={{ fontSize: 12.5, fontWeight: 700, opacity: 0.5, marginBottom: 8 }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, color: accent || 'var(--espresso)' }}>{value}</div>
    </div>
  );
}

function OverviewTab({ stats }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
      <StatCard label="Today's orders" value={stats.todayOrders} />
      <StatCard label="Today's revenue" value={`₹${stats.todayRevenue}`} accent="var(--caramel-dark)" />
      <StatCard label="Pending orders" value={stats.pending} accent="#C97C3D" />
      <StatCard label="Completed" value={stats.completed} accent="#5B8C5A" />
      <StatCard label="Pending payments" value={stats.pendingPayments} accent="#B14A3E" />
      <StatCard label="Total orders" value={stats.totalOrders} />
      <StatCard label="Total revenue" value={`₹${stats.totalRevenue}`} accent="var(--caramel-dark)" />
    </div>
  );
}

function OrdersTab({ orders, onUpdateOrder, showToast }) {
  const [filter, setFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const filtered = orders.filter((o) => {
    const matchesFilter = filter === 'ALL' || o.orderStatus === filter || (filter === 'PAID' && o.paymentStatus === 'PAID') || (filter === 'PAYMENT_PENDING' && o.paymentStatus === 'PENDING');
    const q = query.toLowerCase();
    const matchesQuery = !q || o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.phone.includes(q) || o.room.toLowerCase().includes(q);
    return matchesFilter && matchesQuery;
  });
  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 12, opacity: 0.4 }} />
          <input style={{ ...inputStyle, paddingLeft: 36 }} placeholder="Search ID, name, phone, room…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ ...inputStyle, width: 'auto', flex: '0 1 180px' }}>
          <option value="ALL">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
          <option value="PAYMENT_PENDING">Payment pending</option>
          <option value="PAID">Paid</option>
        </select>
      </div>
      {filtered.length === 0 ? <p style={{ opacity: 0.5, textAlign: 'center', padding: 40 }}>No orders match.</p> : filtered.map((o) => <OrderCard key={o.id} order={o} onUpdateOrder={onUpdateOrder} showToast={showToast} />)}
    </div>
  );
}

function OrderCard({ order, onUpdateOrder, showToast }) {
  const meta = STATUS_META[order.orderStatus];
  return (
    <div style={{ background: '#fff', border: '1px solid rgba(30,20,15,0.08)', borderRadius: 14, padding: 18, marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 15 }}>{order.id}</div>
          <div style={{ fontSize: 12.5, opacity: 0.5 }}>{order.createdAtClient ? new Date(order.createdAtClient).toLocaleString() : ''}</div>
        </div>
        <span style={{ background: `${meta.color}20`, color: meta.color, fontSize: 12, fontWeight: 800, padding: '5px 12px', borderRadius: 999, height: 'fit-content' }}>{meta.label}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8, fontSize: 13.5, marginBottom: 12 }}>
        <div><User size={12} style={{ marginRight: 5 }} />{order.customerName}</div>
        <div><Phone size={12} style={{ marginRight: 5 }} />{order.phone}</div>
        <div><MapPin size={12} style={{ marginRight: 5 }} />Room {order.room}</div>
        <div><Wallet size={12} style={{ marginRight: 5 }} />{order.paymentMethod} · {order.paymentStatus}</div>
      </div>
      <div style={{ fontSize: 13.5, marginBottom: 14, opacity: 0.8 }}>{order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')} — <strong>₹{order.total}</strong></div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {NEXT_STATUS[order.orderStatus].map((next) => (
          <Button key={next} size="sm" variant={next === 'CANCELLED' ? 'danger' : 'outline'} onClick={() => {
            if (next === 'CANCELLED' && !window.confirm('Cancel this order?')) return;
            onUpdateOrder(order.id, { orderStatus: next });
            showToast(`Order marked ${STATUS_META[next].label}`);
          }}>{STATUS_META[next].label}</Button>
        ))}
        {order.paymentStatus === 'PENDING' && <Button size="sm" variant="ice" onClick={() => { onUpdateOrder(order.id, { paymentStatus: 'PAID' }); showToast('Marked as paid'); }}>Mark paid</Button>}
      </div>
    </div>
  );
}

function ProductsTab({ products, onSave, showToast }) {
  const update = (id, patch) => onSave(products.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  return (
    <div>
      {products.map((p) => (
        <div key={p.id} style={{ background: '#fff', border: '1px solid rgba(30,20,15,0.08)', borderRadius: 14, padding: 18, marginBottom: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 12 }}>
            <Field label="Name"><input style={inputStyle} value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} /></Field>
            <Field label="Size"><input style={inputStyle} value={p.size} onChange={(e) => update(p.id, { size: e.target.value })} /></Field>
            <Field label="Price (₹)"><input type="number" style={inputStyle} value={p.price} onChange={(e) => update(p.id, { price: Number(e.target.value) })} /></Field>
          </div>
          <Field label="Description"><textarea style={{ ...inputStyle, minHeight: 70 }} value={p.description} onChange={(e) => update(p.id, { description: e.target.value })} /></Field>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 6 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 700 }}><input type="checkbox" checked={p.available} onChange={(e) => update(p.id, { available: e.target.checked })} /> Available</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 700 }}><input type="checkbox" checked={p.signature} onChange={(e) => update(p.id, { signature: e.target.checked })} /> Signature item</label>
          </div>
        </div>
      ))}
      <Button variant="dark" onClick={() => showToast('Menu saved')}>Save menu</Button>
    </div>
  );
}

function HoursTab({ hours, onSave, showToast }) {
  const update = (day, field, value) => onSave({ ...hours, [day]: { ...hours[day], [field]: value } });
  return (
    <div>
      {Object.keys(DAY_LABELS).map((key) => (
        <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: '1px solid rgba(30,20,15,0.08)', borderRadius: 12, padding: '12px 16px', marginBottom: 10, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, width: 100 }}>{DAY_LABELS[key]}</span>
          <input type="time" style={{ ...inputStyle, width: 140 }} value={hours[key].open} onChange={(e) => update(key, 'open', e.target.value)} />
          <span style={{ opacity: 0.5 }}>to</span>
          <input type="time" style={{ ...inputStyle, width: 140 }} value={hours[key].close} onChange={(e) => update(key, 'close', e.target.value)} />
        </div>
      ))}
      <p style={{ fontSize: 12.5, opacity: 0.5, marginBottom: 14 }}>Tip: for hours past midnight (e.g. Friday 4 PM to 2 AM), set the closing time to 02:00.</p>
      <Button variant="dark" onClick={() => showToast('Business hours saved')}>Save hours</Button>
    </div>
  );
}

function SettingsTab({ payment, passcode, onSavePayment, onSavePasscode, showToast }) {
  const [form, setForm] = useState(payment);
  const [pass, setPass] = useState(passcode);
  return (
    <div style={{ maxWidth: 480 }}>
      <h3 style={{ fontSize: 15, marginBottom: 14 }}>Payment settings</h3>
      <Field label="UPI ID"><input style={inputStyle} value={form.upiId} onChange={(e) => setForm({ ...form, upiId: e.target.value })} placeholder="yourname@upi" /></Field>
      <Field label="Payment instructions"><textarea style={{ ...inputStyle, minHeight: 60 }} value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} /></Field>
      <Field label="Customer WhatsApp number (with country code, no +)"><input style={inputStyle} value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} placeholder="918299378427" /></Field>
      <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 700 }}><input type="checkbox" checked={form.codEnabled} onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })} /> Cash on delivery</label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 700 }}><input type="checkbox" checked={form.upiEnabled} onChange={(e) => setForm({ ...form, upiEnabled: e.target.checked })} /> UPI</label>
      </div>
      <Button variant="dark" onClick={() => { onSavePayment(form); showToast('Payment settings saved'); }}>Save payment settings</Button>

      <h3 style={{ fontSize: 15, margin: '32px 0 14px' }}>Admin passcode</h3>
      <p style={{ fontSize: 12.5, opacity: 0.5, marginBottom: 12 }}>Simple shared passcode — don't reuse a password you use elsewhere.</p>
      <Field label="Passcode"><input style={inputStyle} value={pass} onChange={(e) => setPass(e.target.value)} /></Field>
      <Button variant="outline" onClick={() => { onSavePasscode(pass); showToast('Passcode updated'); }}>Update passcode</Button>

      <h3 style={{ fontSize: 15, margin: '32px 0 14px' }}>Notifications</h3>
      <p style={{ fontSize: 12.5, opacity: 0.5, marginBottom: 12 }}>
        WhatsApp order alerts and email alerts are configured through environment variables on the server
        (WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, NOTIFY_WHATSAPP_TO, RESEND_API_KEY, NOTIFY_EMAIL_TO) —
        see the project README for setup steps. Once those are set, every new order triggers them automatically.
      </p>
    </div>
  );
}

function Footer({ setView, payment }) {
  return (
    <footer style={{ background: 'var(--espresso)', padding: '40px 24px 90px', textAlign: 'center' }}>
      <p style={{ fontFamily: 'var(--font-display)', color: 'var(--caramel)', fontSize: 20, marginBottom: 6 }}>Sip. Chill. Repeat.</p>
      <p style={{ color: 'rgba(251,244,233,0.5)', fontSize: 13, marginBottom: 20 }}>Fresh cold coffee · Free room delivery</p>
      <a href={`https://wa.me/${payment.whatsappNumber}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
        <Button variant="ice" size="md" style={{ margin: '0 auto 18px' }}><MessageCircle size={16} /> Order on WhatsApp</Button>
      </a>
      <button onClick={() => setView('adminLogin')} style={{ background: 'none', border: 'none', color: 'rgba(251,244,233,0.35)', fontSize: 12, cursor: 'pointer' }}>Admin</button>
    </footer>
  );
}
