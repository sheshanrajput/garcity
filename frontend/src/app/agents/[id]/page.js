"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import {
  BadgeCheck,
  Star,
  Phone,
  MapPin,
  Building2,
  ArrowLeft,
  Award,
  ShieldCheck,
} from "lucide-react";
import BuyerTopHeader from "@/components/common/BuyerTopHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const AGENTS_MAP = {
  "seller-shivalik": {
    name: "Shivalik Realty Desk",
    initials: "SR",
    role: "Direct Builder Partner",
    reraId: "PR/GJ/AHMEDABAD/AGT/00418",
    experience: "14 Years",
    listings: 68,
    rating: "4.9",
    reviewsCount: 142,
    phone: "+91 98250 41209",
    localities: ["Bodakdev", "SG Highway", "Ambli"],
    bio: "Specialising in ultra-luxury residences, penthouses, and Grade-A commercial spaces across West Ahmedabad.",
    featuredListings: [
      {
        slug: "4-bhk-ultra-luxury-penthouse-bodakdev",
        title: "Bodakdev Sky Penthouse",
        price: "₹1.35 L / month",
        config: "4 BHK Penthouse",
        locality: "Bodakdev, Ahmedabad",
      },
      {
        slug: "shilp-celesta-bopal-ahmedabad",
        title: "Shilp Celesta",
        price: "₹94.50 L - 1.28 Cr",
        config: "3 BHK Residences",
        locality: "South Bopal, Ahmedabad",
      },
    ],
  },
  "seller-suvas": {
    name: "Suvas Brickton LLP",
    initials: "SB",
    role: "Luxury Villa Expert",
    reraId: "PR/GJ/AHMEDABAD/AGT/00892",
    experience: "9 Years",
    listings: 42,
    rating: "4.8",
    reviewsCount: 86,
    phone: "+91 98795 11840",
    localities: ["Kasindra", "Bopal", "Shela"],
    bio: "Zero-brokerage plotted developments and gated villa communities across South & West Ahmedabad.",
    featuredListings: [
      {
        slug: "suvas-ananta-kasindra-ahmedabad",
        title: "Suvas Ananta",
        price: "₹1.44 Cr - 2.07 Cr",
        config: "4 BHK Villa",
        locality: "Kasindra, Ahmedabad",
      },
    ],
  },
  "seller-parkview": {
    name: "Parkview Advisors",
    initials: "PA",
    role: "RERA Certified Advisor",
    reraId: "PR/GJ/AHMEDABAD/AGT/00511",
    experience: "11 Years",
    listings: 104,
    rating: "4.9",
    reviewsCount: 195,
    phone: "+91 99099 73521",
    localities: ["Ambawadi", "Navrangpura", "Satellite"],
    bio: "End-to-end RERA documentation, home loan advisory, and ready-to-move luxury apartment specialists.",
    featuredListings: [
      {
        slug: "parkview-h9-ambawadi-ahmedabad",
        title: "Parkview H9",
        price: "₹2.50 Cr - 3.40 Cr",
        config: "4 BHK Ultra-Luxury",
        locality: "Ambawadi, Ahmedabad",
      },
    ],
  },
};

export default function AgentMicrositePage() {
  const params = useParams();
  const agent = AGENTS_MAP[params?.id] || AGENTS_MAP["seller-shivalik"];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans overflow-x-clip">
      <BuyerTopHeader city="Ahmedabad" />

      <main className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
        <Link
          href="/dashboard/buyer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] dark:text-[#A78BFA] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Buyer Portal</span>
        </Link>

        <Card>
          <CardContent className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-[#4F46E5] text-white text-xl font-extrabold flex items-center justify-center shrink-0">
                {agent.initials}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold">{agent.name}</h1>
                  <Badge variant="default" className="gap-1">
                    <BadgeCheck className="w-3 h-3" />
                    <span>Featured Agent</span>
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{agent.bio}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-1">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {agent.rating} ({agent.reviewsCount} Reviews)
                  </span>
                  <span>&bull;</span>
                  <span>{agent.experience} Experience</span>
                  <span>&bull;</span>
                  <span>{agent.listings} Active Listings</span>
                </div>
                <div className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <span>GujRERA ID: {agent.reraId}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <Button asChild>
                <a href={`tel:${agent.phone.replace(/\s+/g, "")}`}>
                  <Phone className="w-4 h-4" />
                  <span>Call {agent.phone}</span>
                </a>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/builders/shivalik-group">
                  <Award className="w-4 h-4" />
                  <span>View Partner Builder</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Localities Covered</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {agent.localities.map((loc) => (
                <Badge key={loc} variant="secondary">
                  <MapPin className="w-3 h-3 mr-1" />
                  {loc}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                <span>Featured Properties Managed</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {agent.featuredListings.map((item) => (
                <div
                  key={item.slug}
                  className="p-3.5 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-sm">{item.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.config} &bull; {item.locality}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                      {item.price}
                    </span>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/marketplace/property/${item.slug}`}>View</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
