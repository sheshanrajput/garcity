"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import Table from "@/components/common/Table";
import Modal from "@/components/common/Modal";
import { Input, Select, Textarea } from "@/components/common/FormElements";

const STATUS_VARIANTS = {
  REQUESTED: "warning",
  ACCEPTED: "purple",
  COMPLETED: "success",
  RESCHEDULED: "info",
  REJECTED: "danger",
  CANCELLED: "neutral",
};

export default function AdminSiteVisitsPage() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Update Status Modal State
  const [modalVisit, setModalVisit] = useState(null);
  const [newStatus, setNewStatus] = useState("ACCEPTED");
  const [remarks, setRemarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const fetchVisits = useCallback(async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/engagement/site-visits?limit=50`, { headers });

      if (res.ok) {
        const json = await res.json();
        setVisits(json.data || []);
      } else {
        // Fallback demo data
        setVisits([
          {
            id: "visit-1",
            visitDate: new Date(Date.now() + 86400000 * 2).toISOString(),
            timeSlot: "10:30 AM - 12:00 PM",
            status: "REQUESTED",
            remarks: "Buyer requested a walkthrough with family.",
            createdAt: new Date().toISOString(),
            property: {
              id: "prop-1",
              title: "Luxury 3BHK Apartment in Bodakdev",
              location: { areaLocality: "Bodakdev", city: "Ahmedabad" },
            },
            buyer: {
              email: "amit.buyer@garcity.com",
              phone: "+91 98765 43210",
              profile: { firstName: "Amit", lastName: "Sharma" },
            },
            host: {
              email: "rajesh.broker@garcity.com",
              profile: { firstName: "Rajesh", lastName: "Desai" },
            },
          },
          {
            id: "visit-2",
            visitDate: new Date(Date.now() - 86400000).toISOString(),
            timeSlot: "03:00 PM - 04:30 PM",
            status: "COMPLETED",
            remarks: "Client checked construction amenities and club house.",
            feedback: "Buyer very interested, requested payment milestone plan.",
            createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
            project: {
              id: "proj-1",
              name: "Garcity Heights",
              location: { areaLocality: "SG Highway", city: "Ahmedabad" },
            },
            buyer: {
              email: "neha.investor@garcity.com",
              phone: "+91 98222 11223",
              profile: { firstName: "Neha", lastName: "Mehta" },
            },
            host: {
              email: "vikram.developer@garcity.com",
              profile: { firstName: "Vikram", lastName: "Patel" },
            },
          },
        ]);
      }
    } catch (e) {
      console.warn("Could not fetch site visits live", e);
    } finally {
      setLoading(false);
    }
  }, [backendUrl]);

  useEffect(() => {
    fetchVisits();
  }, [fetchVisits]);

  // Handle Status Update
  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/engagement/site-visits/${modalVisit.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
          remarks,
          feedback,
        }),
      });

      if (res.ok) {
        setNotificationMsg({ type: "success", text: `Site visit status successfully changed to ${newStatus}` });
        setModalVisit(null);
        setRemarks("");
        setFeedback("");
        fetchVisits();
      } else {
        setNotificationMsg({ type: "error", text: "Failed to update visit status." });
      }
    } catch (err) {
      setNotificationMsg({ type: "error", text: "Error submitting status change." });
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered visits
  const filtered = visits.filter((item) => {
    if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const buyerName = `${item.buyer?.profile?.firstName || ""} ${item.buyer?.profile?.lastName || ""}`.toLowerCase();
    const targetTitle = (item.property?.title || item.project?.name || "").toLowerCase();
    const hostName = `${item.host?.profile?.firstName || ""} ${item.host?.profile?.lastName || ""}`.toLowerCase();
    return buyerName.includes(q) || targetTitle.includes(q) || hostName.includes(q);
  });

  // KPI Calculations
  const totalCount = visits.length;
  const requestedCount = visits.filter((v) => v.status === "REQUESTED").length;
  const acceptedCount = visits.filter((v) => v.status === "ACCEPTED").length;
  const completedCount = visits.filter((v) => v.status === "COMPLETED").length;

  return (
    <DashboardLayout role="SUPER_ADMIN" title="Site Visits & Inspections Command Center">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Site Visits & Tours Registry</h1>
          <p className="text-sm text-slate-500 mt-1">
            Oversee on-site client walkthroughs, manage host assignments, and review inspection logs across all developments.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/super-admin/enquiries">
            <Button variant="outline" className="border-indigo-600 text-indigo-600 hover:bg-indigo-50">
              ← Enquiries Hub
            </Button>
          </Link>
          <Button variant="primary" onClick={fetchVisits} loading={loading}>
            Refresh Tours
          </Button>
        </div>
      </div>

      {notificationMsg && (
        <div
          className={`p-4 rounded-xl mb-6 text-sm flex items-center justify-between ${
            notificationMsg.type === "success"
              ? "bg-[#F5F3FF] text-[#334155] border border-[#A78BFA]/40"
              : "bg-[#FAF8FF] text-[#334155] border border-[#A78BFA]/40"
          }`}
        >
          <span>{notificationMsg.text}</span>
          <button
            onClick={() => setNotificationMsg(null)}
            className="text-xs font-semibold underline ml-4 hover:opacity-75"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="p-5 border-l-4 border-l-indigo-600">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Tours</div>
          <div className="text-3xl font-extrabold text-slate-800 mt-2">{totalCount}</div>
          <div className="text-xs text-indigo-600 mt-1 font-medium">All platform walkthroughs</div>
        </Card>
        <Card className="p-5 border-l-4 border-l-amber-500">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Confirmation</div>
          <div className="text-3xl font-extrabold text-[#4F46E5] mt-2">{requestedCount}</div>
          <div className="text-xs text-slate-500 mt-1">Requested by prospective buyers</div>
        </Card>
        <Card className="p-5 border-l-4 border-l-purple-600">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Confirmed Appointments</div>
          <div className="text-3xl font-extrabold text-purple-700 mt-2">{acceptedCount}</div>
          <div className="text-xs text-slate-500 mt-1">Scheduled & host allocated</div>
        </Card>
        <Card className="p-5 border-l-4 border-l-emerald-600">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Completed Tours</div>
          <div className="text-3xl font-extrabold text-[#4F46E5] mt-2">{completedCount}</div>
          <div className="text-xs text-[#4F46E5] mt-1 font-medium">Walkthrough conducted</div>
        </Card>
      </div>

      {/* Filters and Search Bar */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="w-full md:w-72">
            <Input
              placeholder="Search buyer, property, or host..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs font-semibold text-slate-500 mr-1">Status:</span>
            {[
              "ALL",
              "REQUESTED",
              "ACCEPTED",
              "COMPLETED",
              "RESCHEDULED",
              "REJECTED",
              "CANCELLED",
            ].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs rounded-full font-medium transition ${
                  statusFilter === st
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Visits Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h2 className="font-semibold text-slate-800">
            Site Inspections Directory ({filtered.length})
          </h2>
        </div>

        <Table
          columns={[
            {
              header: "Inspection Slot / Schedule",
              accessor: (row) => (
                <div>
                  <div className="font-semibold text-slate-800 text-sm">
                    {new Date(row.visitDate).toLocaleDateString("en-IN", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                  <div className="text-xs font-medium text-indigo-600 mt-0.5">{row.timeSlot}</div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    Booked on {new Date(row.createdAt).toLocaleDateString("en-IN")}
                  </div>
                </div>
              ),
            },
            {
              header: "Property / Project",
              accessor: (row) => (
                <div className="max-w-xs">
                  {row.property ? (
                    <div>
                      <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                        PROPERTY
                      </span>
                      <div className="text-sm font-medium text-slate-800 truncate mt-1">
                        {row.property.title}
                      </div>
                      {row.property.location && (
                        <div className="text-xs text-slate-500 mt-0.5">
                          {row.property.location.areaLocality}, {row.property.location.city}
                        </div>
                      )}
                    </div>
                  ) : row.project ? (
                    <div>
                      <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                        PROJECT
                      </span>
                      <div className="text-sm font-medium text-slate-800 truncate mt-1">
                        {row.project.name}
                      </div>
                      {row.project.location && (
                        <div className="text-xs text-slate-500 mt-0.5">
                          {row.project.location.areaLocality}, {row.project.location.city}
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Direct Venue Inspection</span>
                  )}
                </div>
              ),
            },
            {
              header: "Prospective Buyer",
              accessor: (row) => (
                <div>
                  <div className="text-sm font-semibold text-slate-700">
                    {row.buyer?.profile?.firstName
                      ? `${row.buyer.profile.firstName} ${row.buyer.profile.lastName || ""}`
                      : "Prospective Buyer"}
                  </div>
                  <div className="text-xs text-slate-500">{row.buyer?.email}</div>
                  {row.buyer?.phone && (
                    <div className="text-xs text-indigo-600 font-mono mt-0.5">{row.buyer.phone}</div>
                  )}
                </div>
              ),
            },
            {
              header: "Tour Host / Escort",
              accessor: (row) => (
                <div>
                  {row.host ? (
                    <div>
                      <div className="text-sm font-medium text-slate-800">
                        {row.host.profile?.firstName
                          ? `${row.host.profile.firstName} ${row.host.profile.lastName || ""}`
                          : row.host.email}
                      </div>
                      <div className="text-xs text-slate-400">{row.host.email}</div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Platform Host</span>
                  )}
                </div>
              ),
            },
            {
              header: "Status",
              accessor: (row) => (
                <Badge variant={STATUS_VARIANTS[row.status] || "neutral"}>
                  {row.status}
                </Badge>
              ),
            },
            {
              header: "Actions",
              accessor: (row) => (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                  onClick={() => {
                    setModalVisit(row);
                    setNewStatus(row.status);
                    setRemarks(row.remarks || "");
                    setFeedback(row.feedback || "");
                  }}
                >
                  Manage Status
                </Button>
              ),
            },
          ]}
          data={filtered}
          loading={loading}
          emptyMessage="No site visits found matching your filters."
        />
      </Card>

      {/* Update Visit Modal */}
      {modalVisit && (
        <Modal
          isOpen={!!modalVisit}
          onClose={() => setModalVisit(null)}
          title="Manage Site Walkthrough Appointment"
        >
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div>
              <p className="text-xs text-slate-500 mb-1">
                Venue:{" "}
                <span className="font-semibold text-slate-700">
                  {modalVisit.property?.title || modalVisit.project?.name || "Property Inspection"}
                </span>
              </p>
              <p className="text-xs text-slate-500 mb-3">
                Buyer:{" "}
                <span className="font-semibold text-slate-700">
                  {modalVisit.buyer?.profile?.firstName} {modalVisit.buyer?.profile?.lastName} (
                  {modalVisit.buyer?.email})
                </span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Appointment Status
              </label>
              <Select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                options={[
                  { value: "REQUESTED", label: "REQUESTED (Pending Host Approval)" },
                  { value: "ACCEPTED", label: "ACCEPTED (Confirmed Walkthrough)" },
                  { value: "RESCHEDULED", label: "RESCHEDULED" },
                  { value: "COMPLETED", label: "COMPLETED (Tour Successfully Done)" },
                  { value: "REJECTED", label: "REJECTED" },
                  { value: "CANCELLED", label: "CANCELLED" },
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Host / Internal Remarks
              </label>
              <Textarea
                placeholder="e.g. Host executive assigned. Gate pass QR generated."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={3}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Buyer / Inspection Feedback
              </label>
              <Textarea
                placeholder="e.g. Buyer loved the corner view. Interested in unit #402."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalVisit(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={actionLoading}>
                Update Walkthrough
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
}
