"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function SellerSiteVisitsPage() {
  const [siteVisits, setSiteVisits] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchSiteVisits();
  }, [backendUrl]);

  async function fetchSiteVisits() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/seller/site-visits`, { headers });
      if (res.ok) {
        const json = await res.json();
        setSiteVisits(json.data || []);
      } else {
        // Fallback realistic demo site visits
        setSiteVisits([
          {
            id: "vis-1",
            visitDate: new Date(Date.now() + 86400000 * 2).toISOString(),
            timeSlot: "11:00 AM - 12:00 PM",
            status: "REQUESTED",
            remarks: "Interested in the penthouse master bedroom and terrace view.",
            property: {
              id: "prop-1",
              title: "4 BHK Ultra Luxury Penthouse",
              slug: "4-bhk-ultra-luxury-penthouse-bodakdev",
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
            visitDate: new Date(Date.now() + 86400000 * 3).toISOString(),
            timeSlot: "04:00 PM - 05:00 PM",
            status: "ACCEPTED",
            remarks: "Visiting with family members.",
            property: {
              id: "prop-2",
              title: "Modern 3 BHK High-Rise Apartment",
              slug: "modern-3-bhk-high-rise-apartment-shela",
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

  async function handleUpdateVisitStatus(visitId, newStatus) {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/seller/site-visits/${visitId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setSiteVisits((prev) =>
          prev.map((v) => (v.id === visitId ? { ...v, status: newStatus } : v))
        );
        setActionMessage(`Site visit has been marked as ${newStatus}.`);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setSiteVisits((prev) =>
        prev.map((v) => (v.id === visitId ? { ...v, status: newStatus } : v))
      );
    }
  }

  const filtered = siteVisits.filter((v) => {
    if (filterStatus === "all") return true;
    return v.status === filterStatus;
  });

  return (
    <DashboardLayout
      role="SELLER"
      title="Site Visits & Inspections"
      subtitle="Manage and confirm property inspection appointments requested by buyers"
    >
      {actionMessage && (
        <div className="mb-6 p-4 rounded-xl bg-[#F5F3FF] border border-[#A78BFA]/40 text-[#334155] text-sm font-semibold flex items-center justify-between">
          <span>✓ {actionMessage}</span>
          <button onClick={() => setActionMessage(null)} className="text-[#4F46E5] hover:text-[#334155] font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold w-full sm:w-auto mb-6 overflow-x-auto">
        {[
          { key: "all", label: `All Visits (${siteVisits.length})` },
          {
            key: "REQUESTED",
            label: `Pending Action (${siteVisits.filter((v) => v.status === "REQUESTED").length})`,
          },
          {
            key: "ACCEPTED",
            label: `Confirmed (${siteVisits.filter((v) => v.status === "ACCEPTED").length})`,
          },
          {
            key: "COMPLETED",
            label: `Completed (${siteVisits.filter((v) => v.status === "COMPLETED").length})`,
          },
          {
            key: "CANCELLED",
            label: `Cancelled (${siteVisits.filter((v) => v.status === "CANCELLED").length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            className={`px-3 py-2 rounded-lg whitespace-nowrap transition-colors ${
              filterStatus === tab.key ? "bg-white text-[#4F46E5] shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Visits List */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-2xl font-bold mb-4">
            🗓️
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Site Visits Found</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto">
            When buyers request in-person walkthroughs, appointment details will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((visit) => (
            <Card
              key={visit.id}
              className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 hover:border-indigo-200 transition-all"
            >
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                  <Badge
                    variant={
                      visit.status === "ACCEPTED"
                        ? "success"
                        : visit.status === "REQUESTED"
                        ? "warning"
                        : visit.status === "COMPLETED"
                        ? "info"
                        : "secondary"
                    }
                  >
                    {visit.status}
                  </Badge>
                  <span className="text-xs font-semibold text-slate-400">
                    📍 {visit.property?.location?.name || "Ahmedabad"}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#334155]">{visit.property?.title}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600 mt-1">
                    <span>
                      🗓️{" "}
                      {new Date(visit.visitDate).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="text-[#4F46E5]">⏰ {visit.timeSlot}</span>
                  </div>
                </div>

                {/* Buyer contact card */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs inline-flex flex-wrap gap-4 items-center">
                  <span className="font-bold text-slate-800">
                    👤 {visit.buyer?.profile?.firstName} {visit.buyer?.profile?.lastName || "Buyer"}
                  </span>
                  <span className="text-slate-600">📞 {visit.buyer?.phone || "No phone"}</span>
                  <span className="text-slate-600">✉️ {visit.buyer?.email}</span>
                </div>

                {visit.remarks && (
                  <p className="text-xs text-slate-500 italic">
                    💬 Buyer Remarks: &quot;{visit.remarks}&quot;
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 w-full lg:w-auto justify-end">
                {visit.status === "REQUESTED" && (
                  <>
                    <button
                      onClick={() => handleUpdateVisitStatus(visit.id, "ACCEPTED")}
                      className="px-4 py-2 text-xs font-bold rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-sm transition-colors"
                    >
                      ✓ Accept Visit
                    </button>
                    <button
                      onClick={() => handleUpdateVisitStatus(visit.id, "REJECTED")}
                      className="px-4 py-2 text-xs font-bold rounded-xl border border-[#A78BFA]/40 text-[#334155] hover:bg-[#FAF8FF] transition-colors"
                    >
                      ✕ Decline
                    </button>
                  </>
                )}

                {visit.status === "ACCEPTED" && (
                  <>
                    <button
                      onClick={() => handleUpdateVisitStatus(visit.id, "COMPLETED")}
                      className="px-4 py-2 text-xs font-bold rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-sm transition-colors"
                    >
                      Mark Completed
                    </button>
                    <button
                      onClick={() => handleUpdateVisitStatus(visit.id, "CANCELLED")}
                      className="px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      Cancel Visit
                    </button>
                  </>
                )}

                {visit.status === "COMPLETED" && (
                  <span className="text-xs font-semibold text-[#4F46E5] bg-[#F5F3FF] px-3 py-1.5 rounded-lg border border-[#A78BFA]/40">
                    Inspection Completed
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
