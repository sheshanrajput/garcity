"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Calendar,
  ShieldCheck,
  Clock,
  FileText,
  MessageSquare,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const DEAL_TABS = [
  { key: "ALL", label: "All Deals" },
  { key: "NEW", label: "New Deals" },
  { key: "NEGOTIATION", label: "Negotiation" },
  { key: "CONFIRMED", label: "Deal Confirmation" },
  { key: "BOOKING", label: "Booking in Progress" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

export default function BrokerDealsPage() {
  const [deals, setDeals] = useState([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [timelineDeal, setTimelineDeal] = useState(null);
  const [newOfferNote, setNewOfferNote] = useState("");

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchDeals();
  }, [backendUrl]);

  async function fetchDeals() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/broker/deals`, { headers });
      if (res.ok) {
        const json = await res.json();
        setDeals(
          (json.data || []).map((d) => ({
            ...d,
            sellerName: d.sellerName || "Vikram Patel",
            negotiationHistory: d.negotiationHistory || [
              { date: "3 days ago", note: "Initial asking price ₹2.55 Cr" },
              { date: "Yesterday", note: "Counter offer accepted at ₹2.45 Cr" },
            ],
            documents: d.documents || ["Token Receipt.pdf", "MOU Draft.pdf"],
          }))
        );
      } else {
        setDeals([
          {
            id: "deal-1",
            bookingReference: "GC-BOK-2026-0081",
            bookingDate: new Date(Date.now() - 86400000 * 5).toISOString(),
            dealAmount: 24500000,
            tokenPaid: 1000000,
            status: "CONFIRMED",
            commissionRate: "2.0%",
            commissionAmount: 490000,
            commissionStatus: "APPROVED",
            sellerName: "Vikram Patel",
            negotiationHistory: [
              { date: "5 days ago", note: "Initial asking price ₹2.55 Cr" },
              { date: "2 days ago", note: "Buyer countered ₹2.42 Cr, settled at ₹2.45 Cr" },
            ],
            documents: ["Token_Receipt_0081.pdf", "Agreement_to_Sell.pdf"],
            property: {
              title: "4 BHK Ultra Luxury Penthouse",
              location: { name: "Bodakdev", city: "Ahmedabad" },
            },
            buyer: {
              email: "aarav.buyer@garcity.com",
              phone: "+91 98251 11223",
              profile: { firstName: "Aarav", lastName: "Shah" },
            },
          },
          {
            id: "deal-2",
            bookingReference: "GC-BOK-2026-0094",
            bookingDate: new Date().toISOString(),
            dealAmount: 9800000,
            tokenPaid: 500000,
            status: "NEGOTIATION",
            commissionRate: "2.0%",
            commissionAmount: 196000,
            commissionStatus: "PENDING_CONFIRMATION",
            sellerName: "Ananya Joshi",
            negotiationHistory: [
              { date: "Today 10:30 AM", note: "Buyer requested 2nd covered parking included in ₹98 Lakh" },
            ],
            documents: ["Offer_Sheet_0094.pdf"],
            property: {
              title: "Modern 3 BHK High-Rise Apartment",
              location: { name: "Shela", city: "Ahmedabad" },
            },
            buyer: {
              email: "neha.buyer@garcity.com",
              phone: "+91 98252 22334",
              profile: { firstName: "Neha", lastName: "Patel" },
            },
          },
          {
            id: "deal-3",
            bookingReference: "GC-BOK-2026-0062",
            bookingDate: new Date(Date.now() - 86400000 * 14).toISOString(),
            dealAmount: 18500000,
            tokenPaid: 18500000,
            status: "COMPLETED",
            commissionRate: "2.0%",
            commissionAmount: 370000,
            commissionStatus: "CLEARED",
            sellerName: "Suvas Brickton Projects",
            negotiationHistory: [
              { date: "14 days ago", note: "Deal closed at ₹1.85 Cr with modular kitchen package" },
            ],
            documents: ["Registered_Sale_Deed.pdf", "RERA_Allotment.pdf"],
            property: {
              title: "Suvas Ananta 4 BHK Villa",
              location: { name: "Kasindra", city: "Ahmedabad" },
            },
            buyer: {
              email: "rohan.desai@garcity.com",
              phone: "+91 98250 11003",
              profile: { firstName: "Rohan", lastName: "Desai" },
            },
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to load deals:", err);
    } finally {
      setLoading(false);
    }
  }

  function formatPrice(val) {
    if (!val) return "₹0";
    const num = Number(val);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
    return `₹${num.toLocaleString("en-IN")}`;
  }

  const handleStatusChange = (dealId, nextStatus) => {
    setDeals((prev) =>
      prev.map((d) => (d.id === dealId ? { ...d, status: nextStatus } : d))
    );
  };

  const handleAddNegotiationNote = (e) => {
    e.preventDefault();
    if (!timelineDeal || !newOfferNote.trim()) return;
    const entry = { date: "Just now", note: newOfferNote.trim() };
    setDeals((prev) =>
      prev.map((d) =>
        d.id === timelineDeal.id
          ? { ...d, negotiationHistory: [...(d.negotiationHistory || []), entry] }
          : d
      )
    );
    setTimelineDeal((prev) => ({
      ...prev,
      negotiationHistory: [...(prev.negotiationHistory || []), entry],
    }));
    setNewOfferNote("");
  };

  const filtered = deals.filter((d) => {
    if (filterStatus === "ALL") return true;
    return d.status === filterStatus;
  });

  const totalVolume = deals.reduce((acc, d) => acc + (d.dealAmount || 0), 0);
  const totalCommission = deals.reduce((acc, d) => acc + (d.commissionAmount || 0), 0);

  return (
    <DashboardLayout
      role="BROKER"
      title="Deal & Negotiation Management"
      subtitle="Track negotiation history, buyer/seller details, token amounts, deal documents, and closure timelines"
      actions={
        <Button variant="default" size="sm" asChild>
          <Link href="/dashboard/broker/commissions">
            <span>View Commissions Ledger</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </Button>
      }
    >
      {/* Pipeline Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="border-l-4 border-l-[#4F46E5]">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
              Total Pipeline Volume
            </span>
            <span className="text-2xl font-bold text-card-foreground tabular-nums">
              {formatPrice(totalVolume)}
            </span>
            <span className="text-xs text-muted-foreground block mt-1">
              Across {deals.length} active bookings
            </span>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-[#A78BFA]">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
              Total Brokerage (2.0%)
            </span>
            <span className="text-2xl font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
              {formatPrice(totalCommission)}
            </span>
            <span className="text-xs text-muted-foreground block mt-1">
              Direct payout upon deed registration
            </span>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-[#334155] dark:border-l-[#A78BFA]">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
              Confirmed & Completed
            </span>
            <span className="text-2xl font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
              {deals.filter((d) => d.status === "CONFIRMED" || d.status === "COMPLETED").length} / {deals.length}
            </span>
            <span className="text-xs text-muted-foreground block mt-1">
              Token advance verified
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Filter Tabs */}
      <Tabs value={filterStatus} onValueChange={setFilterStatus} className="mb-6 overflow-x-auto">
        <TabsList className="w-max">
          {DEAL_TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Deals List */}
      {loading ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            Loading deals pipeline...
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center mb-4">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-card-foreground">No Deals Found</h3>
            <p className="text-muted-foreground text-xs mt-1 max-w-md mx-auto">
              Bookings generated from your leads and represented properties will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((deal) => (
            <Card key={deal.id} className="hover:border-[#A78BFA] transition-colors">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-border">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <Badge variant="secondary" className="tracking-wider">
                        REF: {deal.bookingReference}
                      </Badge>
                      <Badge variant={deal.status === "CONFIRMED" || deal.status === "COMPLETED" ? "default" : "outline"}>
                        {deal.status}
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-card-foreground">{deal.property?.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                        {deal.property?.location?.name || "Ahmedabad"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(deal.bookingDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={deal.status}
                      onChange={(e) => handleStatusChange(deal.id, e.target.value)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-input bg-card text-foreground outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="NEW">New Deal</option>
                      <option value="NEGOTIATION">Negotiation in Progress</option>
                      <option value="CONFIRMED">Deal Confirmation</option>
                      <option value="BOOKING">Booking in Progress</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                    <div className="text-left lg:text-right">
                      <span className="text-[11px] text-muted-foreground font-semibold uppercase block">
                        Final Deal Value
                      </span>
                      <span className="text-xl font-bold text-card-foreground tabular-nums">
                        {formatPrice(deal.dealAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Deal Breakdown Matrix */}
                <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border text-xs space-y-1.5">
                    <span className="font-bold text-muted-foreground block uppercase tracking-wider text-[10px]">
                      Buyer & Seller Details
                    </span>
                    <p className="font-bold text-card-foreground text-sm">
                      Buyer: {deal.buyer?.profile?.firstName} {deal.buyer?.profile?.lastName || "Buyer"}
                    </p>
                    <p className="text-muted-foreground">Seller: {deal.sellerName || "Vikram Patel"}</p>
                    <p className="text-muted-foreground flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                      <span>{deal.buyer?.phone || "No phone"}</span>
                    </p>
                    <p className="text-muted-foreground flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      <span className="truncate">{deal.buyer?.email}</span>
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border text-xs space-y-1.5">
                    <span className="font-bold text-muted-foreground block uppercase tracking-wider text-[10px]">
                      Token & Payment Progress
                    </span>
                    <p className="font-bold text-card-foreground text-sm">
                      Token Paid:{" "}
                      <span className="text-[#4F46E5] dark:text-[#A78BFA]">
                        {formatPrice(deal.tokenPaid)}
                      </span>
                    </p>
                    <p className="text-muted-foreground">
                      Balance: {formatPrice(deal.dealAmount - deal.tokenPaid)}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <Badge variant="secondary">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Escrow Protected</span>
                      </Badge>
                      <Badge variant="outline">
                        <FileText className="w-3 h-3" />
                        <span>{(deal.documents || []).length} Docs</span>
                      </Badge>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-secondary/40 border border-[#A78BFA]/40 text-xs flex flex-col justify-between space-y-2">
                    <div>
                      <span className="font-bold text-[#4F46E5] dark:text-[#A78BFA] block uppercase tracking-wider text-[10px]">
                        Brokerage Fee (2.0%)
                      </span>
                      <p className="text-lg font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums mt-0.5">
                        {formatPrice(deal.commissionAmount)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => setTimelineDeal(deal)}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>Negotiation History & Docs</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Negotiation History, Deal Documents & Timeline Dialog */}
      <Dialog open={!!timelineDeal} onOpenChange={(open) => !open && setTimelineDeal(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Negotiation History & Deal Timeline</DialogTitle>
            <DialogDescription>
              {timelineDeal?.bookingReference} &bull; {timelineDeal?.property?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-xs">
            <div className="space-y-2">
              <div className="font-bold uppercase tracking-wider text-[10px] text-muted-foreground">
                Negotiation Log
              </div>
              {(timelineDeal?.negotiationHistory || []).map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-muted/50 border border-border">
                  <div className="font-semibold text-card-foreground flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>{item.note}</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{item.date}</div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddNegotiationNote} className="flex gap-2">
              <Input
                value={newOfferNote}
                onChange={(e) => setNewOfferNote(e.target.value)}
                placeholder="Log new counter-offer or negotiation note..."
              />
              <Button type="submit" size="sm">Add</Button>
            </form>

            <div className="space-y-2 pt-2 border-t border-border">
              <div className="font-bold uppercase tracking-wider text-[10px] text-muted-foreground">
                Deal Documents
              </div>
              <div className="flex flex-wrap gap-2">
                {(timelineDeal?.documents || []).map((doc) => (
                  <Badge key={doc} variant="secondary" className="py-1 px-2.5">
                    <FileText className="w-3 h-3" />
                    <span>{doc}</span>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setTimelineDeal(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
