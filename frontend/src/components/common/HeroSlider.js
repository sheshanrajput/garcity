"use client";

import React, { useEffect, useCallback, useRef } from "react";
import Link from "next/link";

const defaultSlides = [
  {
    id: 1,
    title: "Shyam Swastik",
    sub_title: "Hathijan • ₹87 L+",
    desktop_image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80",
    mobile_image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
    button_text: "Explore",
    button_link: "/marketplace/property/shyam-swastik-hathijan-ahmedabad",
  },
  {
    id: 2,
    title: "Suvas Ananta",
    sub_title: "Kasindra • ₹1.44 Cr+",
    desktop_image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    mobile_image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
    button_text: "Explore",
    button_link: "/marketplace/property/suvas-ananta-kasindra-ahmedabad",
  },
  {
    id: 3,
    title: "Parkview H9",
    sub_title: "Ambawadi • ₹2.50 Cr+",
    desktop_image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80",
    mobile_image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80",
    button_text: "Explore",
    button_link: "/marketplace/property/parkview-h9-ambawadi-ahmedabad",
  },
  {
    id: 4,
    title: "Idlewoods Villas",
    sub_title: "Gandhinagar • ₹2.90 Cr+",
    desktop_image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
    mobile_image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=600&q=80",
    button_text: "Explore",
    button_link: "/marketplace/property/idlewoods-villas-dahegam-gandhinagar",
  },
  {
    id: 5,
    title: "Shilp Celesta",
    sub_title: "South Bopal • ₹94 L+",
    desktop_image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80",
    mobile_image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=600&q=80",
    button_text: "Explore",
    button_link: "/marketplace/property/shilp-celesta-bopal-ahmedabad",
  },
  {
    id: 6,
    title: "Aristo Crest",
    sub_title: "Sindhu Bhavan • ₹2.15 Cr+",
    desktop_image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80",
    mobile_image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
    button_text: "Explore",
    button_link: "/marketplace/property/aristo-crest-sindhu-bhavan-ahmedabad",
  },
];

function resolveImage(path) {
  return path || "";
}

// ── Hero card — drag-safe Link ────────────────────────────────────────────────
function HeroCard({ slide, priority = false, isDraggingRef }) {
  const handleClick = (e) => {
    if (isDraggingRef?.current) {
      e.preventDefault();
    }
  };

  return (
    <Link
      href={slide.button_link || "/marketplace"}
      onClick={handleClick}
      draggable={false}
      className="group relative flex-shrink-0 overflow-hidden rounded-xl block select-none w-full"
    >
      <picture className="w-full block h-[170px] sm:h-[185px] md:h-[200px] lg:h-[220px] bg-muted rounded-xl relative overflow-hidden">
        {slide.mobile_image && (
          <source
            media="(max-width: 767px)"
            srcSet={resolveImage(slide.mobile_image)}
          />
        )}
        <img
          src={resolveImage(slide.desktop_image || slide.mobile_image)}
          alt={slide.title || "Featured Property"}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none rounded-xl"
        />
      </picture>

      {(slide.title || slide.sub_title || slide.button_text) && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent rounded-xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 p-3 md:p-3.5 text-white pointer-events-none">
            {slide.sub_title && (
              <p className="text-[9px] font-semibold uppercase tracking-wider text-white/75 mb-0.5 truncate">
                {slide.sub_title}
              </p>
            )}
            {slide.title && (
              <h2 className="font-bold uppercase leading-tight tracking-tight text-xs sm:text-sm lg:text-base truncate">
                {slide.title}
              </h2>
            )}
            {slide.button_text && (
              <span className="inline-block mt-1.5 text-[9px] font-bold uppercase tracking-widest border-b border-white/80 pb-0.5 group-hover:border-white/40 transition-colors">
                {slide.button_text}
              </span>
            )}
          </div>
        </>
      )}
    </Link>
  );
}

// ── Main hero: 5 cards in desktop viewport, 2 cards in mobile viewport ────────
export default function HeroSlider({ slides: incomingSlides = [] }) {
  const slides = incomingSlides.length >= 1 ? incomingSlides : defaultSlides;

  const stripRef = useRef(null);
  const autoScrollRef = useRef(null);
  const isMouseDown = useRef(false);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startScrollLeft = useRef(0);
  const dragDistance = useRef(0);

  const stopAutoScroll = useCallback(() => {
    if (autoScrollRef.current) {
      clearInterval(autoScrollRef.current);
      autoScrollRef.current = null;
    }
  }, []);

  const startAutoScroll = useCallback(() => {
    stopAutoScroll();
    if (slides.length <= 5) return;
    autoScrollRef.current = setInterval(() => {
      if (document.hidden) return;
      const el = stripRef.current;
      if (!el) return;
      const firstCard = el.querySelector("a");
      const cardW = firstCard ? firstCard.offsetWidth : 220;
      const gap = 12;
      const step = cardW + gap;
      const maxScroll = el.scrollWidth - el.clientWidth;

      if (el.scrollLeft + step >= maxScroll - 2) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 4000);
  }, [stopAutoScroll, slides.length]);

  useEffect(() => {
    startAutoScroll();
    return () => stopAutoScroll();
  }, [startAutoScroll, stopAutoScroll]);

  const onMouseMove = useCallback((e) => {
    if (!isMouseDown.current) return;
    const el = stripRef.current;
    if (!el) return;

    const dx = e.clientX - startX.current;
    dragDistance.current = Math.abs(dx);

    if (dragDistance.current > 5) {
      isDragging.current = true;
      e.preventDefault();
      el.scrollLeft = startScrollLeft.current - dx;
    }
  }, []);

  const onMouseUp = useCallback(() => {
    if (!isMouseDown.current) return;
    isMouseDown.current = false;
    const el = stripRef.current;
    if (el) el.style.cursor = "grab";

    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);

    setTimeout(() => {
      isDragging.current = false;
    }, 0);

    startAutoScroll();
  }, [startAutoScroll, onMouseMove]);

  const onMouseDown = useCallback(
    (e) => {
      if (e.button !== 0) return;
      const el = stripRef.current;
      if (!el) return;

      isMouseDown.current = true;
      isDragging.current = false;
      dragDistance.current = 0;
      startX.current = e.clientX;
      startScrollLeft.current = el.scrollLeft;

      el.style.cursor = "grabbing";
      stopAutoScroll();

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    },
    [stopAutoScroll, onMouseMove, onMouseUp]
  );

  useEffect(() => {
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [onMouseMove, onMouseUp]);

  return (
    <section className="w-full bg-background py-2.5 md:py-3 select-none">
      {/* ── Desktop/Laptop: 5 cards side-by-side in one viewport ─────────────── */}
      <div className="hidden md:block px-4">
        <div
          ref={stripRef}
          onMouseDown={onMouseDown}
          onMouseEnter={stopAutoScroll}
          onMouseLeave={() => {
            if (!isMouseDown.current) startAutoScroll();
          }}
          className="flex gap-3 overflow-x-auto select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ cursor: "grab", WebkitOverflowScrolling: "touch" }}
        >
          {slides.map((slide, i) => (
            <div
              key={slide.id || i}
              className="flex-shrink-0"
              style={{ width: "calc((100% - 48px) / 5)" }}
            >
              <HeroCard slide={slide} priority={i < 5} isDraggingRef={isDragging} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Mobile: 2 cards side-by-side in one viewport ─────────────────────── */}
      <div className="md:hidden px-3">
        <div className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {slides.map((slide, i) => (
            <div
              key={slide.id || i}
              className="w-[calc(50%-5px)] shrink-0 snap-start"
            >
              <HeroCard slide={slide} priority={i < 2} isDraggingRef={isDragging} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
