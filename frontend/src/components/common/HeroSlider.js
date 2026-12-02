"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";

const defaultSlides = [
  {
    id: 1,
    title: "Shyam Swastik",
    sub_title: "Hathijan, Ahmedabad • ₹87.01 L - 1.12 Cr",
    desktop_image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
    mobile_image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
    button_text: "Explore Property",
    button_link: "/marketplace/property/shyam-swastik-hathijan-ahmedabad",
  },
  {
    id: 2,
    title: "Suvas Ananta",
    sub_title: "Kasindra, Ahmedabad • ₹1.44 Cr - 2.07 Cr",
    desktop_image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    mobile_image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    button_text: "Explore Property",
    button_link: "/marketplace/property/suvas-ananta-kasindra-ahmedabad",
  },
  {
    id: 3,
    title: "Parkview H9",
    sub_title: "Ambawadi, Ahmedabad • ₹2.50 Cr - 3.40 Cr",
    desktop_image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    mobile_image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
    button_text: "Explore Property",
    button_link: "/marketplace/property/parkview-h9-ambawadi-ahmedabad",
  },
  {
    id: 4,
    title: "Idlewoods Luxury Villas",
    sub_title: "Sindhu Bhavan • ₹3.10 Cr - 4.50 Cr",
    desktop_image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    mobile_image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
    button_text: "Explore Property",
    button_link: "/marketplace/property/idlewoods-luxury-villas-ahmedabad",
  },
];

function resolveImage(path) {
  return path || "";
}

// ── Hero card — drag-safe Link ────────────────────────────────────────────────
function HeroCard({ slide, priority = false, isDraggingRef }) {
  const handleClick = (e) => {
    if (isDraggingRef.current) {
      e.preventDefault();
    }
  };

  return (
    <Link
      href={slide.button_link || "/marketplace"}
      onClick={handleClick}
      draggable={false}
      className="group relative flex-shrink-0 overflow-hidden rounded-2xl block select-none w-full"
    >
      <picture className="w-full block aspect-[4/5] md:aspect-auto md:h-[calc(100dvh-152px)] md:min-h-[340px] md:max-h-[580px] bg-muted rounded-2xl relative overflow-hidden">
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
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 pointer-events-none rounded-2xl"
        />
      </picture>

      {/* Overlay Text */}
      {(slide.title || slide.sub_title || slide.button_text) && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent rounded-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white pointer-events-none">
            {slide.sub_title && (
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/75 mb-1">
                {slide.sub_title}
              </p>
            )}
            {slide.title && (
              <h2 className="font-black uppercase leading-none tracking-tight text-lg md:text-xl lg:text-2xl">
                {slide.title}
              </h2>
            )}
            {slide.button_text && (
              <span className="inline-block mt-2.5 text-[10px] font-bold uppercase tracking-widest border-b border-white/80 pb-0.5 group-hover:border-white/40 transition-colors">
                {slide.button_text}
              </span>
            )}
          </div>
        </>
      )}
    </Link>
  );
}

// ── Main hero ─────────────────────────────────────────────────────────────────
export default function HeroSlider({ slides: incomingSlides = [] }) {
  const slides = incomingSlides.length >= 1 ? incomingSlides : defaultSlides;

  // Desktop drag-scroll refs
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
    if (slides.length <= 3) return;
    autoScrollRef.current = setInterval(() => {
      if (document.hidden) return;
      const el = stripRef.current;
      if (!el) return;
      const firstCard = el.querySelector("a");
      const cardW = firstCard ? firstCard.offsetWidth : 320;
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

  // Mobile Swipe index state
  const [activeIndex, setActiveIndex] = useState(0);

  const nextMobile = useCallback(() => {
    setActiveIndex((i) => (i + 1) % slides.length);
  }, [slides.length]);

  const prevMobile = useCallback(() => {
    setActiveIndex((i) => (i - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      if (!document.hidden) {
        nextMobile();
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [nextMobile, slides.length]);

  const touchStartX = useRef(0);
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextMobile();
      else prevMobile();
    }
  };

  return (
    <section className="w-full bg-background py-3 md:py-4 select-none">
      {/* ── Desktop/Laptop: drag-scrollable strip of 3 banners ───────────────── */}
      <div className="hidden md:block px-4">
        <style>{`
          .hero-strip { scrollbar-width: none; -ms-overflow-style: none; }
          .hero-strip::-webkit-scrollbar { display: none; }
          :root { --hero-card-w: calc(33.333vw - 16px); }
        `}</style>

        <div
          ref={stripRef}
          onMouseDown={onMouseDown}
          onMouseEnter={stopAutoScroll}
          onMouseLeave={() => {
            if (!isMouseDown.current) startAutoScroll();
          }}
          className="hero-strip flex gap-3 overflow-x-auto select-none"
          style={{ cursor: "grab", WebkitOverflowScrolling: "touch" }}
        >
          {slides.map((slide, i) => (
            <div
              key={slide.id || i}
              className="flex-shrink-0"
              style={{
                width: "var(--hero-card-w)",
                height: "auto",
              }}
            >
              <HeroCard slide={slide} priority={i === 0} isDraggingRef={isDragging} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Mobile: single-card carousel ─────────────────────────────────────── */}
      <div className="md:hidden px-4">
        <div
          className="relative overflow-hidden rounded-2xl"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {slides.map((slide, i) => {
            const isActive = i === activeIndex;

            return (
              <div
                key={slide.id || i}
                className={`transition-all duration-700 ease-in-out ${
                  isActive
                    ? "relative opacity-100 z-10 block"
                    : "absolute inset-0 opacity-0 z-0 pointer-events-none"
                }`}
              >
                <Link
                  href={slide.button_link || "/marketplace"}
                  draggable={false}
                  className="group relative block w-full"
                >
                  <picture className="w-full block aspect-[4/5] max-h-[calc(100dvh-195px)] bg-muted rounded-2xl relative overflow-hidden">
                    {slide.mobile_image && (
                      <source
                        media="(max-width: 767px)"
                        srcSet={resolveImage(slide.mobile_image)}
                      />
                    )}
                    <img
                      src={resolveImage(slide.desktop_image || slide.mobile_image)}
                      alt={slide.title || "Featured Property"}
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : "auto"}
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none rounded-2xl"
                    />
                  </picture>

                  {(slide.title || slide.sub_title || slide.button_text) && (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent pointer-events-none rounded-2xl" />
                      <div className="absolute bottom-0 left-0 right-0 p-5 pb-11 text-white pointer-events-none">
                        {slide.sub_title && (
                          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/75 mb-1">
                            {slide.sub_title}
                          </p>
                        )}
                        {slide.title && (
                          <h2 className="font-black uppercase leading-none tracking-tight text-2xl">
                            {slide.title}
                          </h2>
                        )}
                        {slide.button_text && (
                          <span className="inline-block mt-3 text-[11px] font-bold uppercase tracking-widest border-b border-white/80 pb-0.5">
                            {slide.button_text}
                          </span>
                        )}
                      </div>
                    </>
                  )}
                </Link>
              </div>
            );
          })}

          {/* Dots */}
          {slides.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={`rounded-full transition-all duration-300 ${
                    i === activeIndex ? "w-5 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/50"
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
