import React from "react";
import { Coffee, Snowflake, Heart, DoorOpen } from "lucide-react";

const items = [
  { icon: Coffee, title: "Freshly Made", text: "Made fresh for every order." },
  { icon: Snowflake, title: "Chilled & Refreshing", text: "Perfect for evenings, study sessions and late-night cravings." },
  { icon: Heart, title: "Pocket Friendly", text: "Great coffee without the café price." },
  { icon: DoorOpen, title: "Room Delivery", text: "Order from your room and we bring it directly to your door." },
];

export default function WhyCaffeineHolic() {
  return (
    <section className="max-w-5xl mx-auto px-5 mt-20" id="why">
      <div className="text-center mb-10">
        <p className="font-script text-2xl text-accent">why us</p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">Why Caffeine Holic</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((it) => (
          <div
            key={it.title}
            className="rounded-2xl border border-border bg-card/60 p-6 text-center hover:border-accent/50 hover:bg-card transition"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 border border-primary/30">
              <it.icon className="w-7 h-7 text-accent" />
            </div>
            <h3 className="font-display font-semibold text-lg">{it.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{it.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}