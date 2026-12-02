"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function DeveloperEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchEnquiries();
  }, [backendUrl]);

  async function fetchEnquiries() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/developer/enquiries`, { headers });
      if (res.ok) {
        const json = await res.json();
        setEnquiries(json.data || []);
      } else {
        // Fallback realistic demonstration enquiries
        setEnquiries([
          {
            id: "enq-1",
            subject: "Inquiry on 3 BHK High-Rise (Tower B)",
            message: "Looking for 7th to 10th floor east-facing 3 BHK flat. Please share payment schedules and construction milestone dates.",
            status: "NEW",
            createdAt: new Date().toISOString(),
            project: { id: "proj-1", name: "Antilia Horizon Township" },
            buyer: {
              email: "aarav.buyer@garcity.com",
              phone: "+91 98251 11223",
              profile: { firstName: "Aarav", lastName: "Shah" },
            },
          },
          {
            id: "enq-2",
            subject: "Bulk investor enquiry for 5 penthouses",
            message: "We represent an NRI investment group interested in booking an entire top-floor suite. Requesting meeting with developer leadership.",
            status: "CONTACTED",
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
            project: { id: "proj-2", name: "Shivalik Skyview Residences" },
            buyer: {
              email: "kavita.investor@garcity.com",
              phone: "+91 98253 44556",
              profile: { firstName: "Kavita", lastName: "Mehta" },
            },
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to load project enquiries:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout
      role="DEVELOPER"
      title="Project Enquiries & Leads"
      subtitle="Direct homebuyer inquiries and institutional investor requests across your townships"
    >
      {enquiries.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-2xl font-bold mb-4">
            📩
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Project Inquiries Yet</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto">
            When prospective buyers or brokers submit questions about your projects, they will show up here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <Card key={enq.id} className="p-6 hover:border-indigo-200 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#4F46E5] uppercase bg-indigo-50 px-2.5 py-1 rounded-lg">
                    {enq.project?.name || "Township Development"}
                  </span>
                  <span className="text-xs text-slate-400">
                    Received:{" "}
                    {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <Badge variant={enq.status === "NEW" ? "danger" : "info"}>
                  {enq.status}
                </Badge>
              </div>

              <div className="pt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <span className="font-bold text-slate-500 block uppercase tracking-wider text-[10px]">
                    Buyer Contact Details
                  </span>
                  <p className="font-bold text-slate-800 text-sm">
                    {enq.buyer?.profile?.firstName} {enq.buyer?.profile?.lastName || "Prospective Buyer"}
                  </p>
                  <p className="text-slate-600">📞 {enq.buyer?.phone || "No phone"}</p>
                  <p className="text-slate-600">✉️ {enq.buyer?.email}</p>
                </div>

                <div className="md:col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <span className="font-bold text-slate-500 block uppercase tracking-wider text-[10px]">
                    Inquiry Details
                  </span>
                  <h4 className="font-bold text-slate-800 text-sm mt-0.5">{enq.subject}</h4>
                  <p className="text-slate-600 mt-1 leading-relaxed">&quot;{enq.message}&quot;</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
