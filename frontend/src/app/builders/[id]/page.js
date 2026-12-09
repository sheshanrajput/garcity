"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  BadgeCheck,
  MapPin,
  ArrowLeft,
  Calendar,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import BuyerTopHeader from "@/components/common/BuyerTopHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const BUILDERS = {
  "shivalik-group": {
    name: "Shivalik Group",
    established: 1998,
    deliveredCount: 42,
    ongoingCount: 9,
    hq: "Bodakdev, Ahmedabad",
    description:
      "One of Gujarat's premier real estate developers delivering RERA-compliant luxury residences and commercial landmarks across Ahmedabad & GIFT City.",
    offers: [
      "Zero Floor-Rise Charges on 3 & 4 BHK Units",
      "Flexible 20:80 Construction-Linked Payment Plan",
    ],
    projects: [
      {
        slug: "4-bhk-ultra-luxury-penthouse-bodakdev",
        title: "Bodakdev Sky Penthouse",
        configs: "4 BHK Penthouse",
        price: "₹1.35 L / mo",
        status: "Ready to Move",
      },
      {
        slug: "shilp-celesta-bopal-ahmedabad",
        title: "Shilp Celesta",
        configs: "3 BHK & 4 BHK",
        price: "₹94.50 L - 1.28 Cr",
        status: "Jun 2027",
      },
    ],
  },
};

export default function BuilderProfilePage() {
  const params = useParams();
  const builder = BUILDERS[params?.id] || BUILDERS["shivalik-group"];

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
          <CardContent className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold">{builder.name}</h1>
                    <Badge variant="secondary" className="gap-1">
                      <BadgeCheck className="w-3 h-3" />
                      <span>Trusted Developer</span>
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Est. {builder.established}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {builder.hq}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 shrink-0">
                <div className="p-3 rounded-xl bg-muted/50 border border-border text-center">
                  <div className="text-lg font-bold tabular-nums">{builder.deliveredCount}+</div>
                  <div className="text-[10px] uppercase text-muted-foreground">Delivered</div>
                </div>
                <div className="p-3 rounded-xl bg-muted/50 border border-border text-center">
                  <div className="text-lg font-bold tabular-nums text-[#4F46E5] dark:text-[#A78BFA]">
                    {builder.ongoingCount}
                  </div>
                  <div className="text-[10px] uppercase text-muted-foreground">Ongoing</div>
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {builder.description}
            </p>
          </CardContent>
        </Card>

        {/* Project Offers */}
        <Card className="bg-secondary/40">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Active Developer Project Offers</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {builder.offers.map((offer) => (
              <div
                key={offer}
                className="p-3 rounded-xl bg-card border border-border text-xs font-semibold flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{offer}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Developer Projects & BHK Configurations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Featured Projects &amp; BHK Configurations</CardTitle>
            <CardDescription>Explore verified new launches and ready-to-move developments</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {builder.projects.map((p) => (
              <div
                key={p.slug}
                className="p-4 rounded-xl border border-border flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">{p.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    {p.configs} &bull; {p.status}
                  </div>
                  <div className="text-sm font-bold text-[#4F46E5] dark:text-[#A78BFA] mt-1 tabular-nums">
                    {p.price}
                  </div>
                </div>
                <Button size="sm" asChild>
                  <Link href={`/marketplace/property/${p.slug}`}>Explore</Link>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
