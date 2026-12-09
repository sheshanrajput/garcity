"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Share2,
  MessageCircle,
  Copy,
  FileDown,
  QrCode,
  Star,
  TrendingUp,
  Eye,
  MessageSquare,
  CheckCircle2,
  Megaphone,
  Globe,
  ExternalLink,
  Video,
  Sparkles,
  Glasses,
  Upload,
  Coins,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const MARKETING_LISTINGS = [
  {
    id: "mkt-1",
    title: "4 BHK Ultra Luxury Penthouse",
    slug: "4-bhk-ultra-luxury-penthouse-bodakdev",
    location: "Bodakdev, Ahmedabad",
    price: "₹2.45 Cr",
    views: 412,
    inquiries: 14,
    isFeatured: true,
    isPromoted: true,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "mkt-2",
    title: "Suvas Ananta 4 BHK Villa",
    slug: "suvas-ananta-kasindra-ahmedabad",
    location: "Kasindra, Ahmedabad",
    price: "₹1.85 Cr",
    views: 329,
    inquiries: 9,
    isFeatured: false,
    isPromoted: false,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "mkt-3",
    title: "SG Highway Corporate Office Floor",
    slug: "corporate-office-space-sg-highway-ahmedabad",
    location: "SG Highway, Ahmedabad",
    price: "₹1.45 L / mo",
    views: 194,
    inquiries: 6,
    isFeatured: false,
    isPromoted: false,
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
  },
];

const INITIAL_REELS = [
  {
    id: "reel-1",
    title: "Bodakdev Sky Penthouse Walkthrough",
    property: "4 BHK Ultra Luxury Penthouse",
    views: 1240,
    spotlight: true,
    poster: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "reel-2",
    title: "Suvas Ananta Villa Garden Tour",
    property: "Suvas Ananta 4 BHK Villa",
    views: 680,
    spotlight: false,
    poster: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
  },
];

const INITIAL_3D_REQUESTS = [
  {
    id: "3d-1",
    property: "4 BHK Ultra Luxury Penthouse",
    status: "DELIVERED",
    date: "02 Dec 2026",
  },
];

export default function BrokerMarketingPage() {
  const [listings, setListings] = useState(MARKETING_LISTINGS);
  const [reels, setReels] = useState(INITIAL_REELS);
  const [visionRequests, setVisionRequests] = useState(INITIAL_3D_REQUESTS);
  const [credits, setCredits] = useState(350);
  const [reelTitle, setReelTitle] = useState("");
  const [reelProperty, setReelProperty] = useState(MARKETING_LISTINGS[0].title);
  const [visionProperty, setVisionProperty] = useState(MARKETING_LISTINGS[1].title);
  const [qrTarget, setQrTarget] = useState(null);
  const [brochureTarget, setBrochureTarget] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("garcity_broker_credits");
      if (saved && !Number.isNaN(Number(saved))) {
        setCredits(Number(saved));
      }
    }
  }, []);

  const spendCredits = (cost) => {
    if (credits < cost) {
      notify(`Not enough Growth Credits (${credits} left). Top up in Subscription & Plans.`);
      return false;
    }
    const next = credits - cost;
    setCredits(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("garcity_broker_credits", String(next));
    }
    return true;
  };

  const handleUploadReel = (e) => {
    e.preventDefault();
    if (!reelTitle.trim()) return;
    setReels((prev) => [
      {
        id: `reel-${Date.now()}`,
        title: reelTitle.trim(),
        property: reelProperty,
        views: 1,
        spotlight: false,
        poster: MARKETING_LISTINGS[0].image,
      },
      ...prev,
    ]);
    setReelTitle("");
    notify("Property Reel uploaded to GarCity Shorts queue.");
  };

  const handleBoostReel = (id) => {
    if (!spendCredits(25)) return;
    setReels((prev) => prev.map((r) => (r.id === id ? { ...r, spotlight: true } : r)));
    notify("Reel Spotlight activated! (25 Growth Credits used)");
  };

  const handleRequest3DVision = () => {
    if (!spendCredits(50)) return;
    setVisionRequests((prev) => [
      {
        id: `3d-${Date.now()}`,
        property: visionProperty,
        status: "IN PRODUCTION",
        date: "Just now",
      },
      ...prev,
    ]);
    notify(`3D Vision tour requested for ${visionProperty} (50 Growth Credits used).`);
  };

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleCopyLink = (item) => {
    const url = `https://garcity.com/marketplace/property/${item.slug}`;
    if (typeof navigator !== "undefined") {
      navigator.clipboard?.writeText(url);
    }
    notify(`Copied shareable link for ${item.title}`);
  };

  const handleWhatsAppShare = (item) => {
    const url = `https://garcity.com/marketplace/property/${item.slug}`;
    const text = encodeURIComponent(
      `Check out ${item.title} in ${item.location} (${item.price}) on GarCity: ${url}`
    );
    if (typeof window !== "undefined") {
      window.open(`https://wa.me/?text=${text}`, "_blank");
    }
  };

  const handleToggleFeatured = (id) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFeatured: true, isPromoted: true } : item
      )
    );
    notify("Featured & Promoted listing request submitted for approval.");
  };

  const totalViews = listings.reduce((acc, l) => acc + l.views, 0);
  const totalInquiries = listings.reduce((acc, l) => acc + l.inquiries, 0);

  return (
    <DashboardLayout
      role="BROKER"
      title="Marketing & Property Sharing"
      subtitle="Share listings on WhatsApp & social media, generate QR codes & PDF brochures, and track views"
    >
      {toastMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-secondary border border-[#A78BFA]/40 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Digital Storefront (Microsite) + Growth Credits Banner */}
      <Card className="mb-6 bg-secondary/40 border-[#A78BFA]/40">
        <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold">Digital Storefront (Microsite)</h2>
                <Badge variant="default">LIVE</Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Shareable mini-website: <span className="font-mono text-foreground">https://garcity.com/agents/seller-shivalik</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1.5 text-xs">
              <Coins className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span className="tabular-nums font-bold">{credits} Growth Credits</span>
            </Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                navigator.clipboard?.writeText("https://garcity.com/agents/seller-shivalik");
                notify("Copied Digital Storefront microsite URL.");
              }}
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Microsite Link</span>
            </Button>
            <Button size="sm" asChild>
              <Link href="/agents/seller-shivalik">
                <span>Open Microsite</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Analytics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase block">
                Total Property Views
              </span>
              <span className="text-2xl font-bold text-card-foreground tabular-nums mt-1 block">
                {totalViews.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase block">
                Inquiry Analytics
              </span>
              <span className="text-2xl font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums mt-1 block">
                {totalInquiries} Leads
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase block">
                View-to-Lead Rate
              </span>
              <span className="text-2xl font-bold text-card-foreground tabular-nums mt-1 block">
                {((totalInquiries / (totalViews || 1)) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Marketing Cards */}
      <div className="space-y-4">
        {listings.map((item) => (
          <Card key={item.id} className="hover:border-[#A78BFA] transition-colors">
            <CardContent className="p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-24 h-20 rounded-xl object-cover border border-border shrink-0"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="text-base font-bold text-card-foreground">{item.title}</h3>
                    {item.isFeatured && (
                      <Badge variant="default">
                        <Star className="w-3 h-3" />
                        <span>Featured</span>
                      </Badge>
                    )}
                    {item.isPromoted && <Badge variant="secondary">Promoted</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.location} &bull; <span className="font-bold text-card-foreground">{item.price}</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.views} views &bull; {item.inquiries} inquiries
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
                <Button size="sm" onClick={() => handleWhatsAppShare(item)}>
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleCopyLink(item)}>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setQrTarget(item)}>
                  <QrCode className="w-3.5 h-3.5" />
                  <span>QR Code</span>
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setBrochureTarget(item)}>
                  <FileDown className="w-3.5 h-3.5" />
                  <span>PDF Brochure</span>
                </Button>
                {!item.isFeatured && (
                  <Button size="sm" variant="outline" onClick={() => handleToggleFeatured(item.id)}>
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>Promote</span>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Property Reels & Reel Spotlight + 3D Vision Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Video className="w-5 h-5 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Property Reels &amp; Reel Spotlight</span>
            </CardTitle>
            <CardDescription>
              Upload short property walkthrough reels and boost reach with Reel Spotlight (25 Growth Credits)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleUploadReel} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <Input
                required
                placeholder="Reel title (e.g. Sky Deck Tour)"
                value={reelTitle}
                onChange={(e) => setReelTitle(e.target.value)}
              />
              <select
                value={reelProperty}
                onChange={(e) => setReelProperty(e.target.value)}
                className="h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none"
              >
                {listings.map((l) => (
                  <option key={l.id} value={l.title}>{l.title}</option>
                ))}
              </select>
              <Button type="submit" size="sm">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Reel</span>
              </Button>
            </form>

            <div className="space-y-2.5">
              {reels.map((reel) => (
                <div
                  key={reel.id}
                  className="p-3 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={reel.poster}
                      alt={reel.title}
                      className="h-12 w-10 rounded-lg object-cover shrink-0 border border-border"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold truncate">{reel.title}</span>
                        {reel.spotlight && (
                          <Badge variant="default" className="text-[9px] gap-1">
                            <Sparkles className="w-2.5 h-2.5" />
                            <span>Reel Spotlight</span>
                          </Badge>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {reel.property} &bull; {reel.views.toLocaleString("en-IN")} views
                      </div>
                    </div>
                  </div>
                  {!reel.spotlight && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBoostReel(reel.id)}
                      className="shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Spotlight (25 Cr)</span>
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Glasses className="w-5 h-5 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>3D Vision Tour Studio</span>
            </CardTitle>
            <CardDescription>
              Commission immersive 3D property video &amp; virtual tours (50 Growth Credits)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2.5">
              <select
                value={visionProperty}
                onChange={(e) => setVisionProperty(e.target.value)}
                className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none"
              >
                {listings.map((l) => (
                  <option key={l.id} value={l.title}>{l.title}</option>
                ))}
              </select>
              <Button type="button" size="sm" className="w-full" onClick={handleRequest3DVision}>
                <Glasses className="w-3.5 h-3.5" />
                <span>Request 3D Vision Tour (50 Credits)</span>
              </Button>
            </div>

            <div className="space-y-2 pt-2 border-t border-border">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Recent 3D Vision Orders
              </div>
              {visionRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-2.5 rounded-xl bg-muted/40 border border-border flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-semibold truncate">{req.property}</div>
                    <div className="text-[10px] text-muted-foreground">{req.date}</div>
                  </div>
                  <Badge variant={req.status === "DELIVERED" ? "default" : "secondary"}>
                    {req.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* QR Code Modal */}
      <Dialog open={!!qrTarget} onOpenChange={(open) => !open && setQrTarget(null)}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader>
            <DialogTitle>Property QR Code</DialogTitle>
            <DialogDescription>{qrTarget?.title}</DialogDescription>
          </DialogHeader>
          <div className="mx-auto p-5 bg-white rounded-2xl border border-border w-fit">
            <svg viewBox="0 0 100 100" className="w-40 h-40 text-[#09090B]">
              <rect x="6" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="14" y="14" width="10" height="10" fill="currentColor" />
              <rect x="68" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="76" y="14" width="10" height="10" fill="currentColor" />
              <rect x="6" y="68" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
              <rect x="14" y="76" width="10" height="10" fill="currentColor" />
              <rect x="42" y="10" width="8" height="8" fill="currentColor" />
              <rect x="52" y="22" width="8" height="8" fill="currentColor" />
              <rect x="40" y="40" width="12" height="12" fill="currentColor" />
              <rect x="58" y="44" width="10" height="10" fill="currentColor" />
              <rect x="42" y="62" width="8" height="16" fill="currentColor" />
              <rect x="64" y="68" width="12" height="10" fill="currentColor" />
              <rect x="80" y="78" width="12" height="12" fill="currentColor" />
            </svg>
          </div>
          <p className="text-xs text-muted-foreground">
            Scan to open https://garcity.com/marketplace/property/{qrTarget?.slug}
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQrTarget(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Brochure Preview & Download PDF Modal */}
      <Dialog open={!!brochureTarget} onOpenChange={(open) => !open && setBrochureTarget(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Property Brochure Preview</DialogTitle>
            <DialogDescription>GarCity Verified Broker Marketing Sheet</DialogDescription>
          </DialogHeader>
          {brochureTarget && (
            <div className="space-y-4">
              <img
                src={brochureTarget.image}
                alt={brochureTarget.title}
                className="w-full h-48 object-cover rounded-xl border border-border"
              />
              <div>
                <h3 className="text-lg font-bold text-card-foreground">{brochureTarget.title}</h3>
                <p className="text-xs text-muted-foreground">{brochureTarget.location}</p>
                <div className="text-xl font-bold text-[#4F46E5] dark:text-[#A78BFA] mt-2">
                  {brochureTarget.price}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setBrochureTarget(null)}>Close</Button>
            <Button onClick={() => window.print()}>
              <FileDown className="w-3.5 h-3.5" />
              <span>Download / Print PDF</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
