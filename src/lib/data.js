import {
  doc, getDoc, setDoc, collection, addDoc, updateDoc,
  onSnapshot, query, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/firebase';

/* ---------- singleton config docs (products, hours, payment, passcode) ---------- */

export async function getConfig(key, fallback) {
  const ref = doc(db, 'config', key);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data().value : fallback;
}

export async function setConfig(key, value) {
  const ref = doc(db, 'config', key);
  await setDoc(ref, { value });
}

/* ---------- orders (a real collection, one document per order) ---------- */

export async function createOrder(order) {
  const ref = await addDoc(collection(db, 'orders'), {
    ...order,
    createdAt: serverTimestamp(),
    createdAtClient: new Date().toISOString(),
  });
  return ref.id;
}

export async function updateOrder(orderId, patch) {
  await updateDoc(doc(db, 'orders', orderId), patch);
}

// Live subscription: calls callback(list) every time orders change.
export function subscribeOrders(callback) {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(list);
  });
}

/* ---------- optional: fire-and-forget call to our Vercel notify endpoint ---------- */

export async function notifyNewOrder(order) {
  try {
    await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
  } catch (e) {
    // Notifications are best-effort; never block the order flow on this.
    console.warn('Notify failed (non-fatal):', e);
  }
}
