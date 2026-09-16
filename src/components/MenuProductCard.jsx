import React, { useState } from "react";
import { Plus, Minus, Star, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cartContext";
import { Image } from "@/components/ui/image";

export default function MenuProductCard({ product }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-[1.75rem] border bg-card/80 shadow-sm transition duration-300 ${
        product.is_signature
          ? "border-accent/50 shadow-lg shadow-accent/15 hover:shadow-xl hover:shadow-accent/25"
          : "border-border hover:border-accent/40 hover:shadow-lg"
      }`}
    >
      {product.is_signature && (
        <div className="absolute left-0 top-0 z-10 flex items-center gap-1.5 rounded-br-2xl bg-accent px-3.5 py-2 text-xs font-bold tracking-wide text-accent-foreground shadow-sm">
          <Star className="w-3.5 h-3.5 fill-accent-foreground" /> SIGNATURE
        </div>
      )}
      {product.is_available === false && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <span className="rounded-full bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground">
            Currently Unavailable
          </span>
        </div>
      )}
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Image
          src={product.image_url}
          alt={product.name}
          fittingType="fill"
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 right-3 z-10">
          <span className="rounded-full border border-border/60 bg-background/85 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur">
            {product.size}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-2xl font-bold leading-tight tracking-tight">{product.name}</h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{product.description}</p>
        {product.tags?.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {product.tags.map((t) => (
              <span
                key={t}
                className="rounded-full border border-accent/25 bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold text-accent"
              >
                {t}
              </span>
            ))}
          </div>
        )}
        <div className="mt-5 flex items-end justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-display font-extrabold text-accent">₹{product.price}</span>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <div className="flex items-center rounded-full border border-border bg-background/70">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex h-10 w-10 items-center justify-center rounded-l-full hover:bg-secondary transition"
              aria-label="Decrease"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-semibold tabular-nums">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(50, q + 1))}
              className="flex h-10 w-10 items-center justify-center rounded-r-full hover:bg-secondary transition"
              aria-label="Increase"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => add(product, qty)}
            disabled={product.is_available === false}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 transition disabled:opacity-40"
          >
            <ShoppingBag className="w-4 h-4" /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}