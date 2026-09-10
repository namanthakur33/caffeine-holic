import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ShoppingBag, QrCode, Loader2, MessageCircle } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { useSettings, useHours } from "@/lib/useBusinessData";
import { isBeforeGrandOpening, isOpenNow } from "@/lib/hours";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

export default function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, clear, count } = useCart();
  const { data: settings } = useSettings();
  const { data: hours } = useHours();
  const [form, setForm] = useState({ name: "", room: "", phone: "", notes: "" });
  const [payment, setPayment] = useState("UPI");
  const [showQr, setShowQr] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const beforeOpening = isBeforeGrandOpening(settings);
  const open = !beforeOpening && isOpenNow(hours);
  const canOrder = open && items.length > 0;

  const waNumber = (settings?.whatsapp_customer_number || "+91 8299378427").replace(/\D/g, "");
  const buildWaMessage = () => {
    const lines = items.map((i) => `${i.name} × ${i.quantity}`).join("\n");
    return `Hi Caffeine Holic! ☕\n\nI'd like to place an order:\n\n${lines}\n\nTotal: ₹${subtotal}\n\nName: ${form.name || "—"}\nRoom: ${form.room || "—"}\nPayment: ${payment} after delivery\n\nPlease deliver to my room.`;
  };

  const submit = async () => {
    setError("");
    if (!form.name.trim()) return setError("Please enter your name.");
    if (!form.room.trim()) return setError("Please enter your hostel room number.");
    if (form.phone.replace(/\D/g, "").length < 10) return setError("Please enter a valid phone number.");
    if (items.length === 0) return setError("Your cart is empty.");

    setLoading(true);
    try {
      const res = await base44.functions.invoke("placeOrder", {
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        customer_name: form.name,
        room_number: form.room,
        phone: form.phone,
        payment_method: payment,
        notes: form.notes,
      });
      const order = res.data?.order || res.data;
      if (!order) throw new Error(res.data?.error || "Could not place order.");
      clear();
      navigate("/order-confirmed", { state: { order } });
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || "Could not place order.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!open && items.length > 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-3xl font-bold">{beforeOpening ? "We're not open yet!" : "We're closed right now"}</h1>
        <p className="mt-2 text-muted-foreground">
          {beforeOpening ? "Grand opening on 12 September at 5 PM. See you soon!" : "Please come back during business hours to place your order."}
        </p>
        <Link to="/" className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-grain pb-28 sm:pb-12">
      <header className="border-b border-border/60 bg-background/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-5 h-16 flex items-center gap-3">
          <Link to="/" className="rounded-full p-2 hover:bg-secondary"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="font-display text-lg font-bold">Checkout</h1>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-5 py-6 space-y-6">
        {/* Order summary */}
        <div className="rounded-2xl border border-border bg-card/50 p-5">
          <div className="flex items-center gap-2 mb-3">
            <ShoppingBag className="w-5 h-5 text-accent" />
            <h2 className="font-display font-bold">Order Summary</h2>
          </div>
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">Your cart is empty. <Link to="/" className="text-accent underline">Browse menu</Link></p>
          ) : (
            <div className="space-y-2">
              {items.map((it) => (
                <div key={it.product_id} className="flex items-center justify-between text-sm">
                  <span>{it.name} × {it.quantity}</span>
                  <span className="font-semibold">₹{it.price * it.quantity}</span>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-border pt-2 mt-2">
                <span className="text-muted-foreground">Delivery</span>
                <span className="text-emerald-400 font-semibold">FREE</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-lg">TOTAL</span>
                <span className="font-display font-extrabold text-2xl text-accent">₹{subtotal}</span>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <>
            {/* Customer details */}
            <div className="rounded-2xl border border-border bg-card/50 p-5 space-y-4">
              <h2 className="font-display font-bold">Your Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Rahul" />
                <Field label="Hostel Room Number" value={form.room} onChange={(v) => setForm({ ...form, room: v })} placeholder="B-214" />
              </div>
              <Field label="Phone Number" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="XXXXXXXXXX" type="tel" />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Order Notes (optional)</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Less sweet"
                  rows={2}
                  className="mt-1.5 w-full rounded-xl border border-input bg-background/60 px-4 py-2.5 text-sm focus:border-primary outline-none"
                />
              </div>
            </div>

            {/* Payment */}
            <div className="rounded-2xl border border-border bg-card/50 p-5 space-y-4">
              <div>
                <h2 className="font-display font-bold">Payment</h2>
                <p className="text-sm text-muted-foreground">Pay after delivery — no online payment needed.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {["UPI", "Cash"].map((m) => (
                  <button
                    key={m}
                    onClick={() => setPayment(m)}
                    className={`rounded-xl border px-4 py-3 text-center font-semibold transition ${
                      payment === m ? "border-accent bg-accent/15 text-accent" : "border-border hover:bg-secondary"
                    }`}
                  >
                    {m === "UPI" ? "UPI" : "Cash"}
                    <span className="block text-xs font-normal text-muted-foreground mt-0.5">After delivery</span>
                  </button>
                ))}
              </div>

              {payment === "UPI" && (
                <div>
                  <button
                    onClick={() => setShowQr((s) => !s)}
                    className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-secondary"
                  >
                    <QrCode className="w-4 h-4" /> {showQr ? "Hide UPI QR" : "Show UPI QR"}
                  </button>
                  {showQr && (
                    <div className="mt-4 rounded-xl border border-border bg-background/60 p-4 text-center">
                      {settings?.upi_qr_image ? (
                        <div className="mx-auto max-w-[220px] overflow-hidden rounded-xl">
                          <Image src={settings.upi_qr_image} alt="UPI QR" fittingType="fit" className="w-full" />
                        </div>
                      ) : (
                        <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-xl border border-dashed border-border text-muted-foreground text-sm">
                          QR not uploaded yet
                        </div>
                      )}
                      {settings?.upi_id && <p className="mt-3 font-mono text-sm text-accent">{settings.upi_id}</p>}
                      {settings?.payment_instructions && <p className="mt-2 text-xs text-muted-foreground">{settings.payment_instructions}</p>}
                    </div>
                  )}
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <button
              onClick={submit}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-4 font-bold text-primary-foreground hover:bg-primary/90 transition disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingBag className="w-5 h-5" />}
              {loading ? "Placing Order..." : `Place Order • ₹${subtotal}`}
            </button>

            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-3">Or order via WhatsApp</p>
              <a
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(buildWaMessage())}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 font-semibold text-black hover:opacity-90"
              >
                <MessageCircle className="w-4 h-4" /> Order on WhatsApp
              </a>
            </div>
          </>
        )}
      </div>

      {/* Sticky mobile checkout */}
      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 backdrop-blur-md px-4 py-3 sm:hidden">
          <button
            onClick={submit}
            disabled={loading}
            className="flex w-full items-center justify-between rounded-full bg-primary px-5 py-3.5 font-bold text-primary-foreground disabled:opacity-60"
          >
            <span className="flex items-center gap-2"><ShoppingBag className="w-4 h-4" /> Place Order</span>
            <span>₹{subtotal}</span>
          </button>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <label className="text-sm font-medium text-muted-foreground">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-xl border border-input bg-background/60 px-4 py-2.5 text-sm focus:border-primary outline-none"
      />
    </div>
  );
}