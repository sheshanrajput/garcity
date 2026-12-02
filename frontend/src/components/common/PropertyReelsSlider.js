"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Volume2,
  VolumeX,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const DEMO_REELS = [
  {
    id: "reel-shyam",
    creator: "Shyam Group",
    tag: "GarCity Verified",
    avatar: "SG",
    title: "3 BHK Apartments",
    project: "Shyam Swastik • Hathijan",
    price: "₹87.01 L - 1.12 Cr",
    slug: "shyam-swastik-hathijan-ahmedabad",
    poster:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=700&q=80",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    duration: "0:38",
  },
  {
    id: "reel-suvas",
    creator: "Suvas Brickton",
    tag: "Zero Brokerage",
    avatar: "SB",
    title: "4 BHK Luxury Villa",
    project: "Suvas Ananta • Kasindra",
    price: "₹1.44 Cr - 2.07 Cr",
    slug: "suvas-ananta-kasindra-ahmedabad",
    poster:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=700&q=80",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    duration: "0:45",
  },
  {
    id: "reel-parkview",
    creator: "Parkview Group",
    tag: "Ready to Move",
    avatar: "PG",
    title: "4 BHK Ultra-Luxury",
    project: "Parkview H9 • Ambawadi",
    price: "₹2.50 Cr - 3.40 Cr",
    slug: "parkview-h9-ambawadi-ahmedabad",
    poster:
      "https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=700&q=80",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    duration: "0:52",
  },
  {
    id: "reel-idlewoods",
    creator: "Gopi Buildspace",
    tag: "GarCity Ultra",
    avatar: "GB",
    title: "5 BHK Estate Villa",
    project: "Idlewoods • Gandhinagar",
    price: "₹2.90 Cr - 4.30 Cr",
    slug: "idlewoods-villas-dahegam-gandhinagar",
    poster:
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=700&q=80",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4",
    duration: "1:04",
  },
  {
    id: "reel-bodakdev",
    creator: "Shivalik Group",
    tag: "Sky Penthouse",
    avatar: "SR",
    title: "4 BHK Penthouse",
    project: "Bodakdev Sky • Ahmedabad",
    price: "₹1.35 L / month",
    slug: "4-bhk-ultra-luxury-penthouse-bodakdev",
    poster:
      "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=700&q=80",
    videoUrl:
      "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
    duration: "0:41",
  },
];

export default function PropertyReelsSlider({ city = "Ahmedabad" }) {
  const stripRef = useRef(null);
  const [activeReelIdx, setActiveReelIdx] = useState(null);
  const [muted, setMuted] = useState(true);

  const scrollStrip = (dir) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 240, behavior: "smooth" });
  };

  const activeReel = activeReelIdx !== null ? DEMO_REELS[activeReelIdx] : null;

  return (
    <>
      <Card
        id="garcity-shorts"
        className="relative overflow-hidden p-4 sm:p-5 bg-card border-border"
      >
        {/* Subtle Decorative Top-Right Rings */}
        <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full border-[14px] border-[#4F46E5]/5 dark:border-[#A78BFA]/10" />
        <div className="pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full border-[10px] border-[#A78BFA]/10" />

        {/* Header Row */}
        <div className="flex items-center justify-between gap-3 mb-3.5 relative z-10">
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-base sm:text-lg font-bold text-card-foreground tracking-tight">
                GarCity Shorts
              </h3>
              <Sparkles className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
            </div>
            <p className="text-xs text-muted-foreground">
              The best walkthrough reels in {city === "ALL" ? "Gujarat" : city}
            </p>
          </div>

          {/* Desktop Scroll Arrows */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label="Scroll reels left"
              className="h-8 w-8 rounded-full border border-border bg-background hover:border-[#A78BFA] flex items-center justify-center text-foreground cursor-pointer transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label="Scroll reels right"
              className="h-8 w-8 rounded-full border border-border bg-background hover:border-[#A78BFA] flex items-center justify-center text-foreground cursor-pointer transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Reel Strip */}
        <div
          ref={stripRef}
          className="flex gap-3 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1 relative z-10"
        >
          {DEMO_REELS.map((reel, idx) => (
            <button
              key={reel.id}
              type="button"
              onClick={() => setActiveReelIdx(idx)}
              className="group relative w-[152px] sm:w-[172px] aspect-[9/16] rounded-2xl overflow-hidden shrink-0 snap-start bg-muted text-left cursor-pointer border border-border/60 shadow-xs"
            >
              <img
                src={reel.poster}
                alt={reel.project}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Top & Bottom Gradients */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/15 to-black/85 pointer-events-none" />

              {/* Top Creator Row */}
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center gap-2 pointer-events-none">
                <div className="h-7 w-7 rounded-full bg-white text-[#4F46E5] text-[10px] font-bold flex items-center justify-center shrink-0 border border-white/60 shadow-xs">
                  {reel.avatar}
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-white truncate leading-tight">
                    {reel.creator}
                  </div>
                  <div className="text-[9px] text-white/75 truncate leading-tight">
                    {reel.tag}
                  </div>
                </div>
              </div>

              {/* Center Play Button */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="h-10 w-10 rounded-full bg-black/55 backdrop-blur-xs border border-white/25 text-white flex items-center justify-center group-hover:scale-110 group-hover:bg-[#4F46E5] transition-all shadow-md">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </div>
              </div>

              {/* Bottom Info */}
              <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white pointer-events-none space-y-0.5">
                <div className="text-xs font-bold leading-tight truncate">
                  {reel.title}
                </div>
                <div className="text-[10px] text-white/80 truncate">
                  {reel.project}
                </div>
              </div>
            </button>
          ))}
        </div>
      </Card>

      {/* Interactive Reel Player Modal */}
      {activeReel && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-[360px] aspect-[9/16] max-h-[88vh] rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl">
            <video
              key={activeReel.id}
              src={activeReel.videoUrl}
              poster={activeReel.poster}
              autoPlay
              loop
              playsInline
              muted={muted}
              className="w-full h-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/85 pointer-events-none" />

            {/* Top Controls */}
            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
              <div className="flex items-center gap-2 min-w-0">
                <div className="h-8 w-8 rounded-full bg-white text-[#4F46E5] text-xs font-bold flex items-center justify-center shrink-0">
                  {activeReel.avatar}
                </div>
                <div className="min-w-0 text-white">
                  <div className="text-xs font-bold truncate">{activeReel.creator}</div>
                  <Badge variant="default" className="text-[9px] px-1.5 py-0">
                    {activeReel.tag}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="h-8 w-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReelIdx(null)}
                  aria-label="Close reel"
                  className="h-8 w-8 rounded-full bg-black/55 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Prev / Next Reel Arrows */}
            <button
              type="button"
              onClick={() =>
                setActiveReelIdx((prev) => (prev - 1 + DEMO_REELS.length) % DEMO_REELS.length)
              }
              aria-label="Previous reel"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer z-10"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveReelIdx((prev) => (prev + 1) % DEMO_REELS.length)}
              aria-label="Next reel"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer z-10"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Bottom Property CTA */}
            <div className="absolute bottom-4 left-4 right-4 text-white space-y-2.5 z-10">
              <div>
                <div className="text-sm font-bold">{activeReel.title}</div>
                <div className="flex items-center gap-1 text-xs text-white/80">
                  <MapPin className="w-3.5 h-3.5 text-[#A78BFA]" />
                  <span>{activeReel.project}</span>
                </div>
                <div className="text-sm font-bold text-[#A78BFA] mt-0.5 tabular-nums">
                  {activeReel.price}
                </div>
              </div>
              <Button size="sm" className="w-full" asChild>
                <Link href={`/marketplace/property/${activeReel.slug}`}>
                  <span>Explore Property</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
