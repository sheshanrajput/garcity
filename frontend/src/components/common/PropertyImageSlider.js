"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function PropertyImageSlider({
  images = [],
  title = "Property",
  zeroBrokerage = false,
  sponsored = false,
}) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const list = images.length > 0 ? images : [];

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || list.length <= 1) return;
    const firstSlide = el.firstElementChild;
    const slideW = firstSlide ? firstSlide.offsetWidth + 4 : el.clientWidth * 0.78;
    const idx = Math.min(
      list.length - 1,
      Math.max(0, Math.round(el.scrollLeft / slideW))
    );
    setActiveIndex(idx);
  };

  const scrollToSlide = (nextIdx) => {
    const el = trackRef.current;
    if (!el || list.length <= 1) return;
    const clamped = Math.max(0, Math.min(list.length - 1, nextIdx));
    const firstSlide = el.firstElementChild;
    const slideW = firstSlide ? firstSlide.offsetWidth + 4 : el.clientWidth * 0.78;
    el.scrollTo({ left: clamped * slideW, behavior: "smooth" });
    setActiveIndex(clamped);
  };

  return (
    <div className="group/slider relative w-full h-52 sm:h-full min-h-[210px] bg-muted overflow-hidden select-none">
      {/* Horizontal Snap-Scrollable Multi-Image Strip (peek of next image) */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex gap-1 h-full w-full overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {list.map((src, idx) => (
          <div
            key={`${src}-${idx}`}
            className={`${
              list.length > 1 ? "w-[78%]" : "w-full"
            } shrink-0 snap-start h-full relative overflow-hidden bg-muted`}
          >
            <img
              src={src}
              alt={`${title} - view ${idx + 1}`}
              loading={idx === 0 ? "eager" : "lazy"}
              className="w-full h-full object-cover"
              draggable={false}
            />
          </div>
        ))}
      </div>

      {/* Desktop Prev / Next Controls */}
      {list.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              scrollToSlide(activeIndex === 0 ? list.length - 1 : activeIndex - 1);
            }}
            aria-label="Previous property image"
            className="hidden sm:flex opacity-0 group-hover/slider:opacity-100 transition-opacity absolute left-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/65 hover:bg-black/85 text-white items-center justify-center shadow cursor-pointer z-10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              scrollToSlide(activeIndex === list.length - 1 ? 0 : activeIndex + 1);
            }}
            aria-label="Next property image"
            className="hidden sm:flex opacity-0 group-hover/slider:opacity-100 transition-opacity absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black/65 hover:bg-black/85 text-white items-center justify-center shadow cursor-pointer z-10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Bottom-Left Status Badge */}
      {zeroBrokerage && (
        <div className="absolute bottom-2.5 left-2.5 z-10 pointer-events-none">
          <Badge variant="default" className="shadow-sm">
            Zero Brokerage
          </Badge>
        </div>
      )}
      {!zeroBrokerage && sponsored && (
        <div className="absolute bottom-2.5 left-2.5 z-10 pointer-events-none">
          <Badge variant="slate" className="shadow-sm">
            Sponsored
          </Badge>
        </div>
      )}

      {/* Bottom-Right Counter Pill (e.g. 1/5) */}
      {list.length > 1 && (
        <div className="absolute bottom-2.5 right-2.5 z-10 px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-bold tabular-nums pointer-events-none">
          {activeIndex + 1}/{list.length}
        </div>
      )}
    </div>
  );
}
