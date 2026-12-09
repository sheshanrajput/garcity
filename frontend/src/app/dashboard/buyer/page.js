"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Home,
  Search,
  ChevronDown,
  Heart,
  MapPin,
  BedDouble,
  Maximize2,
  BadgeCheck,
  Phone,
  Sun,
  Moon,
  User,
  X,
  ArrowRight,
  SlidersHorizontal,
  Building2,
  Scale,
  Receipt,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Menu,
  PlayCircle,
  MessageSquare,
  BellRing,
  LocateFixed,
  TrendingUp,
  Calculator,
  History,
} from "lucide-react";
import { useTheme } from "@/components/common/ThemeProvider";
import GarCityLogo from "@/components/common/GarCityLogo";
import HeroSlider from "@/components/common/HeroSlider";
import PropertyImageSlider from "@/components/common/PropertyImageSlider";
import PropertyReelsSlider from "@/components/common/PropertyReelsSlider";
import BuyerFaqSection from "@/components/common/BuyerFaqSection";
import RecommendedSellersSection from "@/components/common/RecommendedSellersSection";
import TrustedDeveloperProjectsCard from "@/components/common/TrustedDeveloperProjectsCard";
import GarCityChatDrawer from "@/components/common/GarCityChatDrawer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const GUJARAT_CITIES = [
  { name: "Ahmedabad", state: "Gujarat", tag: "AUDA" },
  { name: "Gandhinagar", state: "Gujarat", tag: "GUDA" },
  { name: "Surat", state: "Gujarat", tag: "SUDA" },
  { name: "Vadodara", state: "Gujarat", tag: "VUDA" },
  { name: "Rajkot", state: "Gujarat", tag: "RUDA" },
  { name: "Bhavnagar", state: "Gujarat", tag: "Saurashtra" },
];

const DEMO_PROPERTIES = [
  {
    id: "prop-shyam",
    slug: "shyam-swastik-hathijan-ahmedabad",
    title: "Shyam Swastik",
    builder: "Shyam Group",
    city: "Ahmedabad",
    locality: "Hathijan, Ahmedabad",
    purpose: "BUY",
    bhk: 3,
    config: "3, 4 BHK Apartments",
    priceDisplay: "₹87.01 L - 1.12 Cr",
    rawPrice: 8701000,
    avgPrice: "₹7.77 K/sq.ft",
    possession: "Dec 2026",
    sponsored: true,
    zeroBrokerage: false,
    verified: true,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    id: "prop-suvas",
    slug: "suvas-ananta-kasindra-ahmedabad",
    title: "Suvas Ananta",
    builder: "Suvas Brickton Projects LLP",
    city: "Ahmedabad",
    locality: "Kasindra, Ahmedabad",
    purpose: "BUY",
    bhk: 4,
    config: "4 BHK Villa",
    priceDisplay: "₹1.44 Cr - 2.07 Cr",
    rawPrice: 14400000,
    avgPrice: "₹39.06 K - ₹66.66 K/sq.yd",
    possession: "Mar 2028",
    sponsored: false,
    zeroBrokerage: true,
    verified: true,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    id: "prop-parkview",
    slug: "parkview-h9-ambawadi-ahmedabad",
    title: "Parkview H9",
    builder: "Parkview Group",
    city: "Ahmedabad",
    locality: "Ambawadi, Ahmedabad",
    purpose: "BUY",
    bhk: 4,
    config: "4 BHK Ultra-Luxury",
    priceDisplay: "₹2.50 Cr - 3.40 Cr",
    rawPrice: 25000000,
    avgPrice: "₹9.25 K/sq.ft",
    possession: "Ready to Move",
    sponsored: false,
    zeroBrokerage: true,
    verified: true,
    image: "https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    id: "prop-idlewoods",
    slug: "idlewoods-villas-dahegam-gandhinagar",
    title: "Idlewoods Luxury Villas",
    builder: "Gopi Buildspace Private Limited",
    city: "Gandhinagar",
    locality: "Dahegam, Gandhinagar",
    purpose: "BUY",
    bhk: 5,
    config: "5 BHK Luxury Estate",
    priceDisplay: "₹2.90 Cr - 4.30 Cr",
    rawPrice: 29000000,
    avgPrice: "₹11.50 K/sq.ft",
    possession: "Dec 2028",
    sponsored: false,
    zeroBrokerage: true,
    verified: true,
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    id: "prop-bodakdev",
    slug: "4-bhk-ultra-luxury-penthouse-bodakdev",
    title: "Bodakdev Sky Penthouse",
    builder: "Shivalik Real Estate Group",
    city: "Ahmedabad",
    locality: "Bodakdev, Ahmedabad",
    purpose: "RENT",
    bhk: 4,
    config: "4 BHK Penthouse",
    priceDisplay: "₹1.35 L / month",
    rawPrice: 135000,
    avgPrice: "₹39 / sq.ft",
    possession: "Immediate",
    sponsored: false,
    zeroBrokerage: false,
    verified: true,
    image: "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    id: "prop-shilp",
    slug: "shilp-celesta-bopal-ahmedabad",
    title: "Shilp Celesta",
    builder: "Shilp Group",
    city: "Ahmedabad",
    locality: "South Bopal, Ahmedabad",
    purpose: "BUY",
    bhk: 3,
    config: "3 BHK Residences",
    priceDisplay: "₹94.50 L - 1.28 Cr",
    rawPrice: 9450000,
    avgPrice: "₹6.80 K/sq.ft",
    possession: "Jun 2027",
    sponsored: false,
    zeroBrokerage: true,
    verified: true,
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    id: "prop-skyline",
    slug: "aristo-crest-sindhu-bhavan-ahmedabad",
    title: "Aristo Crest",
    builder: "Aristo Builders",
    city: "Ahmedabad",
    locality: "Sindhu Bhavan Road, Ahmedabad",
    purpose: "BUY",
    bhk: 4,
    config: "4 BHK Sky Suites",
    priceDisplay: "₹2.15 Cr - 2.95 Cr",
    rawPrice: 21500000,
    avgPrice: "₹8.90 K/sq.ft",
    possession: "Sep 2027",
    sponsored: true,
    zeroBrokerage: false,
    verified: true,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    id: "prop-verve",
    slug: "verve-greens-shela-ahmedabad",
    title: "Verve Greens",
    builder: "Gala Infrastructure",
    city: "Ahmedabad",
    locality: "Shela, Ahmedabad",
    purpose: "BUY",
    bhk: 3,
    config: "3 BHK Garden Homes",
    priceDisplay: "₹78.00 L - 96.00 L",
    rawPrice: 7800000,
    avgPrice: "₹5.65 K/sq.ft",
    possession: "Ready to Move",
    sponsored: false,
    zeroBrokerage: true,
    verified: true,
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    id: "prop-pg-navrangpura",
    slug: "suvas-ananta-kasindra-ahmedabad",
    title: "Hive Co-Living & PG Suites",
    builder: "Hive Spaces Gujarat",
    city: "Ahmedabad",
    locality: "Navrangpura, Ahmedabad",
    purpose: "PG",
    propertyType: "PG",
    constructionStatus: "READY",
    furnishing: "FURNISHED",
    postedBy: "OWNER",
    bhk: 1,
    config: "Single / Twin Co-Living PG",
    priceDisplay: "₹11,500 / bed",
    rawPrice: 11500,
    avgPrice: "Meals + Wi-Fi Incl.",
    possession: "Immediate",
    sponsored: false,
    zeroBrokerage: true,
    verified: true,
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
    ],
  },
  {
    id: "prop-plot-sanand",
    slug: "parkview-h9-ambawadi-ahmedabad",
    title: "Emerald NA Residential Plots",
    builder: "Greenfield Landbank",
    city: "Ahmedabad",
    locality: "Sanand-Nalsarovar Road, Ahmedabad",
    purpose: "BUY",
    propertyType: "PLOT",
    constructionStatus: "NEW_LAUNCH",
    furnishing: "UNFURNISHED",
    postedBy: "BUILDER",
    bhk: 0,
    config: "350 – 800 sq.yd NA Plots",
    priceDisplay: "₹52.50 L - 1.20 Cr",
    rawPrice: 5250000,
    avgPrice: "₹15.00 K/sq.yd",
    possession: "Immediate Registry",
    sponsored: false,
    zeroBrokerage: true,
    verified: true,
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80",
    images: [
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
    ],
  },
];

export default function BuyerPortalPage() {
  const { theme, toggleTheme } = useTheme();
  const [selectedCity, setSelectedCity] = useState("Ahmedabad");
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const cityDropdownRef = useRef(null);

  const [purpose, setPurpose] = useState("BUY");
  const [bhkFilter, setBhkFilter] = useState("ALL");
  const [budgetFilter, setBudgetFilter] = useState("ALL");
  const [propertyTypeFilter, setPropertyTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [furnishingFilter, setFurnishingFilter] = useState("ALL");
  const [postedByFilter, setPostedByFilter] = useState("ALL");
  const [nearMeActive, setNearMeActive] = useState(false);
  const [notifyActive, setNotifyActive] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("RELEVANCE");

  const [savedSlugs, setSavedSlugs] = useState(["suvas-ananta-kasindra-ahmedabad"]);
  const [viewedSlugs, setViewedSlugs] = useState(["shyam-swastik-hathijan-ahmedabad"]);
  const [chatModalProp, setChatModalProp] = useState(null);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(true);
  const lastScrollYRef = useRef(0);
  const searchToggleLockRef = useRef(false);
  const [profileTab, setProfileTab] = useState("saved");

  const [contactModalProp, setContactModalProp] = useState(null);
  const [enquiryName, setEnquiryName] = useState("Sheshan Rajput");
  const [enquiryPhone, setEnquiryPhone] = useState("+91-6351457958");
  const [enquiryMsg, setEnquiryMsg] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("garcity_saved_props");
      if (saved) {
        try {
          setSavedSlugs(JSON.parse(saved));
        } catch {}
      }
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target)) {
        setCityModalOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let lockTimer = null;
    const lockBriefly = (nextY) => {
      searchToggleLockRef.current = true;
      lastScrollYRef.current = nextY;
      if (lockTimer) clearTimeout(lockTimer);
      lockTimer = setTimeout(() => {
        searchToggleLockRef.current = false;
        lastScrollYRef.current = window.scrollY;
      }, 340);
    };

    const handleScroll = () => {
      const currentY = window.scrollY;
      if (searchToggleLockRef.current) {
        lastScrollYRef.current = currentY;
        return;
      }

      const diff = currentY - lastScrollYRef.current;
      if (currentY <= 40) {
        setShowMobileSearch((prev) => {
          if (!prev) lockBriefly(currentY);
          return true;
        });
        lastScrollYRef.current = currentY;
      } else if (currentY > 110 && diff > 18) {
        setShowMobileSearch((prev) => {
          if (prev) lockBriefly(currentY);
          return false;
        });
        lastScrollYRef.current = currentY;
      } else if (diff < -20) {
        setShowMobileSearch((prev) => {
          if (!prev) lockBriefly(currentY);
          return true;
        });
        lastScrollYRef.current = currentY;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (lockTimer) clearTimeout(lockTimer);
    };
  }, []);

  const toggleSave = (slug) => {
    setSavedSlugs((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      if (typeof window !== "undefined") {
        localStorage.setItem("garcity_saved_props", JSON.stringify(next));
      }
      return next;
    });
  };

  const recordViewed = (slug) => {
    setViewedSlugs((prev) => {
      const next = [slug, ...prev.filter((s) => s !== slug)].slice(0, 5);
      if (typeof window !== "undefined") {
        localStorage.setItem("garcity_viewed_props", JSON.stringify(next));
      }
      return next;
    });
  };

  const filteredProperties = useMemo(() => {
    let list = DEMO_PROPERTIES.filter((p) => {
      if (purpose !== "ALL" && p.purpose !== purpose) return false;
      if (selectedCity !== "ALL" && p.city !== selectedCity) return false;
      if (bhkFilter !== "ALL") {
        if (bhkFilter === "4+" && p.bhk < 4) return false;
        if (bhkFilter !== "4+" && p.bhk !== Number(bhkFilter)) return false;
      }
      if (propertyTypeFilter !== "ALL") {
        const inferredType = p.propertyType || (p.config.includes("Villa") ? "VILLA" : p.config.includes("Penthouse") ? "PENTHOUSE" : "APARTMENT");
        if (inferredType !== propertyTypeFilter) return false;
      }
      if (statusFilter !== "ALL") {
        const inferredStatus = p.constructionStatus || (p.possession.includes("Ready") || p.possession === "Immediate" ? "READY" : "UNDER_CONSTRUCTION");
        if (inferredStatus !== statusFilter) return false;
      }
      if (furnishingFilter !== "ALL") {
        const inferredFurnishing = p.furnishing || "SEMI";
        if (inferredFurnishing !== furnishingFilter) return false;
      }
      if (postedByFilter !== "ALL") {
        const inferredPostedBy = p.postedBy || (p.zeroBrokerage ? "BUILDER" : "BROKER");
        if (inferredPostedBy !== postedByFilter) return false;
      }
      if (budgetFilter === "UNDER_1CR" && p.rawPrice > 10000000) return false;
      if (budgetFilter === "1_TO_2CR" && (p.rawPrice < 10000000 || p.rawPrice > 20000000)) return false;
      if (budgetFilter === "ABOVE_2CR" && p.rawPrice < 20000000) return false;
      if (verifiedOnly && !p.verified) return false;

      const q = searchQuery.toLowerCase();
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.locality.toLowerCase().includes(q) &&
        !p.builder.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "PRICE_LOW") list = [...list].sort((a, b) => a.rawPrice - b.rawPrice);
    if (sortBy === "PRICE_HIGH") list = [...list].sort((a, b) => b.rawPrice - a.rawPrice);
    return list;
  }, [purpose, selectedCity, bhkFilter, budgetFilter, propertyTypeFilter, statusFilter, furnishingFilter, postedByFilter, verifiedOnly, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setPurpose("BUY");
    setBhkFilter("ALL");
    setBudgetFilter("ALL");
    setPropertyTypeFilter("ALL");
    setStatusFilter("ALL");
    setFurnishingFilter("ALL");
    setPostedByFilter("ALL");
    setNearMeActive(false);
    setVerifiedOnly(false);
    setSearchQuery("");
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setEnquirySuccess(true);
    setTimeout(() => {
      setEnquirySuccess(false);
      setContactModalProp(null);
      setEnquiryMsg("");
    }, 1400);
  };

  const heroSlides = useMemo(
    () =>
      DEMO_PROPERTIES.slice(0, 6).map((p) => ({
        id: p.id,
        title: p.title,
        sub_title: `${p.locality.split(",")[0]} • ${p.priceDisplay}`,
        desktop_image: p.image,
        mobile_image: p.image,
        button_text: "Explore",
        button_link: `/marketplace/property/${p.slug}`,
      })),
    []
  );

  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors overflow-x-clip">
      {/* 1. TOP HEADER (No Sidebar, Clean Housing-style Header with Dark/Light Mode) */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-xs transition-colors">
        <div className="max-w-auto mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Logo + City Selector Dropdown */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Link href="/" className="shrink-0">
              <GarCityLogo />
            </Link>

            {/* Buy In [City] Popover Button */}
            <div className="relative min-w-0" ref={cityDropdownRef}>
              <button
                type="button"
                onClick={() => setCityModalOpen(!cityModalOpen)}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground border border-border hover:border-[#A78BFA] text-[11px] sm:text-xs font-semibold transition cursor-pointer max-w-[135px] sm:max-w-none"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#4F46E5] dark:text-[#A78BFA]" />
                <span className="truncate">
                  <span className="hidden sm:inline">
                    {purpose === "RENT" ? "Rent" : "Buy"} in{" "}
                  </span>
                  {selectedCity === "ALL" ? "All Gujarat" : selectedCity}
                </span>
                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
              </button>

              {cityModalOpen && (
                <div className="absolute left-0 mt-2.5 w-[calc(100vw-1.5rem)] max-w-sm sm:w-96 bg-popover text-popover-foreground rounded-2xl border border-border shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-border">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Select Gujarat City
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCity("ALL");
                        setCityModalOpen(false);
                      }}
                      className="text-xs font-semibold text-[#4F46E5] dark:text-[#A78BFA] hover:underline cursor-pointer"
                    >
                      All Gujarat
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {GUJARAT_CITIES.map((c) => {
                      const active = selectedCity === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => {
                            setSelectedCity(c.name);
                            setCityModalOpen(false);
                          }}
                          className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                            active
                              ? "border-[#4F46E5] dark:border-[#A78BFA] bg-secondary"
                              : "border-border bg-card hover:border-[#A78BFA]"
                          }`}
                        >
                          <div>
                            <div className="text-xs font-bold text-card-foreground">{c.name}</div>
                            <div className="text-[10px] text-muted-foreground">{c.state}</div>
                          </div>
                          <Badge variant="outline" className="text-[10px]">
                            {c.tag}
                          </Badge>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center: Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Enter Locality, Landmark, Project or Builder"
              className="pl-10 rounded-full"
            />
          </div>

          {/* Right: Theme Toggle, List Property, Saved, Profile Drawer */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle theme"
              className="h-8 w-8 sm:h-9 sm:w-9"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-[#A78BFA]" />
              ) : (
                <Moon className="w-4 h-4 text-[#334155]" />
              )}
            </Button>

            <Button variant="outline" size="sm" className="hidden sm:inline-flex" asChild>
              <Link href="/dashboard/seller/properties/create">
                <span>List Property</span>
                <Badge variant="default" className="text-[9px] px-1.5 py-0">
                  FREE
                </Badge>
              </Link>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setProfileTab("saved");
                setProfileDrawerOpen(true);
              }}
              className="relative px-2 sm:px-3"
            >
              <Heart className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span className="hidden sm:inline">Saved</span>
              <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                {savedSlugs.length}
              </Badge>
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setProfileDrawerOpen(true)}
              className="px-2 sm:px-3"
            >
              <Menu className="w-3.5 h-3.5 hidden sm:inline" />
              <span className="h-5 w-5 rounded-full bg-[#4F46E5] text-white text-[10px] font-bold flex items-center justify-center">
                S
              </span>
            </Button>
          </div>
        </div>

        {/* Mobile Search Row — hides on scroll down, reappears on scroll up */}
        <div
          className={`md:hidden overflow-hidden transition-[max-height,opacity,padding] duration-300 ease-out will-change-[max-height,opacity] ${
            showMobileSearch ? "max-h-14 opacity-100 pb-2.5" : "max-h-0 opacity-0 pb-0 pointer-events-none"
          }`}
        >
          <div className="px-3">
            <div className="relative">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter Locality, Landmark, Project or Builder"
                className="pl-10 h-10 text-xs rounded-full bg-background"
              />
            </div>
          </div>
        </div>

        {/* 2. FILTER BAR */}
        <div className="border-t border-border bg-card/70">
          <div className="max-w-auto mx-auto px-3 sm:px-6 py-2 sm:py-2.5 flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="h-8 rounded-full border border-input bg-card dark:bg-muted px-3 text-xs font-semibold text-foreground outline-none shrink-0"
            >
              <option value="BUY">Buy</option>
              <option value="RENT">Rent</option>
              <option value="PG">PG / Co-living</option>
              <option value="ALL">All Types</option>
            </select>

            <select
              value={propertyTypeFilter}
              onChange={(e) => setPropertyTypeFilter(e.target.value)}
              className="h-8 rounded-full border border-input bg-card dark:bg-muted px-3 text-xs font-semibold text-foreground outline-none shrink-0"
            >
              <option value="ALL">Property Type</option>
              <option value="APARTMENT">Apartment / Flat</option>
              <option value="VILLA">Villa / House</option>
              <option value="PENTHOUSE">Penthouse</option>
              <option value="PLOT">Residential Plot</option>
              <option value="PG">PG / Co-living</option>
            </select>

            <select
              value={bhkFilter}
              onChange={(e) => setBhkFilter(e.target.value)}
              className="h-8 rounded-full border border-input bg-card dark:bg-muted px-3 text-xs font-semibold text-foreground outline-none shrink-0"
            >
              <option value="ALL">BHK Type</option>
              <option value="3">3 BHK</option>
              <option value="4+">4+ BHK</option>
            </select>

            <select
              value={budgetFilter}
              onChange={(e) => setBudgetFilter(e.target.value)}
              className="h-8 rounded-full border border-input bg-card dark:bg-muted px-3 text-xs font-semibold text-foreground outline-none shrink-0"
            >
              <option value="ALL">₹0 - ₹20Cr</option>
              <option value="UNDER_1CR">Under ₹1 Cr</option>
              <option value="1_TO_2CR">₹1 Cr - ₹2 Cr</option>
              <option value="ABOVE_2CR">Above ₹2 Cr</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 rounded-full border border-input bg-card dark:bg-muted px-3 text-xs font-semibold text-foreground outline-none shrink-0"
            >
              <option value="ALL">Status</option>
              <option value="READY">Ready to Move</option>
              <option value="UNDER_CONSTRUCTION">Under Construction</option>
              <option value="NEW_LAUNCH">New Launch</option>
            </select>

            <select
              value={furnishingFilter}
              onChange={(e) => setFurnishingFilter(e.target.value)}
              className="h-8 rounded-full border border-input bg-card dark:bg-muted px-3 text-xs font-semibold text-foreground outline-none shrink-0"
            >
              <option value="ALL">Furnishing</option>
              <option value="FURNISHED">Furnished</option>
              <option value="SEMI">Semi-Furnished</option>
              <option value="UNFURNISHED">Unfurnished</option>
            </select>

            <select
              value={postedByFilter}
              onChange={(e) => setPostedByFilter(e.target.value)}
              className="h-8 rounded-full border border-input bg-card dark:bg-muted px-3 text-xs font-semibold text-foreground outline-none shrink-0"
            >
              <option value="ALL">Posted By</option>
              <option value="BUILDER">Builder</option>
              <option value="OWNER">Owner</option>
              <option value="BROKER">Broker</option>
            </select>

            <Button
              type="button"
              variant={nearMeActive ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setNearMeActive(!nearMeActive);
                if (!nearMeActive) setSelectedCity("Ahmedabad");
              }}
              className="shrink-0"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>Near Me</span>
            </Button>

            <Button
              type="button"
              variant={verifiedOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setVerifiedOnly(!verifiedOnly)}
              className="shrink-0"
            >
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>Verified</span>
            </Button>

            <Button
              type="button"
              variant={notifyActive ? "default" : "outline"}
              size="sm"
              onClick={() => setNotifyActive(!notifyActive)}
              className="shrink-0"
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>{notifyActive ? "Alerts On" : "Notify Me"}</span>
            </Button>

            <Button variant="outline" size="sm" asChild className="shrink-0">
              <Link href="/marketplace/compare">Compare & EMI</Link>
            </Button>

            <Button variant="outline" size="sm" asChild className="shrink-0">
              <Link href="/tools">Loans & Rent Pay</Link>
            </Button>

            <Button variant="outline" size="sm" asChild className="shrink-0">
              <Link href="/insights">Price Trends</Link>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="shrink-0 text-muted-foreground"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Reset</span>
            </Button>
          </div>
        </div>
      </header>

      {/* HERO STRIP SLIDER */}
      <HeroSlider slides={heroSlides} />

      {/* 3. MAIN WORKSPACE */}
      <main className="max-w-10xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: PROPERTY FEED */}
          <div id="property-feed" className="lg:col-span-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-muted-foreground">
                  Home / Properties in {selectedCity === "ALL" ? "Gujarat" : selectedCity}
                </div>
                <h1 className="text-lg sm:text-xl font-bold text-foreground mt-0.5">
                  {purpose === "RENT" ? "Flats & Homes for Rent" : "Flats & Villas for Sale"} in{" "}
                  {selectedCity === "ALL" ? "Gujarat" : selectedCity}
                </h1>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-8 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs font-semibold text-foreground outline-none"
                >
                  <option value="RELEVANCE">Relevance</option>
                  <option value="PRICE_LOW">Price: Low to High</option>
                  <option value="PRICE_HIGH">Price: High to Low</option>
                </select>
              </div>
            </div>

            {filteredProperties.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center space-y-3">
                  <Building2 className="w-8 h-8 mx-auto text-[#4F46E5] dark:text-[#A78BFA]" />
                  <h3 className="text-base font-bold">No Properties Match Your Filters</h3>
                  <p className="text-xs text-muted-foreground">
                    Try resetting your city or budget filters to view all Gujarat listings.
                  </p>
                  <Button size="sm" onClick={handleResetFilters}>
                    Reset Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredProperties.map((prop, idx) => {
                const isSaved = savedSlugs.includes(prop.slug);
                return (
                  <div key={prop.id} className="space-y-4">
                    <Card
                      className="overflow-hidden hover:border-[#A78BFA] transition-colors"
                    >
                    <div className="grid grid-cols-1 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <PropertyImageSlider
                          images={prop.images || [prop.image]}
                          title={prop.title}
                          zeroBrokerage={prop.zeroBrokerage}
                          sponsored={prop.sponsored}
                        />
                      </div>

                      <CardContent className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-base sm:text-lg font-bold text-card-foreground tabular-nums">
                                {prop.priceDisplay}
                              </div>
                              <Link
                                href={`/marketplace/property/${prop.slug}`}
                                className="text-sm sm:text-base font-bold text-[#4F46E5] dark:text-[#A78BFA] hover:underline mt-0.5 block truncate"
                              >
                                {prop.title}
                              </Link>
                              <p className="text-xs text-muted-foreground truncate">By {prop.builder}</p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Badge variant="secondary">
                                <BadgeCheck className="w-3 h-3" />
                                <span>Verified</span>
                              </Badge>
                              <button
                                type="button"
                                onClick={() => toggleSave(prop.slug)}
                                title={isSaved ? "Saved" : "Save Property"}
                                className="sm:hidden h-8 w-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:border-[#A78BFA] cursor-pointer"
                              >
                                <Heart
                                  className={`w-4 h-4 ${
                                    isSaved
                                      ? "fill-[#4F46E5] text-[#4F46E5] dark:fill-[#A78BFA] dark:text-[#A78BFA]"
                                      : ""
                                  }`}
                                />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground mt-2.5">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                              {prop.locality}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <BedDouble className="w-3.5 h-3.5" />
                              {prop.config}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Maximize2 className="w-3.5 h-3.5" />
                              {prop.avgPrice}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-border">
                          <span className="text-xs text-muted-foreground">
                            Possession: <strong className="text-card-foreground">{prop.possession}</strong>
                          </span>

                          <div className="grid grid-cols-3 sm:flex items-center gap-2 w-full sm:w-auto">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => toggleSave(prop.slug)}
                              title={isSaved ? "Saved" : "Save Property"}
                              className="hidden sm:inline-flex"
                            >
                              <Heart
                                className={`w-4 h-4 ${
                                  isSaved
                                    ? "fill-[#4F46E5] text-[#4F46E5] dark:fill-[#A78BFA] dark:text-[#A78BFA]"
                                    : ""
                                }`}
                              />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              asChild
                              className="w-full sm:w-auto"
                              onClick={() => recordViewed(prop.slug)}
                            >
                              <Link href={`/marketplace/property/${prop.slug}`}>Details</Link>
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                recordViewed(prop.slug);
                                setChatModalProp(prop);
                              }}
                              className="w-full sm:w-auto"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Chat</span>
                            </Button>
                            <Button size="sm" onClick={() => setContactModalProp(prop)} className="w-full sm:w-auto">
                              <Phone className="w-3.5 h-3.5" />
                              <span>Contact</span>
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </div>
                    </Card>
                    {idx === 1 && <PropertyReelsSlider city={selectedCity} />}
                    {idx === 3 && <BuyerFaqSection />}
                    {idx === 5 && <RecommendedSellersSection city={selectedCity} />}
                  </div>
                );
              })
            )}
            {filteredProperties.length > 0 && filteredProperties.length < 2 && (
              <PropertyReelsSlider city={selectedCity} />
            )}
            {filteredProperties.length > 0 && filteredProperties.length < 4 && (
              <BuyerFaqSection />
            )}
            {filteredProperties.length > 0 && filteredProperties.length < 6 && (
              <RecommendedSellersSection city={selectedCity} />
            )}
          </div>

          {/* RIGHT STICKY SIDEBAR (Compact Housing-style Cards + Buyer Tools) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-32 space-y-4">
            <TrustedDeveloperProjectsCard />

            {/* Owner CTA Card */}
            <Card>
              <CardContent className="p-4 flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-xs text-card-foreground leading-snug">
                    Are you a property owner looking to rent/sell?
                  </h4>
                  <Link
                    href="/dashboard/seller/properties/create"
                    className="text-xs font-bold text-[#4F46E5] dark:text-[#A78BFA] hover:underline mt-2 inline-block"
                  >
                    Post your property for FREE →
                  </Link>
                </div>
                <div className="w-12 h-12 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            {/* Buyer Tools & Services */}
            <Card>
              <CardContent className="p-4 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Buyer Tools & Services
                </div>
                <Link
                  href="/marketplace/compare"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary transition text-xs font-semibold text-card-foreground"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Compare &amp; EMI Calculator</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                </Link>
                <Link
                  href="/tools"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary transition text-xs font-semibold text-card-foreground"
                >
                  <span className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Loans, Valuation & Rent Pay</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                </Link>
                <Link
                  href="/insights"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary transition text-xs font-semibold text-card-foreground"
                >
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Price Trends & Market Research</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                </Link>
                <Link
                  href="/dashboard/buyer/bookings"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary transition text-xs font-semibold text-card-foreground"
                >
                  <span className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>My Bookings & Milestones</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                </Link>
                <Link
                  href="/dashboard/buyer/complaints"
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-secondary transition text-xs font-semibold text-card-foreground"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Dispute & Grievance Desk</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                </Link>
              </CardContent>
            </Card>

            {/* Recently Viewed Properties */}
            {viewedSlugs.length > 0 && (
              <Card>
                <CardContent className="p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <History className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Recently Viewed</span>
                  </div>
                  <div className="space-y-2">
                    {viewedSlugs.slice(0, 3).map((slug) => {
                      const item = DEMO_PROPERTIES.find((p) => p.slug === slug);
                      if (!item) return null;
                      return (
                        <Link
                          key={slug}
                          href={`/marketplace/property/${item.slug}`}
                          className="flex items-center gap-2.5 p-2 rounded-xl border border-border hover:border-[#A78BFA] transition"
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-10 w-10 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{item.title}</div>
                            <div className="text-[10px] text-[#4F46E5] dark:text-[#A78BFA] font-semibold tabular-nums">
                              {item.priceDisplay}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </aside>
        </div>
      </main>

      {chatModalProp && (
        <GarCityChatDrawer property={chatModalProp} onClose={() => setChatModalProp(null)} />
      )}

      {/* FLOATING MOBILE BOTTOM NAV PILL */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="md:hidden fixed bottom-3.5 left-1/2 -translate-x-1/2 z-40 bg-card/95 backdrop-blur-md border border-border shadow-xl rounded-full px-4 py-2 flex items-center gap-5"
      >
        <a
          href="#property-feed"
          className="flex flex-col items-center gap-0.5 text-[10px] font-semibold text-[#4F46E5] dark:text-[#A78BFA]"
        >
          <Building2 className="w-4 h-4" />
          <span>Projects</span>
        </a>
        <Link
          href="/marketplace/compare"
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-muted-foreground hover:text-foreground"
        >
          <Scale className="w-4 h-4" />
          <span>Compare</span>
        </Link>
        <a
          href="#garcity-shorts"
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-muted-foreground hover:text-foreground"
        >
          <PlayCircle className="w-4 h-4" />
          <span>Shorts</span>
        </a>
        <Link
          href="/dashboard/buyer/bookings"
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-muted-foreground hover:text-foreground"
        >
          <Receipt className="w-4 h-4" />
          <span>Bookings</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            setProfileTab("saved");
            setProfileDrawerOpen(true);
          }}
          className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <Heart className="w-4 h-4" />
          <span>Saved</span>
        </button>
      </nav>

      {/* SLIDE-IN PROFILE DRAWER */}
      {profileDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="absolute inset-0 bg-[#09090B]/60 backdrop-blur-xs"
            onClick={() => setProfileDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-sm w-full bg-card text-card-foreground border-l border-border shadow-2xl flex flex-col justify-between p-5">
            <div className="space-y-5 overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <Link
                  href="/dashboard/buyer/profile"
                  onClick={() => setProfileDrawerOpen(false)}
                  className="flex items-center gap-3 group"
                >
                  <div className="h-11 w-11 rounded-full bg-[#4F46E5] text-white flex items-center justify-center font-bold shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sm group-hover:text-[#4F46E5] dark:group-hover:text-[#A78BFA] transition">
                      Hello Sheshan Rajput →
                    </div>
                    <div className="text-[11px] text-muted-foreground">sheshanrajput8@gmail.com</div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setProfileDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "saved", label: "Saved", count: savedSlugs.length },
                  { id: "bookings", label: "Bookings", count: 1 },
                  { id: "disputes", label: "Disputes", count: 0 },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setProfileTab(t.id)}
                    className={`p-2.5 rounded-xl border text-center cursor-pointer transition ${
                      profileTab === t.id
                        ? "border-[#4F46E5] dark:border-[#A78BFA] bg-secondary"
                        : "border-border bg-muted/40"
                    }`}
                  >
                    <div className="text-base font-bold tabular-nums">{t.count}</div>
                    <div className="text-[10px] font-semibold text-muted-foreground">{t.label}</div>
                  </button>
                ))}
              </div>

              {profileTab === "saved" && (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Shortlisted Properties
                  </div>
                  {DEMO_PROPERTIES.filter((p) => savedSlugs.includes(p.slug)).map((item) => (
                    <div
                      key={item.slug}
                      className="p-2.5 rounded-xl border border-border bg-muted/30 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-11 w-11 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/marketplace/property/${item.slug}`}
                            className="text-xs font-bold hover:underline truncate block"
                          >
                            {item.title}
                          </Link>
                          <div className="text-[11px] font-semibold text-[#4F46E5] dark:text-[#A78BFA]">
                            {item.priceDisplay}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSave(item.slug)}
                        className="text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {profileTab === "bookings" && (
                <div className="space-y-3 text-xs">
                  <p className="text-muted-foreground">Track your token advances and milestone payments.</p>
                  <Button className="w-full" asChild>
                    <Link href="/dashboard/buyer/bookings">Open Bookings Ledger</Link>
                  </Button>
                </div>
              )}

              {profileTab === "disputes" && (
                <div className="space-y-3 text-xs">
                  <p className="text-muted-foreground">Raise or track property grievance tickets.</p>
                  <Button className="w-full" asChild>
                    <Link href="/dashboard/buyer/complaints">Open Dispute Desk</Link>
                  </Button>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-border space-y-2">
              <Button className="w-full" asChild>
                <Link href="/dashboard/buyer/profile">
                  <User className="w-3.5 h-3.5" />
                  <span>Go to Full Profile Page</span>
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/marketplace/compare">
                  <Scale className="w-3.5 h-3.5" />
                  <span>Compare &amp; EMI Tools</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* CONTACT SELLER DIALOG */}
      <Dialog open={!!contactModalProp} onOpenChange={(open) => !open && setContactModalProp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contact Seller: {contactModalProp?.title}</DialogTitle>
            <DialogDescription>
              {contactModalProp?.locality} &bull; {contactModalProp?.priceDisplay}
            </DialogDescription>
          </DialogHeader>
          {enquirySuccess ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 mx-auto text-[#4F46E5] dark:text-[#A78BFA]" />
              <div className="font-bold text-sm">Enquiry Sent Successfully</div>
              <p className="text-xs text-muted-foreground">
                The seller / builder has received your contact details.
              </p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1">Your Name</label>
                  <Input value={enquiryName} onChange={(e) => setEnquiryName(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Phone Number</label>
                  <Input value={enquiryPhone} onChange={(e) => setEnquiryPhone(e.target.value)} required />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Message</label>
                <Textarea
                  rows={3}
                  value={enquiryMsg}
                  onChange={(e) => setEnquiryMsg(e.target.value)}
                  placeholder="I am interested in this property. Please share floor plans and pricing."
                  required
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setContactModalProp(null)}>
                  Cancel
                </Button>
                <Button type="submit">Send Enquiry</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
