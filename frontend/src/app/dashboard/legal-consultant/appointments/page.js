"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function LegalAppointmentsPage() {
  const [consultations, setConsultations] = useState([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  // Schedule Modal State
  const [activeModalConsultation, setActiveModalConsultation] = useState(null);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleSlot, setScheduleSlot] = useState("04:00 PM - 05:00 PM");
  const [scheduleRemarks, setScheduleRemarks] = useState("");
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Complete Modal State
  const [activeCompleteModal, setActiveCompleteModal] = useState(null);
  const [legalOpinion, setLegalOpinion] = useState("");
  const [savingComplete, setSavingComplete] = useState(false);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchConsultations();
  }, [backendUrl]);

  async function fetchConsultations() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/legal/consultations`, { headers });
      if (res.ok) {
        const json = await res.json();
        setConsultations(json.data || []);
      } else {
        // Fallback realistic demonstration consultations
        setConsultations([
          {
            id: "cons-1",
            serviceType: "TITLE_VERIFICATION",
            subject: "30-Year Revenue Search for Bodakdev Penthouse",
            description: "Buyer requested complete search report from Sub-Registrar records and verification of non-agricultural (NA) land order.",
            status: "ACCEPTED",
            fee: 7500,
            isPaid: true,
            scheduledDate: new Date(Date.now() + 86400000 * 2).toISOString(),
            timeSlot: "04:00 PM - 05:00 PM",
            remarks: "Original 7/12 copy received.",
            buyer: {
              email: "aarav.buyer@garcity.com",
              phone: "+91 98251 11223",
              profile: { firstName: "Aarav", lastName: "Shah" },
            },
          },
          {
            id: "cons-2",
            serviceType: "SALE_AGREEMENT_SCRUTINY",
            subject: "Drafting Tripartite Agreement for Shela Apartment",
            description: "Scrutiny of builder-buyer standard form agreement to safeguard buyer milestones under RERA Section 13.",
            status: "REQUESTED",
            fee: 7500,
            isPaid: false,
            scheduledDate: null,
            timeSlot: null,
            remarks: null,
            buyer: {
              email: "neha.buyer@garcity.com",
              phone: "+91 98252 22334",
              profile: { firstName: "Neha", lastName: "Patel" },
            },
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to load consultations:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleScheduleSubmit(e) {
    e.preventDefault();
    if (!activeModalConsultation) return;
    setSavingSchedule(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/legal/consultations/${activeModalConsultation.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          status: "ACCEPTED",
          scheduledDate: scheduleDate,
          timeSlot: scheduleSlot,
          remarks: scheduleRemarks,
        }),
      });

      if (res.ok) {
        setConsultations((prev) =>
          prev.map((c) =>
            c.id === activeModalConsultation.id
              ? {
                  ...c,
                  status: "ACCEPTED",
                  scheduledDate: scheduleDate,
                  timeSlot: scheduleSlot,
                  remarks: scheduleRemarks,
                }
              : c
          )
        );
        setActionMessage("Appointment scheduled and confirmation dispatched to client.");
        setActiveModalConsultation(null);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setActiveModalConsultation(null);
    } finally {
      setSavingSchedule(false);
    }
  }

  async function handleCompleteSubmit(e) {
    e.preventDefault();
    if (!activeCompleteModal) return;
    setSavingComplete(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/legal/consultations/${activeCompleteModal.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          status: "COMPLETED",
          remarks: legalOpinion,
        }),
      });

      if (res.ok) {
        setConsultations((prev) =>
          prev.map((c) =>
            c.id === activeCompleteModal.id
              ? { ...c, status: "COMPLETED", remarks: legalOpinion }
              : c
          )
        );
        setActionMessage("Consultation marked as completed and legal report certified.");
        setActiveCompleteModal(null);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setActiveCompleteModal(null);
    } finally {
      setSavingComplete(false);
    }
  }

  function formatPrice(val) {
    if (!val) return "₹0";
    return `₹${Number(val).toLocaleString("en-IN")}`;
  }

  const filtered = consultations.filter((c) => {
    if (filterStatus === "ALL") return true;
    return c.status === filterStatus;
  });

  return (
    <DashboardLayout
      role="LEGAL_CONSULTANT"
      title="Consultations & Appointment Calendar"
      subtitle="Accept, schedule, and certify legal property advice appointments requested by buyers"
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
          { key: "ALL", label: `All Requests (${consultations.length})` },
          {
            key: "REQUESTED",
            label: `New Requests (${consultations.filter((c) => c.status === "REQUESTED").length})`,
          },
          {
            key: "ACCEPTED",
            label: `Scheduled (${consultations.filter((c) => c.status === "ACCEPTED").length})`,
          },
          {
            key: "COMPLETED",
            label: `Completed (${consultations.filter((c) => c.status === "COMPLETED").length})`,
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

      {/* Consultations List */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-2xl font-bold mb-4">
            ⚖️
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Consultations in this Category</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto">
            Consultation requests submitted by prospective property buyers will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((cons) => (
            <Card
              key={cons.id}
              className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 hover:border-indigo-200 transition-all"
            >
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#4F46E5] uppercase bg-indigo-50 px-2.5 py-0.5 rounded">
                    {cons.serviceType || "TITLE VERIFICATION"}
                  </span>
                  <Badge
                    variant={
                      cons.status === "ACCEPTED"
                        ? "success"
                        : cons.status === "REQUESTED"
                        ? "warning"
                        : cons.status === "COMPLETED"
                        ? "info"
                        : "secondary"
                    }
                  >
                    {cons.status}
                  </Badge>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      cons.isPaid
                        ? "text-[#4F46E5] bg-[#F5F3FF] border border-[#A78BFA]/40"
                        : "text-[#334155] bg-[#FAF8FF] border border-[#A78BFA]/40"
                    }`}
                  >
                    {cons.isPaid ? "✓ Fee Paid" : "Escrow Pending"} ({formatPrice(cons.fee)})
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#334155]">{cons.subject}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-2xl mt-1">
                    {cons.description}
                  </p>
                </div>

                {cons.scheduledDate && (
                  <div className="flex items-center gap-3 text-xs font-semibold text-slate-700">
                    <span>
                      🗓️ Scheduled:{" "}
                      {new Date(cons.scheduledDate).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="text-[#4F46E5]">⏰ {cons.timeSlot}</span>
                  </div>
                )}

                {/* Buyer contact card */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs inline-flex flex-wrap gap-4 items-center">
                  <span className="font-bold text-slate-800">
                    👤 {cons.buyer?.profile?.firstName} {cons.buyer?.profile?.lastName || "Buyer"}
                  </span>
                  <span className="text-slate-600">📞 {cons.buyer?.phone || "No phone"}</span>
                  <span className="text-slate-600">✉️ {cons.buyer?.email}</span>
                </div>

                {cons.remarks && (
                  <p className="text-xs text-[#334155] bg-[#F5F3FF] p-2 rounded-lg border border-[#A78BFA]/40 font-medium">
                    📝 Advocate Remarks: &quot;{cons.remarks}&quot;
                  </p>
                )}
              </div>

              {/* Actions Strip */}
              <div className="flex flex-wrap items-center gap-2 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 w-full lg:w-auto justify-end">
                {cons.status === "REQUESTED" && (
                  <button
                    onClick={() => {
                      setActiveModalConsultation(cons);
                      setScheduleDate(
                        new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0]
                      );
                    }}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-sm transition-colors"
                  >
                    🗓️ Accept & Schedule
                  </button>
                )}

                {cons.status === "ACCEPTED" && (
                  <button
                    onClick={() => {
                      setActiveCompleteModal(cons);
                      setLegalOpinion(cons.remarks || "");
                    }}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-sm transition-colors"
                  >
                    ✓ Certify & Complete
                  </button>
                )}

                {cons.status === "COMPLETED" && (
                  <span className="text-xs font-semibold text-[#4F46E5] bg-[#F5F3FF] px-3 py-1.5 rounded-lg border border-[#A78BFA]/40">
                    ✓ Legal Opinion Issued
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Schedule Appointment Modal */}
      {activeModalConsultation && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Schedule Legal Appointment</h3>
                <p className="text-xs text-slate-400">{activeModalConsultation.subject}</p>
              </div>
              <button
                onClick={() => setActiveModalConsultation(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Appointment Date</label>
                <input
                  type="date"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Time Slot</label>
                <select
                  value={scheduleSlot}
                  onChange={(e) => setScheduleSlot(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white focus:ring-2 focus:ring-[#4F46E5] outline-none"
                >
                  <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM (Chamber)</option>
                  <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM (Video Conference)</option>
                  <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM (High Court Chamber)</option>
                  <option value="06:00 PM - 07:00 PM">06:00 PM - 07:00 PM (Evening Session)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Preparation Instructions for Client
                </label>
                <textarea
                  rows={3}
                  value={scheduleRemarks}
                  onChange={(e) => setScheduleRemarks(e.target.value)}
                  placeholder="e.g. Please bring original 7/12 extract and municipal layout maps."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveModalConsultation(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <Button variant="primary" type="submit" disabled={savingSchedule} className="text-xs">
                  {savingSchedule ? "Confirming..." : "Confirm Schedule"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Certify & Complete Modal */}
      {activeCompleteModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Issue Legal Opinion</h3>
                <p className="text-xs text-slate-400">{activeCompleteModal.subject}</p>
              </div>
              <button
                onClick={() => setActiveCompleteModal(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCompleteSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Advocate Opinion & Certified Findings
                </label>
                <textarea
                  rows={4}
                  value={legalOpinion}
                  onChange={(e) => setLegalOpinion(e.target.value)}
                  placeholder="Record summary of title verification, encumbrance check, and clear marketable title opinion..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveCompleteModal(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <Button variant="primary" type="submit" disabled={savingComplete} className="text-xs">
                  {savingComplete ? "Certifying..." : "Certify Legal Opinion"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
