import React from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cartContext";

export default function StickyCartBar({ onOpenCart }) {
  const { count, subtotal, items } = useCart();
  if (count === 0) return null;
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 backdrop-blur-md px-4 py-3 sm:hidden">
      <button
        onClick={onOpenCart}
        className="flex w-full items-center justify-between rounded-full bg-primary px-5 py-3 text-primary-foreground"
      >
        <span className="flex items-center gap-2 font-semibold">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-foreground/20 text-sm">
            {count}
          </span>
          <ShoppingBag className="w-4 h-4" />
          View Cart
        </span>
        <span className="font-display font-bold">₹{subtotal}</span>
      </button>
    </div>
  );
}