import React from "react";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { useNavigate } from "react-router-dom";
import { Image } from "@/components/ui/image";

export default function CartDrawer({ open, onClose }) {
  const { items, setQty, remove, clear, subtotal, count } = useCart();
  const navigate = useNavigate();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-card border-l border-border shadow-2xl flex flex-col animate-in slide-in-from-right">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-accent" />
            <h2 className="font-display text-lg font-bold">Your Cart</h2>
            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-accent">{count}</span>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-secondary" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <ShoppingBag className="w-12 h-12 text-muted-foreground/40" />
            <p className="text-muted-foreground">Your cart is empty.</p>
            <button onClick={onClose} className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.map((it) => (
                <div key={it.product_id} className="flex gap-3 rounded-2xl border border-border bg-background/40 p-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                    <Image src={it.image_url} alt={it.name} fittingType="fill" className="h-full w-full" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-sm leading-tight">{it.name}</p>
                        <p className="text-xs text-muted-foreground">{it.size}</p>
                      </div>
                      <button onClick={() => remove(it.product_id)} className="text-muted-foreground hover:text-destructive" aria-label="Remove">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-border">
                        <button onClick={() => setQty(it.product_id, it.quantity - 1)} className="flex h-8 w-8 items-center justify-center" aria-label="Decrease">
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-semibold tabular-nums">{it.quantity}</span>
                        <button onClick={() => setQty(it.product_id, it.quantity + 1)} className="flex h-8 w-8 items-center justify-center" aria-label="Increase">
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="font-display font-bold text-accent">₹{it.price * it.quantity}</span>
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={clear} className="text-xs text-muted-foreground hover:text-destructive underline">
                Clear cart
              </button>
            </div>

            <div className="border-t border-border px-5 py-4 space-y-3">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Delivery</span>
                <span className="text-emerald-400 font-semibold">FREE</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold">TOTAL</span>
                <span className="font-display text-2xl font-extrabold text-accent">₹{subtotal}</span>
              </div>
              <button
                onClick={() => {
                  onClose();
                  navigate("/checkout");
                }}
                className="w-full rounded-full bg-primary py-3.5 text-center font-bold text-primary-foreground hover:bg-primary/90 transition"
              >
                Checkout • ₹{subtotal}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}