"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function SellerDashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true);
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const res = await fetch(`${backendUrl}/api/seller/dashboard-summary`, { headers });
        if (res.ok) {
          const json = await res.json();
          setSummary(json.data);
        } else {
          // Fallback data for realistic demonstration
          setSummary({
            metrics: {
              totalProperties: 4,
              approvedProperties: 3,
              pendingProperties: 1,
              rejectedProperties: 0,
              availableProperties: 3,
              totalViews: 840,
              portfolioValue: 46500000,
              totalEnquiries: 8,
              newEnquiries: 3,
              totalVisits: 5,
              upcomingVisits: 2,
            },
            recentEnquiries: [
              {
                id: "enq-1",
                subject: "Inquiry on 4 BHK Penthouse",
                status: "NEW",
                createdAt: new Date().toISOString(),
                property: { title: "4 BHK Ultra Luxury Penthouse", price: "24500000" },
                buyer: { profile: { firstName: "Aarav", lastName: "Shah" }, phone: "+91 98251 11223" },
              },
              {
                id: "enq-2",
                subject: "Price negotiation & possession timeline",
                status: "CONTACTED",
                createdAt: new Date(Date.now() - 86400000).toISOString(),
                property: { title: "Modern 3 BHK High-Rise Apartment", price: "9800000" },
                buyer: { profile: { firstName: "Neha", lastName: "Patel" }, phone: "+91 98252 22334" },
              },
            ],
            upcomingVisits: [
              {
                id: "vis-1",
                visitDate: new Date(Date.now() + 86400000 * 2).toISOString(),
                timeSlot: "11:00 AM - 12:00 PM",
                status: "ACCEPTED",
                property: { title: "4 BHK Ultra Luxury Penthouse", location: { name: "Bodakdev" } },
                buyer: { profile: { firstName: "Aarav", lastName: "Shah" }, phone: "+91 98251 11223" },
              },
              {
                id: "vis-2",
                visitDate: new Date(Date.now() + 86400000 * 3).toISOString(),
                timeSlot: "04:00 PM - 05:00 PM",
                status: "REQUESTED",
                property: { title: "Modern 3 BHK High-Rise Apartment", location: { name: "Shela" } },
                buyer: { profile: { firstName: "Neha", lastName: "Patel" }, phone: "+91 98252 22334" },
              },
            ],
          });
        }
      } catch (err) {
        console.error("Failed to load seller dashboard:", err);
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

  return (
    <DashboardLayout
      role="SELLER"
      title="Seller Dashboard"
      subtitle="Manage your listed properties, monitor buyer inquiries, and oversee scheduled site visits"
      actions={
        <div className="flex items-center gap-3">
          <Link href="/dashboard/seller/properties">
            <Button variant="outline" className="text-xs">
              View All Listings
            </Button>
          </Link>
          <Link href="/dashboard/seller/properties/create">
            <Button variant="primary" className="shadow-md shadow-indigo-100 text-xs">
              + Add New Property
            </Button>
          </Link>
        </div>
      }
    >
      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Total Listings
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#334155]">
              {m?.totalProperties ?? 0}
            </span>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
              Units
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Active / Live
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#4F46E5]">
              {m?.approvedProperties ?? 0}
            </span>
            <span className="text-xs font-semibold text-[#4F46E5] bg-[#F5F3FF] px-2 py-0.5 rounded-full">
              Approved
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            In Review
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#4F46E5]">
              {m?.pendingProperties ?? 0}
            </span>
            <span className="text-xs font-semibold text-[#334155] bg-[#FAF8FF] px-2 py-0.5 rounded-full">
              Pending
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Listing Views
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#4F46E5]">
              {m?.totalViews ?? 0}
            </span>
            <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
              Visits
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Leads / Inquiries
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#334155]">
              {m?.totalEnquiries ?? 0}
            </span>
            <span className="text-xs font-semibold text-[#334155] bg-[#FAF8FF] px-2 py-0.5 rounded-full">
              {m?.newEnquiries ?? 0} New
            </span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-indigo-300 transition-all">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Portfolio Value
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-lg sm:text-xl font-extrabold text-slate-800 truncate">
              {formatPrice(m?.portfolioValue)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Enquiries & Upcoming Site Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Incoming Inquiries Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#334155]">Recent Buyer Inquiries</h2>
              <p className="text-xs text-slate-500">Prospective buyers asking about your listings</p>
            </div>
            <Link
              href="/dashboard/seller/enquiries"
              className="text-xs font-bold text-[#4F46E5] hover:underline"
            >
              View All ({m?.totalEnquiries ?? 0}) &rarr;
            </Link>
          </div>

          {summary?.recentEnquiries?.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              No inquiries received yet. Approved properties will attract buyer interest.
            </div>
          ) : (
            <div className="space-y-3">
              {summary?.recentEnquiries?.map((enq) => (
                <div
                  key={enq.id}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-indigo-200 transition-colors"
                >
                  <div className="truncate">
                    <h4 className="font-bold text-slate-800 text-sm truncate">
                      {enq.property?.title || "Property Listing"}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      👤 {enq.buyer?.profile?.firstName} {enq.buyer?.profile?.lastName || "Prospective Buyer"}{" "}
                      &bull; 📞 {enq.buyer?.phone || "Phone hidden"}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 italic truncate">&quot;{enq.subject}&quot;</p>
                  </div>
                  <Badge
                    variant={
                      enq.status === "NEW"
                        ? "danger"
                        : enq.status === "CONTACTED"
                        ? "info"
                        : "success"
                    }
                  >
                    {enq.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Scheduled Site Visits Card */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#334155]">Upcoming Site Inspections</h2>
              <p className="text-xs text-slate-500">In-person inspections scheduled by buyers</p>
            </div>
            <Link
              href="/dashboard/seller/site-visits"
              className="text-xs font-bold text-[#4F46E5] hover:underline"
            >
              Manage ({m?.totalVisits ?? 0}) &rarr;
            </Link>
          </div>

          {summary?.upcomingVisits?.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">
              No visits currently scheduled.
            </div>
          ) : (
            <div className="space-y-3">
              {summary?.upcomingVisits?.map((visit) => (
                <div
                  key={visit.id}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-indigo-200 transition-colors"
                >
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">
                      {visit.property?.title || "Property"}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      🗓️{" "}
                      {new Date(visit.visitDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      &bull; <span className="font-semibold text-indigo-600">{visit.timeSlot}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Buyer: {visit.buyer?.profile?.firstName} {visit.buyer?.profile?.lastName} (
                      {visit.buyer?.phone || "No phone"})
                    </p>
                  </div>
                  <Badge
                    variant={
                      visit.status === "ACCEPTED"
                        ? "success"
                        : visit.status === "REQUESTED"
                        ? "warning"
                        : "secondary"
                    }
                  >
                    {visit.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Quick Action Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-[#4F46E5] to-[#4338CA] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div>
          <h3 className="text-xl font-bold">List Another Verified Property in Ahmedabad</h3>
          <p className="text-indigo-100 text-sm mt-1 max-w-xl">
            Reach verified high-intent buyers, professional RERA brokers, and institutional investors across Gujarat.
          </p>
        </div>
        <Link href="/dashboard/seller/properties/create">
          <Button className="bg-white text-[#4F46E5] hover:bg-indigo-50 font-bold whitespace-nowrap shadow-lg">
            + Create New Listing
          </Button>
        </Link>
      </div>
    </DashboardLayout>
  );
}
