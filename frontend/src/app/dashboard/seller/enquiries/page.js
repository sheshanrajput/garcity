"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function SellerEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchEnquiries();
  }, [backendUrl]);

  async function fetchEnquiries() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/seller/enquiries`, { headers });
      if (res.ok) {
        const json = await res.json();
        setEnquiries(json.data || []);
      } else {
        // Fallback demonstration inquiries
        setEnquiries([
          {
            id: "enq-1",
            subject: "Pricing and Payment Schedules",
            message: "Hello, I am interested in visiting the 4 BHK penthouse. Is the price negotiable for immediate full settlement?",
            status: "NEW",
            createdAt: new Date().toISOString(),
            internalNotes: "Buyer has pre-approved home loan from HDFC.",
            property: {
              id: "prop-1",
              title: "4 BHK Ultra Luxury Penthouse",
              slug: "4-bhk-ultra-luxury-penthouse-bodakdev",
              price: 24500000,
              location: { name: "Bodakdev" },
            },
            buyer: {
              email: "aarav.buyer@garcity.com",
              phone: "+91 98251 11223",
              profile: { firstName: "Aarav", lastName: "Shah" },
            },
          },
          {
            id: "enq-2",
            subject: "Possession timeline and maintenance fees",
            message: "Could you share the expected possession month and what the society maintenance charges are?",
            status: "CONTACTED",
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
            internalNotes: "Spoke over phone. Shared society bye-laws document.",
            property: {
              id: "prop-2",
              title: "Modern 3 BHK High-Rise Apartment",
              slug: "modern-3-bhk-high-rise-apartment-shela",
              price: 9800000,
              location: { name: "Shela" },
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
      console.error("Failed to load seller enquiries:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStatus(enquiryId, newStatus) {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/seller/enquiries/${enquiryId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setEnquiries((prev) =>
          prev.map((e) => (e.id === enquiryId ? { ...e, status: newStatus } : e))
        );
        setActionMessage(`Enquiry status changed to ${newStatus}`);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === enquiryId ? { ...e, status: newStatus } : e))
      );
    }
  }

  const filtered = enquiries.filter((e) => {
    if (filterStatus === "all") return true;
    return e.status === filterStatus;
  });

  return (
    <DashboardLayout
      role="SELLER"
      title="Buyer Inquiries & Leads"
      subtitle="Track and respond to buyer inquiries for your properties across Gujarat"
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
          { key: "all", label: `All Inquiries (${enquiries.length})` },
          { key: "NEW", label: `New (${enquiries.filter((e) => e.status === "NEW").length})` },
          {
            key: "CONTACTED",
            label: `Contacted (${enquiries.filter((e) => e.status === "CONTACTED").length})`,
          },
          {
            key: "IN_DISCUSSION",
            label: `In Discussion (${enquiries.filter((e) => e.status === "IN_DISCUSSION").length})`,
          },
          {
            key: "CLOSED",
            label: `Closed (${enquiries.filter((e) => e.status === "CLOSED").length})`,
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

      {/* Enquiries Feed */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-2xl font-bold mb-4">
            📩
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Inquiries In This Category</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto">
            When buyers submit questions about your listings, they will show up here immediately.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((enq) => (
            <Card key={enq.id} className="p-6 hover:border-indigo-200 transition-all">
              <div className="flex flex-col lg:flex-row items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-[#4F46E5] uppercase tracking-wider bg-indigo-50 px-2 py-0.5 rounded">
                      {enq.property?.location?.name || "Ahmedabad"}
                    </span>
                    <Badge
                      variant={
                        enq.status === "NEW"
                          ? "danger"
                          : enq.status === "CONTACTED"
                          ? "info"
                          : enq.status === "IN_DISCUSSION"
                          ? "warning"
                          : "success"
                      }
                    >
                      {enq.status}
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold text-slate-800">{enq.property?.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Received on{" "}
                    {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                {/* Lead Status Dropdown */}
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500">Update Lead:</span>
                  <select
                    value={enq.status}
                    onChange={(e) => handleUpdateStatus(enq.id, e.target.value)}
                    className="text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-[#4F46E5]"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="IN_DISCUSSION">IN_DISCUSSION</option>
                    <option value="SITE_VISIT_SCHEDULED">SITE_VISIT_SCHEDULED</option>
                    <option value="NEGOTIATION">NEGOTIATION</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>

              {/* Buyer Contact Details & Message */}
              <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <span className="font-bold text-slate-500 block uppercase tracking-wider text-[10px]">
                    Buyer Information
                  </span>
                  <p className="font-bold text-slate-800 text-sm">
                    {enq.buyer?.profile?.firstName} {enq.buyer?.profile?.lastName || "Prospective Buyer"}
                  </p>
                  <p className="text-slate-600">📞 {enq.buyer?.phone || "No phone provided"}</p>
                  <p className="text-slate-600">✉️ {enq.buyer?.email}</p>
                </div>

                <div className="md:col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1 flex flex-col justify-between">
                  <div>
                    <span className="font-bold text-slate-500 block uppercase tracking-wider text-[10px]">
                      Buyer Message
                    </span>
                    <h4 className="font-bold text-slate-800 mt-0.5">{enq.subject}</h4>
                    <p className="text-slate-600 mt-1 leading-relaxed">&quot;{enq.message}&quot;</p>
                  </div>
                  {enq.internalNotes && (
                    <p className="text-[11px] text-[#334155] bg-[#FAF8FF] p-1.5 rounded mt-2 border border-[#A78BFA]/40">
                      📝 Notes: {enq.internalNotes}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
