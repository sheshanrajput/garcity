"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function DeveloperDashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true);
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const res = await fetch(`${backendUrl}/api/developer/dashboard-summary`, { headers });
        if (res.ok) {
          const json = await res.json();
          setSummary(json.data);
        } else {
          // Realistic fallback for demonstration
          setSummary({
            metrics: {
              totalProjects: 3,
              approvedProjects: 2,
              pendingProjects: 1,
              totalTowers: 7,
              totalUnits: 280,
              availableUnits: 145,
              reservedUnits: 25,
              bookedUnits: 80,
              soldUnits: 30,
              totalInventoryValue: 2450000000,
              totalEnquiries: 38,
            },
            recentEnquiries: [
              {
                id: "enq-1",
                subject: "Inquiry on 3 BHK High-Rise (Tower B)",
                createdAt: new Date().toISOString(),
                project: { name: "Antilia Horizon Township", slug: "antilia-horizon-township" },
                buyer: { profile: { firstName: "Aarav", lastName: "Shah" }, phone: "+91 98251 11223" },
              },
              {
                id: "enq-2",
                subject: "Bulk investor enquiry for 5 penthouses",
                createdAt: new Date(Date.now() - 86400000).toISOString(),
                project: { name: "Shivalik Skyview Residences", slug: "shivalik-skyview-residences" },
                buyer: { profile: { firstName: "Kavita", lastName: "Mehta" }, phone: "+91 98253 44556" },
              },
            ],
            recentUpdates: [
              {
                id: "upd-1",
                title: "14th Floor Roof Slab Concreting Complete",
                description: "Superstructure complete for Tower A. Internal plastering starting next week.",
                progressPercentage: 68,
                updateDate: new Date().toISOString(),
                project: { name: "Antilia Horizon Township" },
              },
              {
                id: "upd-2",
                title: "Podium Clubhouse & Landscaping Work Initiated",
                description: "Swimming pool excavation and clubhouse MEP fittings underway.",
                progressPercentage: 45,
                updateDate: new Date(Date.now() - 86400000 * 7).toISOString(),
                project: { name: "Shivalik Skyview Residences" },
              },
            ],
          });
        }
      } catch (err) {
        console.error("Failed to load developer dashboard:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [backendUrl]);

  function formatPrice(val) {
    if (!val) return "₹0";
    const num = Number(val);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
    return `₹${num.toLocaleString("en-IN")}`;
  }

  const m = summary?.metrics;
  const committedUnits = (m?.bookedUnits || 0) + (m?.soldUnits || 0);
  const absorptionRate = m?.totalUnits ? Math.round((committedUnits / m.totalUnits) * 100) : 0;

  return (
    <DashboardLayout
      role="DEVELOPER"
      title="Developer Project Command Center"
      subtitle="4-tier project inventory, tower milestones, construction progress, and absorption analytics"
      actions={
        <div className="flex items-center gap-2">
          <Link href="/dashboard/developer/inventory">
            <Button variant="outline" className="text-xs">
              Inventory Matrix
            </Button>
          </Link>
          <Link href="/dashboard/developer/projects">
            <Button variant="primary" className="shadow-md shadow-indigo-100 text-xs">
              + New Project
            </Button>
          </Link>
        </div>
      }
    >
      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Townships / Projects
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#334155]">
              {m?.totalProjects ?? 0}
            </span>
            <span className="text-xs font-semibold text-[#4F46E5] bg-[#F5F3FF] px-2 py-0.5 rounded-full">
              {m?.approvedProjects ?? 0} Live
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Total Towers
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#4F46E5]">
              {m?.totalTowers ?? 0}
            </span>
            <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
              Wings
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Total Units
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#334155]">
              {m?.totalUnits ?? 0}
            </span>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
              Flats
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Available Inventory
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#4F46E5]">
              {m?.availableUnits ?? 0}
            </span>
            <span className="text-xs font-semibold text-[#4F46E5] bg-[#F5F3FF] px-2 py-0.5 rounded-full">
              For Sale
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Booked & Sold
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600">
              {committedUnits}
            </span>
            <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
              {absorptionRate}% Absorbed
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Portfolio Gross Value
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-base sm:text-lg font-extrabold text-slate-800 truncate">
              {formatPrice(m?.totalInventoryValue)}
            </span>
          </div>
        </div>
      </div>

      {/* Absorption Progress Strip */}
      <Card className="p-6 mb-8">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
            Overall Inventory Absorption Rate
          </h3>
          <span className="text-sm font-extrabold text-[#4F46E5]">{absorptionRate}% Sold / Booked</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-[#4F46E5] transition-all duration-500"
            style={{ width: `${m?.totalUnits ? Math.round(((m.soldUnits || 0) / m.totalUnits) * 100) : 0}%` }}
            title="Sold"
          />
          <div
            className="h-full bg-[#4F46E5] transition-all duration-500"
            style={{ width: `${m?.totalUnits ? Math.round(((m.bookedUnits || 0) / m.totalUnits) * 100) : 0}%` }}
            title="Booked"
          />
          <div
            className="h-full bg-[#A78BFA] transition-all duration-500"
            style={{ width: `${m?.totalUnits ? Math.round(((m.reservedUnits || 0) / m.totalUnits) * 100) : 0}%` }}
            title="Reserved"
          />
        </div>
        <div className="flex items-center gap-6 mt-3 text-xs font-semibold text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" /> Sold ({m?.soldUnits || 0})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" /> Booked ({m?.bookedUnits || 0})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#A78BFA]" /> Reserved ({m?.reservedUnits || 0})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-200" /> Available ({m?.availableUnits || 0})
          </span>
        </div>
      </Card>

      {/* Main Grid: Construction Milestones & Inquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Construction Progress Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#334155]">Active Construction Milestones</h2>
              <p className="text-xs text-slate-500">On-site execution progress across projects</p>
            </div>
            <Link href="/dashboard/developer/updates" className="text-xs font-bold text-[#4F46E5] hover:underline">
              View Timeline &rarr;
            </Link>
          </div>

          {summary?.recentUpdates?.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No construction updates logged yet.</div>
          ) : (
            <div className="space-y-4">
              {summary?.recentUpdates?.map((upd) => (
                <div
                  key={upd.id}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2 hover:border-indigo-200 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4F46E5] uppercase bg-indigo-50 px-2 py-0.5 rounded">
                      {upd.project?.name}
                    </span>
                    <span className="text-xs font-bold text-[#4F46E5]">{upd.progressPercentage}% Complete</span>
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm">{upd.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{upd.description}</p>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-[#4F46E5] rounded-full"
                      style={{ width: `${upd.progressPercentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Project Enquiries Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#334155]">Recent Township Inquiries</h2>
              <p className="text-xs text-slate-500">Homebuyer and institutional investor leads</p>
            </div>
            <Link href="/dashboard/developer/enquiries" className="text-xs font-bold text-[#4F46E5] hover:underline">
              View All ({m?.totalEnquiries ?? 0}) &rarr;
            </Link>
          </div>

          {summary?.recentEnquiries?.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No project inquiries yet.</div>
          ) : (
            <div className="space-y-3">
              {summary?.recentEnquiries?.map((enq) => (
                <div
                  key={enq.id}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-indigo-200 transition-colors"
                >
                  <div className="truncate">
                    <span className="text-xs font-bold text-[#4F46E5] uppercase bg-indigo-50 px-2 py-0.5 rounded inline-block mb-1">
                      {enq.project?.name}
                    </span>
                    <h4 className="font-bold text-slate-800 text-sm truncate">{enq.subject}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Buyer: {enq.buyer?.profile?.firstName} {enq.buyer?.profile?.lastName} &bull; 📞{" "}
                      {enq.buyer?.phone || "No phone"}
                    </p>
                  </div>
                  <Badge variant="info">NEW LEAD</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Quick Nav Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/dashboard/developer/projects">
          <Card className="p-5 hover:border-indigo-300 transition-colors">
            <h4 className="font-bold text-[#334155] text-base mb-1">Projects & Towers &rarr;</h4>
            <p className="text-xs text-slate-500">
              Manage townships, RERA certificates, and master tower plans.
            </p>
          </Card>
        </Link>
        <Link href="/dashboard/developer/inventory">
          <Card className="p-5 hover:border-indigo-300 transition-colors">
            <h4 className="font-bold text-[#334155] text-base mb-1">Inventory Matrix &rarr;</h4>
            <p className="text-xs text-slate-500">
              4-tier Project &rarr; Tower &rarr; Floor &rarr; Unit flat allocation.
            </p>
          </Card>
        </Link>
        <Link href="/dashboard/developer/updates">
          <Card className="p-5 hover:border-indigo-300 transition-colors">
            <h4 className="font-bold text-[#334155] text-base mb-1">Construction Logs &rarr;</h4>
            <p className="text-xs text-slate-500">
              Publish progress percentages and milestone completion reports.
            </p>
          </Card>
        </Link>
      </div>
    </DashboardLayout>
  );
}
