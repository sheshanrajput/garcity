"use client";

import { useState } from "react";
import {
  Sparkles,
  MapPin,
  BedDouble,
  IndianRupee,
  BellRing,
  MessageCircle,
  Copy,
  CheckCircle2,
  Building2,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const MATCH_SUGGESTIONS = [
  {
    id: "match-1",
    mode: "BUYER",
    customerName: "Aarav Shah",
    customerBudget: "₹1.80 Cr - ₹2.60 Cr",
    customerLocation: "Bodakdev, Ahmedabad",
    customerBHK: "4 BHK Penthouse / Villa",
    propertyTitle: "4 BHK Ultra Luxury Penthouse",
    propertyPrice: "₹2.45 Cr",
    propertyLocation: "Bodakdev, Ahmedabad",
    propertyType: "4 BHK Penthouse",
    matchScore: 98,
    reasons: ["Exact Budget Match", "Exact Locality Match", "4 BHK Match"],
  },
  {
    id: "match-2",
    mode: "BUYER",
    customerName: "Priya Mehta",
    customerBudget: "₹1.40 Cr - ₹2.10 Cr",
    customerLocation: "Kasindra / South Bopal",
    customerBHK: "4 BHK Villa",
    propertyTitle: "Suvas Ananta 4 BHK Villa",
    propertyPrice: "₹1.85 Cr",
    propertyLocation: "Kasindra, Ahmedabad",
    propertyType: "4 BHK Villa",
    matchScore: 94,
    reasons: ["Within Budget", "4 BHK Villa Match", "Zero Brokerage"],
  },
  {
    id: "match-3",
    mode: "TENANT",
    customerName: "Rohan Desai (IT Corp)",
    customerBudget: "₹1.00 L - ₹1.60 L / mo",
    customerLocation: "SG Highway / GIFT City",
    customerBHK: "Commercial Office",
    propertyTitle: "SG Highway Corporate Office Floor",
    propertyPrice: "₹1.45 L / mo",
    propertyLocation: "SG Highway, Ahmedabad",
    propertyType: "Commercial Office",
    matchScore: 96,
    reasons: ["Rental Budget Match", "SG Highway Corridor", "2,200 sq.ft Ready"],
  },
];

export default function BrokerMatchingPage() {
  const [mode, setMode] = useState("ALL");
  const [autoNotify, setAutoNotify] = useState(true);
  const [toastMsg, setToastMsg] = useState(null);

  const filtered = MATCH_SUGGESTIONS.filter((m) => mode === "ALL" || m.mode === mode);

  const handleShareWhatsApp = (match) => {
    const text = encodeURIComponent(
      `Hi ${match.customerName}, I found a ${match.matchScore}% matching property for you on GarCity: ${match.propertyTitle} in ${match.propertyLocation} at ${match.propertyPrice}. Let's schedule a site visit!`
    );
    if (typeof window !== "undefined") {
      window.open(`https://wa.me/?text=${text}`, "_blank");
    }
  };

  const handleCopyLink = (match) => {
    if (typeof navigator !== "undefined") {
      navigator.clipboard?.writeText(`https://garcity.com/marketplace?match=${match.id}`);
    }
    setToastMsg(`Copied matching property link for ${match.customerName}.`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <DashboardLayout
      role="BROKER"
      title="Automated Property Matching"
      subtitle="Match buyers and tenants with inventory based on budget, Gujarat location, and BHK/type"
      actions={
        <Button
          variant={autoNotify ? "default" : "outline"}
          size="sm"
          onClick={() => {
            setAutoNotify(!autoNotify);
            setToastMsg(
              !autoNotify
                ? "Automated broker match alerts enabled."
                : "Automated broker match alerts paused."
            );
            setTimeout(() => setToastMsg(null), 3000);
          }}
        >
          <BellRing className="w-3.5 h-3.5" />
          <span>{autoNotify ? "Match Alerts: ON" : "Match Alerts: OFF"}</span>
        </Button>
      }
    >
      {toastMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-secondary border border-[#A78BFA]/40 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
          <span>{toastMsg}</span>
        </div>
      )}

      <Tabs value={mode} onValueChange={setMode} className="mb-6">
        <TabsList>
          <TabsTrigger value="ALL">All Matches ({MATCH_SUGGESTIONS.length})</TabsTrigger>
          <TabsTrigger value="BUYER">Buyer Matches</TabsTrigger>
          <TabsTrigger value="TENANT">Tenant Rental Matches</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="space-y-4">
        {filtered.map((match) => (
          <Card key={match.id} className="hover:border-[#A78BFA] transition-colors">
            <CardHeader className="flex-row items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle className="text-sm">{match.customerName} ↔ {match.propertyTitle}</CardTitle>
                  <CardDescription>{match.mode} Requirement Match</CardDescription>
                </div>
              </div>
              <Badge variant="default" className="text-xs px-3 py-1">
                {match.matchScore}% Match
              </Badge>
            </CardHeader>

            <CardContent className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-4 p-3.5 rounded-xl bg-muted/40 border border-border text-xs space-y-1">
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                  Customer Criteria
                </span>
                <div className="font-bold text-card-foreground flex items-center gap-1.5">
                  <IndianRupee className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <span>{match.customerBudget}</span>
                </div>
                <div className="text-muted-foreground flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{match.customerLocation}</span>
                </div>
                <div className="text-muted-foreground flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5" />
                  <span>{match.customerBHK}</span>
                </div>
              </div>

              <div className="lg:col-span-5 p-3.5 rounded-xl bg-muted/40 border border-border text-xs space-y-1.5">
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                  Matched Property
                </span>
                <div className="font-bold text-card-foreground flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <span>{match.propertyTitle} ({match.propertyPrice})</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {match.reasons.map((r) => (
                    <Badge key={r} variant="secondary">{r}</Badge>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3 flex flex-col gap-2">
                <Button size="sm" onClick={() => handleShareWhatsApp(match)}>
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Share on WhatsApp</span>
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleCopyLink(match)}>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Match Link</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
