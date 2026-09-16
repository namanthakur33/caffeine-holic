import React from "react";
import { Link } from "react-router-dom";
import { Coffee, MessageCircle, Lock } from "lucide-react";

export default function Footer({ settings }) {
  const waNumber = (settings?.whatsapp_customer_number || "+91 8299378427").replace(/\D/g, "");
  return (
    <footer className="relative mt-24 border-t border-border/60 bg-card/40">
      <div className="max-w-5xl mx-auto px-5 py-12 text-center">
        <div className="flex items-center justify-center gap-2">
          <Coffee className="w-6 h-6 text-accent" />
          <span className="font-display text-2xl font-bold tracking-tight">{settings?.brand_name || "CAFFEINE HOLIC"}</span>
        </div>
        <p className="mt-2 font-script text-2xl text-accent">{settings?.tagline || "Sip. Chill. Repeat."}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          Fresh cold coffee • Free room delivery
        </p>
        <a
          href={`https://wa.me/${waNumber}?text=${encodeURIComponent("Hi Caffeine Holic! ☕ I'd like to order cold coffee.")}`}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-black hover:opacity-90 transition"
        >
          <MessageCircle className="w-4 h-4" />
          Order on WhatsApp
        </a>
        <p className="mt-5 text-xs text-muted-foreground">
          Customer WhatsApp: {settings?.whatsapp_customer_number || "+91 8299378427"}
        </p>

        <div className="mt-6 flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <Link to="/track" className="hover:text-foreground transition">Track Order</Link>
          <span className="text-border">•</span>
          <Link to="/admin" className="inline-flex items-center gap-1 hover:text-foreground transition">
            <Lock className="w-3 h-3" /> Admin Login
          </Link>
        </div>

        <p className="mt-6 text-xs text-muted-foreground/70">
          © {new Date().getFullYear()} Caffeine Holic. Made with ❤️ and a lot of caffeine.
        </p>
      </div>
    </footer>
  );
}