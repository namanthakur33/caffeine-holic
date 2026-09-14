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
    <section className="max-w-5xl mx-auto px-5 mt-16" id="why">
      <div className="rounded-[1.875rem] bg-primary p-8 sm:p-11 shadow-lg shadow-primary/20">
        <div className="text-center mb-8">
          <p className="font-script text-2xl text-primary-foreground/80">why us</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1 text-primary-foreground">Why Caffeine Holic</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((it) => (
            <div
              key={it.title}
              className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-5 text-center transition hover:bg-primary-foreground/10"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 border border-accent/30">
                <it.icon className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-display font-semibold text-primary-foreground">{it.title}</h3>
              <p className="mt-1.5 text-sm text-primary-foreground/70">{it.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}