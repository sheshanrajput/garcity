"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Phone,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
  Star,
  Award,
  Check,
  Copy,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const RECOMMENDED_SELLERS = [
  {
    id: "seller-shivalik",
    name: "Shivalik Realty Desk",
    initials: "SR",
    role: "Direct Builder",
    experience: "14 Yrs",
    listings: 68,
    rating: "4.9",
    responseRate: "99%",
    localities: ["Bodakdev", "SG Highway"],
    phone: "+91 98250 41209",
    bannerClass: "from-[#4F46E5] to-[#6366F1]",
    avatarBg: "bg-white text-[#4F46E5]",
  },
  {
    id: "seller-suvas",
    name: "Suvas Brickton LLP",
    initials: "SB",
    role: "Luxury Villa Expert",
    experience: "9 Yrs",
    listings: 42,
    rating: "4.8",
    responseRate: "97%",
    localities: ["Kasindra", "Bopal"],
    phone: "+91 98795 11840",
    bannerClass: "from-[#0F172A] to-[#334155]",
    avatarBg: "bg-amber-400 text-slate-950",
  },
  {
    id: "seller-parkview",
    name: "Parkview Advisors",
    initials: "PA",
    role: "RERA Certified",
    experience: "11 Yrs",
    listings: 104,
    rating: "4.9",
    responseRate: "98%",
    localities: ["Ambawadi", "Navrangpura"],
    phone: "+91 99099 73521",
    bannerClass: "from-[#7C3AED] to-[#A78BFA]",
    avatarBg: "bg-white text-[#7C3AED]",
  },
  {
    id: "seller-gopi",
    name: "Gopi Buildspace",
    initials: "GB",
    role: "Estate Specialist",
    experience: "7 Yrs",
    listings: 53,
    rating: "4.8",
    responseRate: "96%",
    localities: ["Dahegam", "GIFT City"],
    phone: "+91 97260 88412",
    bannerClass: "from-[#059669] to-[#10B981]",
    avatarBg: "bg-white text-[#059669]",
  },
  {
    id: "seller-shyam",
    name: "Shyam Infra Group",
    initials: "SI",
    role: "Locality Expert",
    experience: "16 Yrs",
    listings: 89,
    rating: "4.9",
    responseRate: "99%",
    localities: ["Hathijan", "Nikol"],
    phone: "+91 98240 65190",
    bannerClass: "from-[#B45309] to-[#D97706]",
    avatarBg: "bg-white text-[#B45309]",
  },
];

export default function RecommendedSellersSection({ city = "Ahmedabad" }) {
  const stripRef = useRef(null);
  const [revealedIds, setRevealedIds] = useState([]);
  const [copiedId, setCopiedId] = useState(null);

  const scrollStrip = (dir) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 300, behavior: "smooth" });
  };

  const toggleReveal = (id) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleCopy = (id, phone) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(phone).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section aria-labelledby="recommended-sellers-heading">
      <Card className="p-4 sm:p-5 bg-card border-border">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="recommended-sellers-heading"
                className="text-base sm:text-lg font-bold text-card-foreground tracking-tight"
              >
                Recommended Sellers
              </h2>
              <p className="text-xs text-muted-foreground">
                Verified partners with complete knowledge about {city === "ALL" ? "Gujarat" : city} localities
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label="Scroll sellers left"
              className="h-8 w-8 rounded-full border border-border bg-background hover:border-[#A78BFA] flex items-center justify-center text-foreground cursor-pointer transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label="Scroll sellers right"
              className="h-8 w-8 rounded-full border border-border bg-background hover:border-[#A78BFA] flex items-center justify-center text-foreground cursor-pointer transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Seller Cards Strip */}
        <div
          ref={stripRef}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1"
        >
          {RECOMMENDED_SELLERS.map((seller) => {
            const isRevealed = revealedIds.includes(seller.id);
            const isCopied = copiedId === seller.id;

            return (
              <div
                key={seller.id}
                className="w-[265px] sm:w-[285px] shrink-0 snap-start rounded-2xl border border-border bg-background/60 dark:bg-muted/30 overflow-hidden hover:border-[#A78BFA] transition-colors flex flex-col justify-between"
              >
                <div>
                  {/* Branded Gradient Header */}
                  <div
                    className={`bg-gradient-to-r ${seller.bannerClass} px-3.5 py-3 flex items-center justify-between gap-2 text-white`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`h-9 w-9 rounded-xl ${seller.avatarBg} text-xs font-extrabold flex items-center justify-center shrink-0 shadow-xs`}
                      >
                        {seller.initials}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/agents/${seller.id}`}
                          className="flex items-center gap-1 hover:underline"
                        >
                          <span className="text-xs font-bold truncate">{seller.name}</span>
                          <BadgeCheck className="w-3.5 h-3.5 shrink-0 text-white/90" />
                        </Link>
                        <div className="text-[10px] text-white/80 truncate">{seller.role}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-black/25 text-[10px] font-bold shrink-0">
                      <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                      <span>{seller.rating}</span>
                    </div>
                  </div>

                  {/* Stats Row */}
                  <div className="px-3.5 pt-3 pb-2.5 grid grid-cols-3 gap-2 text-center border-b border-border/70">
                    <div>
                      <div className="text-xs font-bold text-card-foreground tabular-nums">
                        {seller.experience}
                      </div>
                      <div className="text-[10px] text-muted-foreground">Experience</div>
                    </div>
                    <div className="border-x border-border/70">
                      <div className="text-xs font-bold text-card-foreground tabular-nums">
                        {seller.listings}
                      </div>
                      <div className="text-[10px] text-muted-foreground">Listings</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {seller.responseRate}
                      </div>
                      <div className="text-[10px] text-muted-foreground">Response</div>
                    </div>
                  </div>

                  {/* Locality Chips */}
                  <div className="px-3.5 py-2.5 flex flex-wrap gap-1.5">
                    {seller.localities.map((loc) => (
                      <Badge
                        key={loc}
                        variant="secondary"
                        className="text-[10px] font-medium px-2 py-0.5"
                      >
                        {loc}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <div className="px-3.5 pb-3.5 pt-1">
                  {isRevealed ? (
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" className="flex-1 text-xs" asChild>
                        <a href={`tel:${seller.phone.replace(/\s+/g, "")}`}>
                          <Phone className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{seller.phone}</span>
                        </a>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => handleCopy(seller.id, seller.phone)}
                        title="Copy phone number"
                        className="h-8 w-8 shrink-0"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => toggleReveal(seller.id)}
                      className="w-full border-[#4F46E5]/40 dark:border-[#A78BFA]/40 text-[#4F46E5] dark:text-[#A78BFA] hover:bg-secondary"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Show Contact</span>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
