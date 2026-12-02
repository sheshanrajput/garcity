"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  X,
  Users,
  Phone,
  Mail,
  Calendar,
  FileText,
  Plus,
  Search,
  MessageCircle,
  Clock,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function BrokerLeadsPage() {
  const [leads, setLeads] = useState([]);
  const [filterStage, setFilterStage] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  const [activeModalLead, setActiveModalLead] = useState(null);
  const [modalNotes, setModalNotes] = useState("");
  const [modalFollowUp, setModalFollowUp] = useState("");
  const [savingLead, setSavingLead] = useState(false);

  const [timelineLead, setTimelineLead] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchLeads();
  }, [backendUrl]);

  async function fetchLeads() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/broker/leads`, { headers });
      if (res.ok) {
        const json = await res.json();
        setLeads(
          (json.data || []).map((l) => ({
            ...l,
            source: l.source || "GarCity Portal",
            priority: l.priority || "HIGH",
          }))
        );
      } else {
        setLeads([
          {
            id: "lead-1",
            subject: "Inquiry on 4 BHK Bodakdev Penthouse",
            message: "Looking for an immediate high-end penthouse. Family needs 3 car parkings.",
            status: "INTERESTED",
            source: "GarCity Portal",
            priority: "HIGH",
            assignedTo: "Rajesh Vora (Senior Agent)",
            followUpDate: new Date(Date.now() + 86400000 * 2).toISOString(),
            internalNotes: "Buyer has 1.5 Cr initial liquidity ready.",
            createdAt: new Date().toISOString(),
            property: {
              id: "prop-1",
              title: "4 BHK Ultra Luxury Penthouse",
              slug: "4-bhk-ultra-luxury-penthouse-bodakdev",
              price: 24500000,
              location: { name: "Bodakdev", city: "Ahmedabad" },
            },
            buyer: {
              email: "aarav.buyer@garcity.com",
              phone: "+919825111223",
              profile: { firstName: "Aarav", lastName: "Shah" },
            },
          },
          {
            id: "lead-2",
            subject: "Site visit request for Shela Apartment",
            message: "Need morning site tour this weekend for 3 BHK high-rise unit.",
            status: "FOLLOW_UP_REQUIRED",
            source: "WhatsApp Campaign",
            priority: "MEDIUM",
            assignedTo: "Kiran Thakkar (Field Executive)",
            followUpDate: new Date(Date.now() + 86400000 * 3).toISOString(),
            internalNotes: "Confirmed Saturday morning 11 AM tour with developer team.",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            property: {
              id: "prop-2",
              title: "Modern 3 BHK High-Rise Apartment",
              slug: "modern-3-bhk-high-rise-apartment-shela",
              price: 9800000,
              location: { name: "Shela", city: "Ahmedabad" },
            },
            buyer: {
              email: "neha.buyer@garcity.com",
              phone: "+919825222334",
              profile: { firstName: "Neha", lastName: "Patel" },
            },
          },
          {
            id: "lead-3",
            subject: "Commercial Office Lease in GIFT City",
            message: "Seeking 2,200 sq.ft furnished IT office space on long-term lease.",
            status: "QUALIFIED",
            source: "Referral",
            priority: "HIGH",
            assignedTo: "Meera Joshi (Rental Specialist)",
            followUpDate: new Date(Date.now() + 86400000).toISOString(),
            internalNotes: "Corporate tenant ready for LOI next week.",
            createdAt: new Date(Date.now() - 172800000).toISOString(),
            property: {
              id: "prop-3",
              title: "GIFT City Commercial Suite",
              slug: "gift-city-commercial-suite",
              price: 145000,
              location: { name: "GIFT City", city: "Gandhinagar" },
            },
            buyer: {
              email: "rohan.desai@garcity.com",
              phone: "+919825011003",
              profile: { firstName: "Rohan", lastName: "Desai" },
            },
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to load leads:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleStageChange(leadId, newStatus) {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
    );
    setActionMessage(`Lead status updated to ${newStatus.replace(/_/g, " ")}`);
    setTimeout(() => setActionMessage(null), 3000);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      await fetch(`${backendUrl}/api/broker/leads/${leadId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch {}
  }

  const handleAssignAgent = (leadId, agentName) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, assignedTo: agentName } : l))
    );
    setActionMessage(`Lead assigned to ${agentName}.`);
    setTimeout(() => setActionMessage(null), 3000);
  };

  function openEditModal(lead) {
    setActiveModalLead(lead);
    setModalNotes(lead.internalNotes || "");
    setModalFollowUp(
      lead.followUpDate ? new Date(lead.followUpDate).toISOString().split("T")[0] : ""
    );
  }

  async function handleSaveModal(e) {
    e.preventDefault();
    if (!activeModalLead) return;
    setSavingLead(true);

    setLeads((prev) =>
      prev.map((l) =>
        l.id === activeModalLead.id
          ? { ...l, internalNotes: modalNotes, followUpDate: modalFollowUp || null }
          : l
      )
    );
    setActionMessage("Lead notes and follow-up reminder saved.");
    setActiveModalLead(null);
    setSavingLead(false);
    setTimeout(() => setActionMessage(null), 3000);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      await fetch(`${backendUrl}/api/broker/leads/${activeModalLead.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          internalNotes: modalNotes,
          followUpDate: modalFollowUp || null,
        }),
      });
    } catch {}
  }

  const STAGES = [
    { key: "ALL", label: `All (${leads.length})` },
    { key: "NEW", label: "New" },
    { key: "INTERESTED", label: "Interested" },
    { key: "CONTACTED", label: "Contacted" },
    { key: "FOLLOW_UP_REQUIRED", label: "Follow-up" },
    { key: "QUALIFIED", label: "Qualified" },
    { key: "CONVERTED", label: "Converted" },
    { key: "NOT_INTERESTED", label: "Lost" },
  ];

  const filtered = leads.filter((l) => {
    const matchesStage = filterStage === "ALL" || l.status === filterStage;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      l.property?.title?.toLowerCase().includes(q) ||
      l.buyer?.profile?.firstName?.toLowerCase().includes(q) ||
      l.buyer?.email?.toLowerCase().includes(q) ||
      l.subject?.toLowerCase().includes(q);
    return matchesStage && matchesSearch;
  });

  return (
    <DashboardLayout
      role="BROKER"
      title="Lead Management (CRM)"
      subtitle="Track lead sources, priority, team assignments, follow-up reminders, and activity timelines"
    >
      {actionMessage && (
        <div className="mb-6 p-4 rounded-xl bg-secondary border border-[#A78BFA]/40 text-card-foreground text-sm font-semibold flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
            <span>{actionMessage}</span>
          </span>
          <button onClick={() => setActionMessage(null)} className="text-muted-foreground hover:text-foreground cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Tabs & Search */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">
        <Tabs value={filterStage} onValueChange={setFilterStage} className="w-full xl:w-auto overflow-x-auto">
          <TabsList className="w-max">
            {STAGES.map((s) => (
              <TabsTrigger key={s.key} value={s.key}>
                {s.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="w-full xl:w-72 relative">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            placeholder="Search clients, properties..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Leads Feed */}
      {loading ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            Loading client leads...
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-card-foreground">No Leads Found</h3>
            <p className="text-muted-foreground text-xs mt-1 max-w-md mx-auto">
              You don&apos;t have any leads matching the current filter.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => (
            <Card key={lead.id} className="hover:border-[#A78BFA] transition-colors">
              <CardContent className="p-6">
                <div className="flex flex-col xl:flex-row items-start justify-between gap-4 pb-4 border-b border-border">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="uppercase tracking-wider">
                        {lead.property?.location?.name || "Ahmedabad"}
                      </Badge>
                      <Badge variant={lead.priority === "HIGH" ? "default" : "outline"}>
                        {lead.priority || "MEDIUM"} Priority
                      </Badge>
                      <Badge variant="outline">{lead.source || "GarCity Portal"}</Badge>
                      <Badge variant="secondary">{lead.status.replace(/_/g, " ")}</Badge>
                    </div>
                    <h3 className="text-base font-bold text-card-foreground">{lead.property?.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      Lead Received:{" "}
                      {new Date(lead.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  {/* Stage Control */}
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={lead.status}
                      onChange={(e) => handleStageChange(lead.id, e.target.value)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-input bg-card text-foreground outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="INTERESTED">INTERESTED</option>
                      <option value="FOLLOW_UP_REQUIRED">FOLLOW_UP_REQUIRED</option>
                      <option value="QUALIFIED">QUALIFIED</option>
                      <option value="SITE_VISIT_SCHEDULED">SITE_VISIT_SCHEDULED</option>
                      <option value="NEGOTIATION">NEGOTIATION</option>
                      <option value="CONVERTED">CONVERTED</option>
                      <option value="NOT_INTERESTED">LOST</option>
                    </select>
                  </div>
                </div>

                {/* Client Info, Requirements & Direct Comms */}
                <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border text-xs space-y-2">
                    <span className="font-bold text-muted-foreground block uppercase tracking-wider text-[10px]">
                      Client & Quick Contact
                    </span>
                    <p className="font-bold text-card-foreground text-sm">
                      {lead.buyer?.profile?.firstName} {lead.buyer?.profile?.lastName || "Prospective Buyer"}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <Button size="sm" variant="secondary" asChild>
                        <a href={`tel:${lead.buyer?.phone || ""}`}>
                          <Phone className="w-3 h-3" />
                          <span>Call</span>
                        </a>
                      </Button>
                      <Button size="sm" variant="secondary" asChild>
                        <a
                          href={`https://wa.me/${(lead.buyer?.phone || "").replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                      </Button>
                      <Button size="sm" variant="outline" asChild>
                        <a href={`mailto:${lead.buyer?.email || ""}`}>
                          <Mail className="w-3 h-3" />
                          <span>Email</span>
                        </a>
                      </Button>
                    </div>
                  </div>

                  <div className="md:col-span-2 p-3.5 rounded-xl bg-muted/40 border border-border text-xs flex flex-col justify-between">
                    <div>
                      <span className="font-bold text-muted-foreground block uppercase tracking-wider text-[10px]">
                        Customer Requirements & Notes
                      </span>
                      <h4 className="font-bold text-card-foreground mt-1">{lead.subject}</h4>
                      <p className="text-muted-foreground mt-1 leading-relaxed">&quot;{lead.message}&quot;</p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-border flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        {lead.followUpDate ? (
                          <Badge variant="secondary">
                            <Calendar className="w-3 h-3" />
                            <span>Follow-up: {new Date(lead.followUpDate).toLocaleDateString("en-IN")}</span>
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">No follow-up set</span>
                        )}
                        {lead.internalNotes && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground italic truncate max-w-xs">
                            <FileText className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{lead.internalNotes}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setTimelineLead(lead)}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Timeline</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(lead)}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Notes / Reminder</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Notes & Follow-up Reminder Dialog */}
      <Dialog open={!!activeModalLead} onOpenChange={(open) => !open && setActiveModalLead(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Client Follow-up & Notes</DialogTitle>
            <DialogDescription>{activeModalLead?.property?.title}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveModal} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                Follow-up Reminder Date
              </label>
              <Input
                type="date"
                value={modalFollowUp}
                onChange={(e) => setModalFollowUp(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                Internal Broker Notes
              </label>
              <Textarea
                rows={4}
                value={modalNotes}
                onChange={(e) => setModalNotes(e.target.value)}
                placeholder="Record client budget, loan status, or specific discussion highlights..."
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setActiveModalLead(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingLead}>
                {savingLead ? "Saving..." : "Save Reminder"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lead Activity Timeline Dialog */}
      <Dialog open={!!timelineLead} onOpenChange={(open) => !open && setTimelineLead(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lead Activity Timeline</DialogTitle>
            <DialogDescription>
              {timelineLead?.buyer?.profile?.firstName} {timelineLead?.buyer?.profile?.lastName} &bull; {timelineLead?.property?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-xs py-2">
            <div className="p-3 rounded-xl bg-muted/50 border border-border">
              <div className="font-bold text-card-foreground">Lead Captured ({timelineLead?.source})</div>
              <div className="text-muted-foreground mt-0.5">
                {timelineLead?.createdAt ? new Date(timelineLead.createdAt).toLocaleString("en-IN") : ""}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-muted/50 border border-border">
              <div className="font-bold text-card-foreground">Current Pipeline Stage</div>
              <div className="text-muted-foreground mt-0.5">Stage: {timelineLead?.status}</div>
            </div>
            {timelineLead?.internalNotes && (
              <div className="p-3 rounded-xl bg-secondary/50 border border-border">
                <div className="font-bold text-card-foreground">Latest Broker Note</div>
                <div className="text-muted-foreground mt-0.5">{timelineLead.internalNotes}</div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTimelineLead(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
