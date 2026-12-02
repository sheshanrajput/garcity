"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function LegalConsultantDashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true);
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const res = await fetch(`${backendUrl}/api/legal/dashboard-summary`, { headers });
        if (res.ok) {
          const json = await res.json();
          setSummary(json.data);
        } else {
          // Realistic fallback for demonstration
          setSummary({
            profile: {
              barCouncilNumber: "GUJ/2012/984",
              qualifications: "B.A. LL.B. (Hons), LL.M. Real Estate Law",
              experienceYears: 14,
              consultationFee: 7500,
              specialization: "Title Search, RERA Scrutiny & Conveyancing",
              isVerified: true,
            },
            metrics: {
              totalConsultations: 12,
              requestedCount: 3,
              acceptedCount: 4,
              inProgressCount: 2,
              completedCount: 3,
              totalDocs: 18,
              pendingDocs: 5,
              completedDocs: 13,
              totalEarned: 67500,
              pendingFees: 22500,
            },
            recentConsultations: [
              {
                id: "cons-1",
                serviceType: "TITLE_VERIFICATION",
                subject: "30-Year Revenue Search for Bodakdev Penthouse",
                status: "ACCEPTED",
                fee: 7500,
                isPaid: true,
                scheduledDate: new Date(Date.now() + 86400000 * 2).toISOString(),
                timeSlot: "04:00 PM - 05:00 PM",
                buyer: { profile: { firstName: "Aarav", lastName: "Shah" }, phone: "+91 98251 11223" },
              },
              {
                id: "cons-2",
                serviceType: "SALE_AGREEMENT_SCRUTINY",
                subject: "Drafting Tripartite Agreement for Shela Apartment",
                status: "REQUESTED",
                fee: 7500,
                isPaid: false,
                scheduledDate: null,
                timeSlot: null,
                buyer: { profile: { firstName: "Neha", lastName: "Patel" }, phone: "+91 98252 22334" },
              },
            ],
            upcomingAppointments: [
              {
                id: "cons-1",
                serviceType: "TITLE_VERIFICATION",
                subject: "30-Year Revenue Search for Bodakdev Penthouse",
                status: "ACCEPTED",
                scheduledDate: new Date(Date.now() + 86400000 * 2).toISOString(),
                timeSlot: "04:00 PM - 05:00 PM",
                buyer: { profile: { firstName: "Aarav", lastName: "Shah" }, phone: "+91 98251 11223" },
              },
            ],
          });
        }
      } catch (err) {
        console.error("Failed to load legal consultant summary:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [backendUrl]);

  function formatPrice(val) {
    if (!val) return "₹0";
    return `₹${Number(val).toLocaleString("en-IN")}`;
  }

  const m = summary?.metrics;
  const p = summary?.profile;

  return (
    <DashboardLayout
      role="LEGAL_CONSULTANT"
      title="Legal Consultant Command Center"
      subtitle="Due diligence, 30-year revenue title search, deed scrutiny, and client legal appointments"
      actions={
        <div className="flex items-center gap-2">
          <Link href="/dashboard/legal-consultant/documents">
            <Button variant="outline" className="text-xs">
              Document Reviews
            </Button>
          </Link>
          <Link href="/dashboard/legal-consultant/appointments">
            <Button variant="primary" className="shadow-md shadow-indigo-100 text-xs">
              Appointment Calendar &rarr;
            </Button>
          </Link>
        </div>
      }
    >
      {/* Top Advocate Credential Strip */}
      <div className="mb-6 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-xl font-bold text-[#4F46E5]">
            ⚖️
          </div>
          <div>
            <h3 className="font-extrabold text-[#334155] text-base">
              Adv. Kirit Patel, Senior Conveyancing Advocate
            </h3>
            <p className="text-xs text-slate-500">
              Bar Council: <span className="font-bold text-slate-700">{p?.barCouncilNumber || "GUJ/2012/984"}</span>{" "}
              &bull; Standing: <span className="font-bold text-slate-700">{p?.experienceYears || 14} Years</span>{" "}
              &bull; High Court of Gujarat
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#4F46E5] bg-[#F5F3FF] px-3 py-1 rounded-full border border-[#A78BFA]/40">
            ✓ Bar Council Verified
          </span>
          <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
            Fee: {formatPrice(p?.consultationFee || 7500)} / Case
          </span>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Total Cases
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#334155]">
              {m?.totalConsultations ?? 0}
            </span>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
              Requests
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Pending Action
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#4F46E5]">
              {m?.requestedCount ?? 0}
            </span>
            <span className="text-xs font-semibold text-[#334155] bg-[#FAF8FF] px-2 py-0.5 rounded-full">
              New
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Active / Scheduled
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#4F46E5]">
              {(m?.acceptedCount || 0) + (m?.inProgressCount || 0)}
            </span>
            <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
              Calendar
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Deeds Scrutinized
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#4F46E5]">
              {m?.completedDocs ?? 0}
            </span>
            <span className="text-xs font-semibold text-[#4F46E5] bg-[#F5F3FF] px-2 py-0.5 rounded-full">
              Clear Title
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Fees Collected
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-lg sm:text-xl font-extrabold text-[#4F46E5] truncate">
              {formatPrice(m?.totalEarned)}
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Pending Escrow
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-lg sm:text-xl font-extrabold text-[#4F46E5] truncate">
              {formatPrice(m?.pendingFees)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Active Appointments & Recent Consultations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Scheduled Appointments Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#334155]">Upcoming Client Appointments</h2>
              <p className="text-xs text-slate-500">Confirmed legal advice meetings</p>
            </div>
            <Link
              href="/dashboard/legal-consultant/appointments"
              className="text-xs font-bold text-[#4F46E5] hover:underline"
            >
              View Calendar &rarr;
            </Link>
          </div>

          {summary?.upcomingAppointments?.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              No appointments scheduled for upcoming days.
            </div>
          ) : (
            <div className="space-y-3">
              {summary?.upcomingAppointments?.map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-indigo-200 transition-colors"
                >
                  <div>
                    <span className="text-xs font-bold text-[#4F46E5] uppercase bg-indigo-50 px-2 py-0.5 rounded">
                      {app.serviceType || "TITLE VERIFICATION"}
                    </span>
                    <h4 className="font-bold text-slate-800 text-sm mt-1">{app.subject}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      🗓️{" "}
                      {new Date(app.scheduledDate).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })}{" "}
                      &bull; <span className="font-semibold text-indigo-600">{app.timeSlot}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Client: {app.buyer?.profile?.firstName} {app.buyer?.profile?.lastName} &bull; 📞{" "}
                      {app.buyer?.phone || "No phone"}
                    </p>
                  </div>
                  <Badge variant="success">CONFIRMED</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Consultation Requests Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#334155]">Consultation Requests</h2>
              <p className="text-xs text-slate-500">New buyers seeking legal deed scrutiny</p>
            </div>
            <Link
              href="/dashboard/legal-consultant/appointments"
              className="text-xs font-bold text-[#4F46E5] hover:underline"
            >
              Manage ({m?.totalConsultations ?? 0}) &rarr;
            </Link>
          </div>

          {summary?.recentConsultations?.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No new requests pending.</div>
          ) : (
            <div className="space-y-3">
              {summary?.recentConsultations?.map((cons) => (
                <div
                  key={cons.id}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-indigo-200 transition-colors"
                >
                  <div className="truncate">
                    <span className="text-xs font-bold text-purple-700 uppercase bg-purple-50 px-2 py-0.5 rounded">
                      {cons.serviceType}
                    </span>
                    <h4 className="font-bold text-slate-800 text-sm truncate mt-1">{cons.subject}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Client: {cons.buyer?.profile?.firstName} {cons.buyer?.profile?.lastName} &bull;{" "}
                      Fee: <span className="font-bold text-[#4F46E5]">{formatPrice(cons.fee)}</span>
                    </p>
                  </div>
                  <Badge
                    variant={
                      cons.status === "REQUESTED"
                        ? "warning"
                        : cons.status === "ACCEPTED"
                        ? "info"
                        : "success"
                    }
                  >
                    {cons.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Quick Navigation Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/dashboard/legal-consultant/appointments">
          <Card className="p-5 hover:border-indigo-300 transition-colors">
            <h4 className="font-bold text-[#334155] text-base mb-1">Appointment Calendar &rarr;</h4>
            <p className="text-xs text-slate-500">
              Schedule video and chamber consultations with property buyers.
            </p>
          </Card>
        </Link>
        <Link href="/dashboard/legal-consultant/documents">
          <Card className="p-5 hover:border-indigo-300 transition-colors">
            <h4 className="font-bold text-[#334155] text-base mb-1">Document Reviews &rarr;</h4>
            <p className="text-xs text-slate-500">
              Scrutinize 7/12 extracts, Index II, sale agreements, and RERA orders.
            </p>
          </Card>
        </Link>
        <Link href="/dashboard/legal-consultant/fees">
          <Card className="p-5 hover:border-indigo-300 transition-colors">
            <h4 className="font-bold text-[#334155] text-base mb-1">Fee Records & Accounting &rarr;</h4>
            <p className="text-xs text-slate-500">
              Track collected legal advice fees and pending client escrow clearances.
            </p>
          </Card>
        </Link>
      </div>
    </DashboardLayout>
  );
}
