"use client";

import { useState, use } from "react";
import Link from "next/link";
import {
  Share2,
  Check,
  Heart,
  Play,
  Images,
  Plus,
  ChevronUp,
  ChevronDown,
  MapPin,
  TrainFront,
  Hospital,
  Phone,
  Zap,
  Flag,
  CheckCircle2,
  Compass,
  ArrowRight,
  BadgeCheck,
  MessageSquare,
} from "lucide-react";
import BuyerTopHeader from "@/components/common/BuyerTopHeader";
import PropertyReviewsAndVirtualTour from "@/components/common/PropertyReviewsAndVirtualTour";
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

const GUJARAT_PROPERTY_CATALOG = {
  "suvas-ananta-kasindra-ahmedabad": {
    title: "Suvas Ananta",
    builder: "Suvas Brickton Projects LLP",
    initials: "SB",
    city: "Ahmedabad",
    address: "Opp. Shree Satya Sai Hospital, Kasindra to Tajpur Road, Kasindra, Daskroi, Ahmedabad",
    updatedDate: "Aug 31, 2026",
    priceDisplay: "₹1.44 Cr - ₹2.07 Cr",
    emiDisplay: "EMI starts at ₹71.49 K",
    config: "4 BHK Villa",
    status: "Under Construction",
    sizes: "216 - 530 sq.yd",
    avgPrice: "₹47.05K/sq.yd.",
    zeroBrokerage: true,
    overview:
      "Suvas Ananta is an exclusive villa community offering premium 4 BHK residences designed for luxurious and comfortable living. Featuring spacious layouts, private gardens, contemporary architecture, and double-height glass facades for abundant natural light.",
    features: [
      "Exclusive community of only 39 villas.",
      "Three-side road connectivity for easy access.",
      "Premium clubhouse with modern lifestyle amenities.",
      "Yoga, gym, landscaped gardens & recreational spaces.",
      "Spacious layouts with contemporary architecture.",
      "Private terrace and landscaped garden in every villa.",
      "Double-height glass facade for abundant natural light.",
    ],
    photos: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
    ],
    commute: [
      { name: "Moraiya", dist: "0.1 km" },
      { name: "Sanathal", dist: "0.1 km" },
      { name: "Matoda", dist: "0.1 km" },
      { name: "Sarkhej", dist: "0.1 km" },
      { name: "APMC Metro Station", dist: "0.1 km" },
      { name: "Swati Switch Gears Bus Stop", dist: "0.1 km" },
    ],
    healthcare: [
      { name: "Shree Satya Sai Hospital", dist: "0.2 km" },
      { name: "Krishna Multispecialty Hospital", dist: "1.1 km" },
    ],
  },
  "shyam-swastik-hathijan-ahmedabad": {
    title: "Shyam Swastik",
    builder: "Shyam Group",
    initials: "SG",
    city: "Ahmedabad",
    address: "Near Hathijan Ring Road Circle, Hathijan, Ahmedabad",
    updatedDate: "Nov 20, 2026",
    priceDisplay: "₹87.01 L - 1.12 Cr",
    emiDisplay: "EMI starts at ₹43.20 K",
    config: "3, 4 BHK Apartments",
    status: "Under Construction",
    sizes: "1950 - 2450 sq.ft",
    avgPrice: "₹7.77 K/sq.ft",
    zeroBrokerage: false,
    overview:
      "Shyam Swastik offers majestic high-rise luxury towers in Hathijan with landscaped podiums, sky deck gym, rooftop infinity pool, and seamless connection to SP Ring Road.",
    features: [
      "Majestic twin towers with Italian marble entrance foyers.",
      "Over 40,000 sq.ft of podium landscaped gardens.",
      "Sky-walk connecting both towers on 14th floor.",
      "3-tier biometric security and EV charging station for every parking spot.",
      "Earthquake resistant RCC shear wall structure.",
    ],
    photos: [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    ],
    commute: [
      { name: "Hathijan Circle", dist: "0.3 km" },
      { name: "Vatva GIDC", dist: "2.1 km" },
      { name: "Maninagar Railway Station", dist: "5.5 km" },
    ],
    healthcare: [{ name: "Civil Hospital Hathijan", dist: "1.0 km" }],
  },
};

export default function PropertyDetailPage({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const slug = params?.slug;

  const [activeTab, setActiveTab] = useState("about");
  const [commuteAccordion, setCommuteAccordion] = useState(true);
  const [healthcareAccordion, setHealthcareAccordion] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [buyerName, setBuyerName] = useState("Sheshan Rajput");
  const [buyerPhone, setBuyerPhone] = useState("+91-6351457958");
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const property =
    GUJARAT_PROPERTY_CATALOG[slug] ||
    GUJARAT_PROPERTY_CATALOG["suvas-ananta-kasindra-ahmedabad"];

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setEnquirySuccess(true);
      setTimeout(() => {
        setEnquirySuccess(false);
        setContactModalOpen(false);
      }, 1400);
    }, 600);
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SingleFamilyResidence",
    name: property.title,
    description: property.overview,
    image: property.photos?.[0],
    address: {
      "@type": "PostalAddress",
      streetAddress: property.address,
      addressLocality: property.city || "Ahmedabad",
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    offers: {
      "@type": "Offer",
      price: property.priceDisplay,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
    },
    provider: {
      "@type": "Organization",
      name: property.builder,
      url: "https://garcity.com",
    },
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. UNIFIED BUYER HEADER WITH DARK/LIGHT MODE */}
      <BuyerTopHeader city={property.city || "Ahmedabad"} />

      {/* 2. PROPERTY HERO HEADER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge variant="secondary">
                <BadgeCheck className="w-3 h-3" />
                <span>GujRERA Verified</span>
              </Badge>
              {property.zeroBrokerage && <Badge variant="default">Zero Brokerage</Badge>}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
              {property.title}
            </h1>
            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
              {property.address} &bull;{" "}
              <strong className="text-foreground underline">{property.builder}</strong> &bull;{" "}
              Updated on: {property.updatedDate}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleShare}
              title="Share Link"
            >
              {copied ? <Check className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" /> : <Share2 className="w-4 h-4" />}
            </Button>
            <Button
              type="button"
              variant={isSaved ? "secondary" : "outline"}
              size="icon"
              onClick={() => setIsSaved(!isSaved)}
              title="Save Property"
            >
              <Heart
                className={`w-4 h-4 ${
                  isSaved ? "fill-[#4F46E5] text-[#4F46E5] dark:fill-[#A78BFA] dark:text-[#A78BFA]" : ""
                }`}
              />
            </Button>
          </div>
        </div>

        {/* 3. PHOTO GALLERY GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl overflow-hidden mt-2">
          <div className="md:col-span-2 h-72 sm:h-96 relative bg-muted group overflow-hidden">
            <img
              src={property.photos[0]}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-102 transition duration-500"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-1 gap-3 h-72 sm:h-96">
            <div
              onClick={() => setGalleryOpen(true)}
              className="h-full relative overflow-hidden bg-muted group cursor-pointer"
            >
              <img
                src={property.photos[1] || property.photos[0]}
                alt="Walkthrough view"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="h-11 w-11 rounded-full bg-card/90 text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center shadow-lg hover:scale-110 transition">
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </div>
              </div>
            </div>

            <div className="h-full relative overflow-hidden bg-muted group">
              <img
                src={property.photos[2] || property.photos[0]}
                alt="Elevation"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setGalleryOpen(true)}
                className="absolute bottom-3 right-3 shadow-md"
              >
                <Images className="w-3.5 h-3.5" />
                <span>View all ({property.photos.length})</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. STICKY SUB-NAV TAB BAR */}
      <div className="sticky top-16 z-30 bg-card border-y border-border shadow-xs mt-6 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-6 min-w-max text-xs font-semibold py-3">
          {[
            { id: "about", label: "About" },
            { id: "overview", label: "Overview" },
            { id: "floor-plans", label: "Floor plans" },
            { id: "neighbourhood", label: "Neighbourhood & Map" },
            { id: "specs", label: "Unit Specs" },
            { id: "virtual-tour", label: "360° & VR Tour" },
            { id: "reviews", label: "Reviews" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                const el = document.getElementById(tab.id);
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className={`transition cursor-pointer ${
                activeTab === tab.id
                  ? "text-[#4F46E5] dark:text-[#A78BFA] border-b-2 border-[#4F46E5] dark:border-[#A78BFA] pb-1 font-bold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <Link
            href="/marketplace/compare"
            className="text-muted-foreground hover:text-[#4F46E5] dark:hover:text-[#A78BFA] transition"
          >
            Compare properties →
          </Link>
        </div>
      </div>

      {/* 5. 2-COLUMN LAYOUT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT 2 COLS */}
          <div className="lg:col-span-2 space-y-8">
            {/* Key Community Highlights */}
            <Card id="about">
              <CardContent className="p-6 space-y-4">
                <h2 className="text-lg font-bold text-card-foreground">Key Community Highlights</h2>
                <div className="space-y-2.5">
                  {property.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <Plus className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Project Overview */}
            <Card id="overview">
              <CardContent className="p-6 space-y-3">
                <h3 className="text-lg font-bold text-card-foreground">Project Overview</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{property.overview}</p>
              </CardContent>
            </Card>

            {/* Floor Plan and Pricing Card */}
            <Card id="floor-plans">
              <CardContent className="p-6 space-y-4">
                <h3 className="text-lg font-bold text-card-foreground">Floor Plan and Pricing</h3>
                <div className="p-5 bg-muted/40 border border-border rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-border gap-2">
                    <div>
                      <span className="text-base font-bold text-card-foreground">{property.config}</span>
                      <span className="text-xs text-muted-foreground block mt-0.5">
                        Size: {property.sizes} &bull; Facing: East
                      </span>
                    </div>
                    <div className="sm:text-right">
                      <span className="text-lg font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                        {property.priceDisplay}
                      </span>
                      <span className="text-xs text-muted-foreground block font-semibold">
                        {property.avgPrice}
                      </span>
                    </div>
                  </div>

                  <div className="h-52 bg-card rounded-xl border border-border flex flex-col items-center justify-center gap-2 text-xs text-muted-foreground">
                    <Compass className="w-6 h-6 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>2D / 3D Master Architectural Layout Plan</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* NEIGHBOURHOOD & INTERACTIVE MAP VIEW */}
            <div id="neighbourhood" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-foreground">Location &amp; Commute</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Explore transit distance, nearby metro stations, and hospitals.
                  </p>
                </div>
                <Badge variant="secondary">Verified Gujarat Coordinates</Badge>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-border bg-muted shadow-xs h-[420px]">
                <iframe
                  title={`${property.title} Map`}
                  className="w-full h-full border-0"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d29388.58784305417!2d72.485121!3d22.95678!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e865f1e16f735%3A0xb563065fb019f6cb!2sKasindra%2C%20Gujarat%20382465!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                  loading="lazy"
                />

                {/* Overlaid Accordion Drawer */}
                <div className="absolute top-4 left-4 w-72 bg-card/95 backdrop-blur-md rounded-2xl shadow-xl border border-border overflow-hidden text-xs">
                  <div className="border-b border-border">
                    <button
                      type="button"
                      onClick={() => setCommuteAccordion(!commuteAccordion)}
                      className="w-full p-3.5 flex items-center justify-between font-bold text-card-foreground hover:bg-muted/50 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <TrainFront className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                        <span>Commute</span>
                      </div>
                      {commuteAccordion ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {commuteAccordion && (
                      <div className="px-3.5 pb-3.5 space-y-2 text-[11px] max-h-48 overflow-y-auto">
                        {property.commute.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-muted-foreground py-0.5 border-b border-border/50">
                            <span className="font-medium text-card-foreground">{item.name}</span>
                            <span className="tabular-nums">{item.dist}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setHealthcareAccordion(!healthcareAccordion)}
                      className="w-full p-3.5 flex items-center justify-between font-bold text-card-foreground hover:bg-muted/50 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Hospital className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                        <span>Healthcare</span>
                      </div>
                      {healthcareAccordion ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {healthcareAccordion && (
                      <div className="px-3.5 pb-3.5 space-y-2 text-[11px]">
                        {property.healthcare.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-muted-foreground py-0.5 border-b border-border/50">
                            <span className="font-medium text-card-foreground">{item.name}</span>
                            <span className="tabular-nums">{item.dist}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <Button
                  asChild
                  className="absolute bottom-4 right-4 shadow-lg"
                >
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(property.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Click to view location</span>
                  </a>
                </Button>
              </div>
            </div>

            <PropertyReviewsAndVirtualTour property={property} />
          </div>

          {/* RIGHT COL: Sticky Contact Card */}
          <div className="space-y-6">
            <Card className="sticky top-32 shadow-md">
              <CardContent className="p-6 space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-border">
                  <div className="h-10 w-10 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center font-bold text-sm">
                    {property.initials || "GS"}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-card-foreground">{property.builder}</h4>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                      Verified Developer
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-muted/50 rounded-xl border border-border">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                      Configuration
                    </span>
                    <span className="font-bold text-card-foreground mt-0.5 block">{property.config}</span>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-xl border border-border">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                      Status
                    </span>
                    <span className="font-bold text-card-foreground mt-0.5 block">{property.status}</span>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-xl border border-border">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                      Sizes
                    </span>
                    <span className="font-bold text-card-foreground mt-0.5 block">{property.sizes}</span>
                  </div>
                  <div className="p-3 bg-muted/50 rounded-xl border border-border">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block">
                      Average price
                    </span>
                    <span className="font-bold text-card-foreground mt-0.5 block">{property.avgPrice}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-muted-foreground uppercase font-semibold block">
                    Price Range
                  </span>
                  <div className="text-2xl font-bold text-card-foreground tabular-nums mt-0.5">
                    {property.priceDisplay}
                  </div>
                  <Badge variant="secondary" className="mt-1.5">
                    {property.emiDisplay}
                  </Badge>
                </div>

                <div className="space-y-2.5 pt-1">
                  <Button
                    size="lg"
                    className="w-full"
                    onClick={() => setContactModalOpen(true)}
                  >
                    <Phone className="w-4 h-4" />
                    <span>Contact seller</span>
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full"
                    onClick={() => setChatOpen(true)}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>GarCity Chat</span>
                  </Button>

                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/checkout">
                      <Zap className="w-3.5 h-3.5" />
                      <span>Reserve with Token Advance</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </div>

                <div className="pt-3 border-t border-border text-center">
                  <Link
                    href="/dashboard/buyer/complaints"
                    className="text-[11px] text-muted-foreground hover:text-foreground transition inline-flex items-center justify-center gap-1.5"
                  >
                    <Flag className="w-3 h-3" />
                    <span>Report this listing</span>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* GALLERY LIGHTBOX DIALOG */}
      {chatOpen && (
        <GarCityChatDrawer property={property} onClose={() => setChatOpen(false)} />
      )}
      <Dialog open={galleryOpen} onOpenChange={setGalleryOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{property.title} — Photo Gallery</DialogTitle>
            <DialogDescription>{property.address}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[65vh] overflow-y-auto">
            {property.photos.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`${property.title} view ${i + 1}`}
                className="w-full h-48 object-cover rounded-xl border border-border"
              />
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* CONTACT SELLER DIALOG */}
      <Dialog open={contactModalOpen} onOpenChange={setContactModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contact Seller — {property.title}</DialogTitle>
            <DialogDescription>{property.address}</DialogDescription>
          </DialogHeader>
          {enquirySuccess ? (
            <div className="p-8 text-center text-xs space-y-2">
              <CheckCircle2 className="w-10 h-10 mx-auto text-[#4F46E5] dark:text-[#A78BFA]" />
              <div className="font-bold text-card-foreground text-base">
                Inquiry &amp; Walkthrough Request Sent!
              </div>
              <div className="text-muted-foreground">
                The authorized representative for {property.builder} will call you at {buyerPhone}.
              </div>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
              <div className="p-3 bg-secondary/50 rounded-xl border border-border">
                <div className="font-bold text-card-foreground">{property.title}</div>
                <div className="text-[11px] text-muted-foreground">{property.address}</div>
                <div className="font-bold text-[#4F46E5] dark:text-[#A78BFA] text-sm mt-1">
                  {property.priceDisplay}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Your Full Name</label>
                <Input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} required />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number</label>
                <Input value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} required />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Message / Site Visit Request</label>
                <Textarea
                  value={enquiryMessage}
                  onChange={(e) => setEnquiryMessage(e.target.value)}
                  placeholder="I am interested in this property. Please share the brochure and confirm weekend site visit availability."
                  rows={3}
                  required
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setContactModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={sending}>
                  {sending ? "Submitting..." : "Submit Inquiry"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
