"use client";

import { useState } from "react";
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
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export default function BrokerMarketingPage() {
  const [listings, setListings] = useState(MARKETING_LISTINGS);
  const [qrTarget, setQrTarget] = useState(null);
  const [brochureTarget, setBrochureTarget] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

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
