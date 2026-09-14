import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Coffee, ShoppingBag, Clock, LayoutDashboard } from "lucide-react";
import { useSettings, useHours, useProducts } from "@/lib/useBusinessData";
import { useCart } from "@/lib/cartContext";
import { isBeforeGrandOpening, formatTime } from "@/lib/hours";
import Countdown from "@/components/Countdown";
import OpenStatusBadge from "@/components/OpenStatusBadge";
import MenuProductCard from "@/components/MenuProductCard";
import WhyCaffeineHolic from "@/components/WhyCaffeineHolic";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import CartDrawer from "@/components/CartDrawer";
import StickyCartBar from "@/components/StickyCartBar";
import { Image } from "@/components/ui/image";

const HERO_IMG = "https://media.base44.com/images/public/6aa2937c3e826af7ada64171/68205acea_generated_image.png";

export default function Home() {
  const { data: settings } = useSettings();
  const { data: hours } = useHours();
  const { data: products, isLoading } = useProducts();
  const { count } = useCart();
  const { user } = useAuth();
  const [cartOpen, setCartOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  const navigate = useNavigate();

  const beforeOpening = isBeforeGrandOpening(settings);
  const showOpenNow = !beforeOpening || opened;

  const scrollToMenu = () => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="min-h-screen bg-grain">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coffee className="w-6 h-6 text-accent" />
            <span className="font-display text-lg font-bold tracking-tight">CAFFEINE HOLIC</span>
          </div>
          <div className="flex items-center gap-3">
            {user?.role === "admin" && (
              <Link to="/admin" className="hidden sm:flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent hover:bg-accent/20">
                <LayoutDashboard className="w-3.5 h-3.5" /> Admin
              </Link>
            )}
            <button onClick={scrollToMenu} className="hidden sm:block text-sm font-medium text-muted-foreground hover:text-foreground">
              View Menu
            </button>
            <button
              onClick={() => setCartOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border hover:bg-secondary"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-bold text-background">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-5 pt-10 pb-6 sm:pt-16">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div className="animate-rise">
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-bold tracking-wide text-accent">
                <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                GRAND OPENING • 12 SEPTEMBER • 5 PM
              </div>
              <h1 className="mt-5 font-display text-5xl sm:text-7xl font-extrabold leading-[0.95] tracking-tight">
                COLD COFFEE.
                <br />
                <span className="text-accent">BETTER DAYS.</span>
              </h1>
              <p className="mt-3 font-script text-3xl text-accent/90">Cold. Creamy. Caffeinated.</p>
              <p className="mt-4 max-w-md text-muted-foreground">
                Freshly made cold coffee, delivered straight to your hostel room.
              </p>

              {beforeOpening && !opened ? (
                <div className="mt-6">
                  <p className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Clock className="w-4 h-4" /> Launching in
                  </p>
                  <Countdown targetIso={settings?.grand_opening_iso} onDone={() => setOpened(true)} />
                </div>
              ) : (
                <div className="mt-6">
                  <OpenStatusBadge settings={settings} hours={hours} />
                </div>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate("/checkout")}
                  className="rounded-full bg-primary px-7 py-3.5 font-bold text-primary-foreground hover:bg-primary/90 transition"
                >
                  Order Now
                </button>
                <button
                  onClick={scrollToMenu}
                  className="rounded-full border border-border px-7 py-3.5 font-bold hover:bg-secondary transition"
                >
                  View Menu
                </button>
              </div>
            </div>

            <div className="relative animate-rise">
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-border shadow-xl shadow-primary/20 animate-drift">
                <Image src={HERO_IMG} alt="Premium cold coffee" fittingType="fill" className="h-full w-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/30 to-transparent" />
              </div>
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-accent/40 bg-card/90 px-5 py-2 backdrop-blur">
                <span className="font-script text-xl text-accent">Sip. Chill. Repeat.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showOpenNow && !beforeOpening && (
        <div className="max-w-5xl mx-auto px-5 mt-2">
          <div className="rounded-2xl border border-accent/40 bg-accent/10 px-5 py-3 text-center">
            <span className="font-display font-bold text-primary">WE'RE OPEN! ☕</span>
            <span className="ml-2 text-sm text-muted-foreground">Orders are now available.</span>
          </div>
        </div>
      )}

      {/* Menu */}
      <section className="max-w-5xl mx-auto px-5 mt-16" id="menu">
        <div className="rounded-[2rem] border border-border bg-card/40 p-6 sm:p-9 shadow-sm">
        <div className="text-center mb-10">
          <p className="font-script text-2xl text-accent">the menu</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">Cold Coffee, Done Right</h2>
          <p className="mt-2 text-sm text-muted-foreground">Free room delivery • Pay after delivery</p>
        </div>
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl border border-border bg-card/40" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {products?.filter((p) => p.is_available).map((p) => (
              <MenuProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
        </div>
      </section>

      <WhyCaffeineHolic />

      {/* Business hours */}
      {hours?.length > 0 && (
        <section className="max-w-3xl mx-auto px-5 mt-16">
          <div className="text-center mb-6">
            <p className="font-script text-2xl text-accent">when we brew</p>
            <h2 className="font-display text-3xl font-bold mt-1">Business Hours</h2>
          </div>
          <div className="rounded-2xl border border-border bg-card/50 divide-y divide-border">
            {hours.map((h) => (
              <div key={h.id} className="flex items-center justify-between px-5 py-3">
                <span className="font-medium">{h.day}</span>
                <span className="text-sm text-muted-foreground">
                  {h.is_open ? `${formatTime(h.open_time)} – ${formatTime(h.close_time)}` : "Closed"}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <Footer settings={settings} />
      <WhatsAppFloat settings={settings} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <StickyCartBar onOpenCart={() => setCartOpen(true)} />
    </div>
  );
}