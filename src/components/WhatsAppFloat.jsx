import React from "react";
import { MessageCircle } from "lucide-react";

export default function WhatsAppFloat({ settings }) {
  const waNumber = (settings?.whatsapp_customer_number || "+91 8299378427").replace(/\D/g, "");
  return (
    <a
      href={`https://wa.me/${waNumber}?text=${encodeURIComponent("Hi Caffeine Holic! ☕ I'd like to place an order.")}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg shadow-[#25D366]/30 hover:scale-105 transition"
    >
      <MessageCircle className="w-7 h-7 text-black" />
    </a>
  );
}