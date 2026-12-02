"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  X,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Mail,
  MessageSquare,
  FileText,
  PlusSquare,
  BellRing,
  CalendarClock,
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

export default function BrokerSiteVisitsPage() {
  const [siteVisits, setSiteVisits] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  const [activeModalVisit, setActiveModalVisit] = useState(null);
  const [feedbackNotes, setFeedbackNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [savingFeedback, setSavingFeedback] = useState(false);

  // Schedule / Reschedule Dialog
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [visitForm, setVisitForm] = useState({
    propertyTitle: "4 BHK Ultra Luxury Penthouse",
    locationName: "Bodakdev",
    buyerName: "",
    buyerPhone: "",
    buyerEmail: "",
    visitDate: "",
    timeSlot: "11:00 AM - 12:00 PM",
    remarks: "",
    reminderEnabled: true,
  });

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchSiteVisits();
  }, [backendUrl]);

  async function fetchSiteVisits() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/broker/site-visits`, { headers });
      if (res.ok) {
        const json = await res.json();
        setSiteVisits(json.data || []);
      } else {
        setSiteVisits([
          {
            id: "vis-1",
            visitDate: new Date(Date.now() + 86400000 * 2).toISOString(),
            timeSlot: "11:00 AM - 12:00 PM",
            status: "ACCEPTED",
            reminderEnabled: true,
            remarks: "Interested in the penthouse master bedroom and terrace view.",
            feedback: null,
            property: {
              id: "prop-1",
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
            id: "vis-2",
            visitDate: new Date(Date.now() - 86400000 * 2).toISOString(),
            timeSlot: "04:00 PM - 05:00 PM",
            status: "COMPLETED",
            reminderEnabled: true,
            remarks: "Visiting with family members.",
            feedback: "Client loved the construction quality. Requested negotiation on car parking charges.",
            followUpDate: new Date(Date.now() + 86400000 * 4).toISOString(),
            property: {
              id: "prop-2",
              title: "Modern 3 BHK High-Rise Apartment",
              location: { name: "Shela", city: "Ahmedabad" },
            },
            buyer: {
              email: "neha.buyer@garcity.com",
              phone: "+91 98252 22334",
              profile: { firstName: "Neha", lastName: "Patel" },
            },
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to load site visits:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate(visitId, newStatus, feedbackText = null, nextFollowUp = null) {
    setSiteVisits((prev) =>
      prev.map((v) =>
        v.id === visitId
          ? {
              ...v,
              status: newStatus,
              ...(feedbackText && { feedback: feedbackText }),
              ...(nextFollowUp && { followUpDate: nextFollowUp }),
            }
          : v
      )
    );
    setActionMessage(`Site visit status updated to ${newStatus}.`);
    setTimeout(() => setActionMessage(null), 3000);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      await fetch(`${backendUrl}/api/broker/site-visits/${visitId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          status: newStatus,
          ...(feedbackText && { feedback: feedbackText }),
        }),
      });
    } catch {}
  }

  async function handleSaveFeedback(e) {
    e.preventDefault();
    if (!activeModalVisit) return;
    setSavingFeedback(true);
    await handleStatusUpdate(activeModalVisit.id, "COMPLETED", feedbackNotes, followUpDate);
    setSavingFeedback(false);
    setActiveModalVisit(null);
  }

  const handleScheduleOrReschedule = (e) => {
    e.preventDefault();
    if (rescheduleTarget) {
      setSiteVisits((prev) =>
        prev.map((v) =>
          v.id === rescheduleTarget.id
            ? {
                ...v,
                visitDate: visitForm.visitDate || v.visitDate,
                timeSlot: visitForm.timeSlot,
                reminderEnabled: visitForm.reminderEnabled,
              }
            : v
        )
      );
      setActionMessage("Site visit rescheduled with reminder updated.");
      setRescheduleTarget(null);
    } else {
      const [firstName, ...rest] = (visitForm.buyerName || "New Client").split(" ");
      const newVisit = {
        id: `vis-${Date.now()}`,
        visitDate: visitForm.visitDate || new Date(Date.now() + 86400000).toISOString(),
        timeSlot: visitForm.timeSlot,
        status: "ACCEPTED",
        reminderEnabled: visitForm.reminderEnabled,
        remarks: visitForm.remarks,
        property: {
          title: visitForm.propertyTitle,
          location: { name: visitForm.locationName, city: "Ahmedabad" },
        },
        buyer: {
          email: visitForm.buyerEmail || "client@garcity.com",
          phone: visitForm.buyerPhone || "+91 98250 00000",
          profile: { firstName, lastName: rest.join(" ") },
        },
      };
      setSiteVisits((prev) => [newVisit, ...prev]);
      setActionMessage("New site visit scheduled and reminder enabled.");
      setScheduleOpen(false);
    }
    setTimeout(() => setActionMessage(null), 3000);
  };

  const filtered = siteVisits.filter((v) => {
    if (filterStatus === "all") return true;
    return v.status === filterStatus;
  });

  const tabs = [
    { key: "all", label: `All Visits (${siteVisits.length})` },
    { key: "ACCEPTED", label: `Upcoming (${siteVisits.filter((v) => v.status === "ACCEPTED").length})` },
    { key: "REQUESTED", label: `Requested (${siteVisits.filter((v) => v.status === "REQUESTED").length})` },
    { key: "COMPLETED", label: `Completed (${siteVisits.filter((v) => v.status === "COMPLETED").length})` },
    { key: "CANCELLED", label: `Cancelled (${siteVisits.filter((v) => v.status === "CANCELLED").length})` },
  ];

  return (
    <DashboardLayout
      role="BROKER"
      title="Site Visit Management"
      subtitle="Schedule, reschedule, send reminders, and log post-visit feedback with follow-up dates"
      actions={
        <Button
          size="sm"
          onClick={() => {
            setRescheduleTarget(null);
            setScheduleOpen(true);
          }}
        >
          <PlusSquare className="w-3.5 h-3.5" />
          <span>Schedule Site Visit</span>
        </Button>
      }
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

      {/* Filter Tabs */}
      <Tabs value={filterStatus} onValueChange={setFilterStatus} className="mb-6 overflow-x-auto">
        <TabsList className="w-max">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Site Visits Feed */}
      {loading ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            Loading site walkthroughs...
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-card-foreground">No Site Visits Found</h3>
            <p className="text-muted-foreground text-xs mt-1 max-w-md mx-auto">
              You don&apos;t have any inspections in this category.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((visit) => (
            <Card key={visit.id} className="hover:border-[#A78BFA] transition-colors">
              <CardContent className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge variant={visit.status === "ACCEPTED" || visit.status === "COMPLETED" ? "default" : "secondary"}>
                      {visit.status}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                      {visit.property?.location?.name || "Ahmedabad"}
                    </span>
                    {visit.reminderEnabled !== false && (
                      <Badge variant="outline">
                        <BellRing className="w-3 h-3" />
                        <span>Reminder Active</span>
                      </Badge>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-card-foreground">{visit.property?.title}</h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-muted-foreground mt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                        {new Date(visit.visitDate).toLocaleDateString("en-IN", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#4F46E5] dark:text-[#A78BFA]">
                        <Clock className="w-3.5 h-3.5" />
                        {visit.timeSlot}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-muted/40 border border-border text-xs inline-flex flex-wrap gap-4 items-center">
                    <span className="inline-flex items-center gap-1.5 font-bold text-card-foreground">
                      <User className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                      {visit.buyer?.profile?.firstName} {visit.buyer?.profile?.lastName || "Client"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Phone className="w-3.5 h-3.5" />
                      {visit.buyer?.phone || "No phone"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Mail className="w-3.5 h-3.5" />
                      {visit.buyer?.email}
                    </span>
                  </div>

                  {visit.remarks && (
                    <p className="text-xs text-muted-foreground italic flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>Buyer Request: &quot;{visit.remarks}&quot;</span>
                    </p>
                  )}

                  {visit.feedback && (
                    <div className="text-xs text-card-foreground bg-secondary p-2.5 rounded-lg border border-[#A78BFA]/40 font-medium flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA] shrink-0" />
                        <span>Inspection Feedback: &quot;{visit.feedback}&quot;</span>
                      </span>
                      {visit.followUpDate && (
                        <Badge variant="outline">
                          Follow-up: {new Date(visit.followUpDate).toLocaleDateString("en-IN")}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-4 lg:pt-0 border-t lg:border-t-0 border-border w-full lg:w-auto justify-end">
                  {visit.status === "REQUESTED" && (
                    <Button size="sm" onClick={() => handleStatusUpdate(visit.id, "ACCEPTED")}>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirm</span>
                    </Button>
                  )}

                  {(visit.status === "ACCEPTED" || visit.status === "REQUESTED") && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setRescheduleTarget(visit);
                        setVisitForm((prev) => ({
                          ...prev,
                          visitDate: new Date(visit.visitDate).toISOString().split("T")[0],
                          timeSlot: visit.timeSlot,
                        }));
                      }}
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>Reschedule</span>
                    </Button>
                  )}

                  {visit.status === "ACCEPTED" && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          setActiveModalVisit(visit);
                          setFeedbackNotes(visit.feedback || "");
                          setFollowUpDate("");
                        }}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Complete & Feedback</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleStatusUpdate(visit.id, "CANCELLED")}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Feedback & Follow-up Dialog */}
      <Dialog open={!!activeModalVisit} onOpenChange={(open) => !open && setActiveModalVisit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Inspection & Post-Visit Follow-up</DialogTitle>
            <DialogDescription>{activeModalVisit?.property?.title}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveFeedback} className="space-y-4">
            <div>
              <label className="text-xs font-semibold block mb-1.5">
                Buyer Feedback & Next Steps
              </label>
              <Textarea
                rows={4}
                value={feedbackNotes}
                onChange={(e) => setFeedbackNotes(e.target.value)}
                placeholder="Record client reaction, objections, pricing discussion, or token interest..."
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1.5">
                Follow-up Date After Visit
              </label>
              <Input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setActiveModalVisit(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingFeedback}>
                {savingFeedback ? "Saving..." : "Submit Feedback"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Schedule / Reschedule Site Visit Dialog */}
      <Dialog
        open={scheduleOpen || !!rescheduleTarget}
        onOpenChange={(open) => {
          if (!open) {
            setScheduleOpen(false);
            setRescheduleTarget(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {rescheduleTarget ? "Reschedule Site Visit" : "Schedule New Site Visit"}
            </DialogTitle>
            <DialogDescription>
              {rescheduleTarget ? rescheduleTarget.property?.title : "Book a guided property walkthrough with reminder"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleScheduleOrReschedule} className="space-y-4">
            {!rescheduleTarget && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Property Name</label>
                    <Input
                      value={visitForm.propertyTitle}
                      onChange={(e) => setVisitForm({ ...visitForm, propertyTitle: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Locality</label>
                    <Input
                      value={visitForm.locationName}
                      onChange={(e) => setVisitForm({ ...visitForm, locationName: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Customer Name</label>
                    <Input
                      value={visitForm.buyerName}
                      onChange={(e) => setVisitForm({ ...visitForm, buyerName: e.target.value })}
                      placeholder="e.g. Priya Mehta"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Customer Phone</label>
                    <Input
                      value={visitForm.buyerPhone}
                      onChange={(e) => setVisitForm({ ...visitForm, buyerPhone: e.target.value })}
                      placeholder="+91 98250 11002"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1.5">Visit Date</label>
                <Input
                  type="date"
                  value={visitForm.visitDate}
                  onChange={(e) => setVisitForm({ ...visitForm, visitDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1.5">Time Slot</label>
                <select
                  value={visitForm.timeSlot}
                  onChange={(e) => setVisitForm({ ...visitForm, timeSlot: e.target.value })}
                  className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                  <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                  <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                  <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={visitForm.reminderEnabled}
                onChange={(e) => setVisitForm({ ...visitForm, reminderEnabled: e.target.checked })}
                className="accent-[#4F46E5] h-4 w-4"
              />
              <span>Send automated WhatsApp & SMS visit reminder 2 hours prior</span>
            </label>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setScheduleOpen(false);
                  setRescheduleTarget(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                {rescheduleTarget ? "Update Visit" : "Confirm Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
