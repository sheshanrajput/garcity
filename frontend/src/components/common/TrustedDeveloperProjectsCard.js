"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";

const TRUSTED_PROJECTS = [
  {
    id: "td-parkview",
    slug: "parkview-h9-ambawadi-ahmedabad",
    title: "Parkview H9",
    developer: "Parkview Group",
    locality: "Ambawadi, Ahmedabad",
    price: "₹2.5 - 3.4 Cr",
    image:
      "https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "td-idlewoods",
    slug: "idlewoods-villas-dahegam-gandhinagar",
    title: "Idlewoods Villas",
    developer: "Gopi Buildspace",
    locality: "Dahegam, Gandhinagar",
    price: "₹2.9 - 4.3 Cr",
    image:
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "td-shilp",
    slug: "shilp-celesta-bopal-ahmedabad",
    title: "Shilp Celesta",
    developer: "Shilp Group",
    locality: "South Bopal, Ahmedabad",
    price: "₹94.5 L - 1.28 Cr",
    image:
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "td-aristo",
    slug: "aristo-crest-sindhu-bhavan-ahmedabad",
    title: "Aristo Crest",
    developer: "Aristo Builders",
    locality: "Sindhu Bhavan, Ahmedabad",
    price: "₹2.15 - 2.95 Cr",
    image:
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "td-suvas",
    slug: "suvas-ananta-kasindra-ahmedabad",
    title: "Suvas Ananta",
    developer: "Suvas Brickton",
    locality: "Kasindra, Ahmedabad",
    price: "₹1.44 - 2.07 Cr",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "td-verve",
    slug: "verve-greens-shela-ahmedabad",
    title: "Verve Greens",
    developer: "Gala Infra",
    locality: "Shela, Ahmedabad",
    price: "₹78 - 96 L",
    image:
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=600&q=80",
  },
];

export default function TrustedDeveloperProjectsCard() {
  const stripRef = useRef(null);
  const [paused, setPaused] = useState(false);

  const scrollByCard = (dir) => {
    const el = stripRef.current;
    if (!el) return;
    const step = Math.max(150, Math.floor(el.clientWidth * 0.52));
    if (dir > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
      el.scrollTo({ left: 0, behavior: "smooth" });
    } else if (dir < 0 && el.scrollLeft <= 4) {
      el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    } else {
      el.scrollBy({ left: dir * step, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      scrollByCard(1);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <Card
      className="p-3.5 space-y-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      {/* Heading Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <ShieldCheck className="w-4 h-4 shrink-0 text-[#4F46E5] dark:text-[#A78BFA]" />
          <h3 className="text-xs font-bold text-card-foreground truncate">
            Projects by trusted developers
          </h3>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous developer project"
            className="h-6 w-6 rounded-full border border-border bg-background hover:border-[#A78BFA] flex items-center justify-center text-foreground cursor-pointer transition"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next developer project"
            className="h-6 w-6 rounded-full border border-border bg-background hover:border-[#A78BFA] flex items-center justify-center text-foreground cursor-pointer transition"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Project Strip */}
      <div
        ref={stripRef}
        className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TRUSTED_PROJECTS.map((proj) => (
          <Link
            key={proj.id}
            href={`/marketplace/property/${proj.slug}`}
            className="group w-[48%] min-w-[146px] shrink-0 snap-start block rounded-xl overflow-hidden border border-border bg-muted/40 hover:border-[#A78BFA] transition"
          >
            <div className="relative h-24 overflow-hidden">
              <img
                src={proj.image}
                alt={proj.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-1.5 right-1.5 text-[9px] font-bold bg-[#09090B]/80 text-white px-1.5 py-0.5 rounded">
                Ad
              </span>
              <span className="absolute bottom-1.5 left-1.5 text-[10px] font-bold bg-[#09090B]/80 text-white px-1.5 py-0.5 rounded tabular-nums">
                {proj.price}
              </span>
            </div>
            <div className="p-2">
              <div className="text-xs font-bold text-card-foreground truncate">
                {proj.title}
              </div>
              <div className="text-[10px] text-muted-foreground truncate">
                {proj.locality}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </Card>
  );
}
