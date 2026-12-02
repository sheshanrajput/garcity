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
  NEW: "info",
  CONTACTED: "warning",
  INTERESTED: "purple",
  FOLLOW_UP_REQUIRED: "warning",
  SITE_VISIT_SCHEDULED: "purple",
  NEGOTIATION: "warning",
  CONVERTED: "success",
  CLOSED: "neutral",
  NOT_INTERESTED: "danger",
};

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [brokers, setBrokers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Assign Broker Modal State
  const [assignModalLead, setAssignModalLead] = useState(null);
  const [selectedBrokerId, setSelectedBrokerId] = useState("");
  const [assignNotes, setAssignNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState(null);

  // Status Change Modal State
  const [statusModalLead, setStatusModalLead] = useState(null);
  const [newStatus, setNewStatus] = useState("CONTACTED");
  const [statusNotes, setStatusNotes] = useState("");

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [enqRes, brokerRes] = await Promise.all([
        fetch(`${backendUrl}/api/engagement/enquiries?limit=50`, { headers }),
        fetch(`${backendUrl}/api/admin/users?role=BROKER`, { headers }),
      ]);

      if (enqRes.ok) {
        const json = await enqRes.json();
        setEnquiries(json.data || []);
      } else {
        // Fallback demo data
        setEnquiries([
          {
            id: "enq-101",
            subject: "Interested in 3BHK Bodakdev Apartment",
            message: "Looking for a walkthrough this Saturday. Need information on stamp duty and maintenance fees.",
            status: "NEW",
            source: "MARKETPLACE",
            createdAt: new Date().toISOString(),
            buyer: {
              email: "amit.buyer@garcity.com",
              phone: "+91 98765 43210",
              profile: { firstName: "Amit", lastName: "Sharma" },
            },
            property: {
              id: "prop-1",
              title: "Luxury 3BHK Apartment in Bodakdev",
              price: 13500000,
            },
            assignedBroker: null,
          },
          {
            id: "enq-102",
            subject: "Commercial Showroom Lease Discussion",
            message: "Requesting rate card for ground floor corner unit in Prime Business Park.",
            status: "INTERESTED",
            source: "PORTAL",
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            buyer: {
              email: "neha.investor@garcity.com",
              phone: "+91 98222 11223",
              profile: { firstName: "Neha", lastName: "Mehta" },
            },
            project: {
              id: "proj-1",
              name: "Garcity Heights & Commercial Hub",
            },
            assignedBroker: {
              email: "rajesh.broker@garcity.com",
              profile: { firstName: "Rajesh", lastName: "Desai" },
            },
          },
        ]);
      }

      if (brokerRes.ok) {
        const brokerJson = await brokerRes.json();
        setBrokers(brokerJson.data?.users || brokerJson.data || []);
      } else {
        setBrokers([
          { id: "broker-1", email: "rajesh.broker@garcity.com", profile: { firstName: "Rajesh", lastName: "Desai" } },
          { id: "broker-2", email: "priya.broker@garcity.com", profile: { firstName: "Priya", lastName: "Shah" } },
        ]);
      }
    } catch (e) {
      console.warn("Could not fetch enquiries live", e);
    } finally {
      setLoading(false);
    }
  }, [backendUrl]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  // Handle Lead Assignment
  const handleAssignBroker = async (e) => {
    e.preventDefault();
    if (!selectedBrokerId) return;
    setActionLoading(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/engagement/enquiries/${assignModalLead.id}/assign`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          brokerId: selectedBrokerId,
          notes: assignNotes,
        }),
      });

      if (res.ok) {
        setNotificationMsg({ type: "success", text: "Broker successfully assigned to client lead!" });
        setAssignModalLead(null);
        setSelectedBrokerId("");
        setAssignNotes("");
        fetchEnquiries();
      } else {
        setNotificationMsg({ type: "error", text: "Failed to assign broker. Please try again." });
      }
    } catch (err) {
      setNotificationMsg({ type: "error", text: "Error assigning broker." });
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Status Update
  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/engagement/enquiries/${statusModalLead.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
          responseNotes: statusNotes,
        }),
      });

      if (res.ok) {
        setNotificationMsg({ type: "success", text: `Lead status updated to ${newStatus}` });
        setStatusModalLead(null);
        setStatusNotes("");
        fetchEnquiries();
      } else {
        setNotificationMsg({ type: "error", text: "Failed to update lead status." });
      }
    } catch (err) {
      setNotificationMsg({ type: "error", text: "Error updating status." });
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered list
  const filtered = enquiries.filter((item) => {
    if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const buyerName = `${item.buyer?.profile?.firstName || ""} ${item.buyer?.profile?.lastName || ""}`.toLowerCase();
    const propTitle = (item.property?.title || item.project?.name || "").toLowerCase();
    const subject = (item.subject || "").toLowerCase();
    return buyerName.includes(q) || propTitle.includes(q) || subject.includes(q);
  });

  // KPI Calculations
  const totalCount = enquiries.length;
  const newCount = enquiries.filter((e) => e.status === "NEW").length;
  const activeCount = enquiries.filter((e) => ["CONTACTED", "INTERESTED", "SITE_VISIT_SCHEDULED", "NEGOTIATION"].includes(e.status)).length;
  const convertedCount = enquiries.filter((e) => e.status === "CONVERTED").length;

  return (
    <DashboardLayout role="SUPER_ADMIN" title="Enquiries & Leads Master Hub">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Enquiries & Leads Central Registry</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track incoming marketplace enquiries, monitor lead conversion lifecycles, and assign verified brokers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/super-admin/site-visits">
            <Button variant="outline" className="border-indigo-600 text-indigo-600 hover:bg-indigo-50">
              Site Visits Log →
            </Button>
          </Link>
          <Button variant="primary" onClick={fetchEnquiries} loading={loading}>
            Refresh Leads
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
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Enquiries</div>
          <div className="text-3xl font-extrabold text-slate-800 mt-2">{totalCount}</div>
          <div className="text-xs text-indigo-600 mt-1 font-medium">Marketplace & Project Inquiries</div>
        </Card>
        <Card className="p-5 border-l-4 border-l-amber-500">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">New Inbound Leads</div>
          <div className="text-3xl font-extrabold text-[#4F46E5] mt-2">{newCount}</div>
          <div className="text-xs text-slate-500 mt-1">Awaiting broker or owner outreach</div>
        </Card>
        <Card className="p-5 border-l-4 border-l-purple-600">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Pipeline</div>
          <div className="text-3xl font-extrabold text-purple-700 mt-2">{activeCount}</div>
          <div className="text-xs text-slate-500 mt-1">In discussion, visits, or negotiations</div>
        </Card>
        <Card className="p-5 border-l-4 border-l-emerald-600">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Converted Deals</div>
          <div className="text-3xl font-extrabold text-[#4F46E5] mt-2">{convertedCount}</div>
          <div className="text-xs text-[#4F46E5] mt-1 font-medium">Successfully closed / booked</div>
        </Card>
      </div>

      {/* Filters and Search Bar */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="w-full md:w-72">
            <Input
              placeholder="Search buyer, subject, property..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs font-semibold text-slate-500 mr-1">Status:</span>
            {[
              "ALL",
              "NEW",
              "CONTACTED",
              "INTERESTED",
              "SITE_VISIT_SCHEDULED",
              "CONVERTED",
              "CLOSED",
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
                {st.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Leads Table */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h2 className="font-semibold text-slate-800">
            Registered Inquiries ({filtered.length})
          </h2>
        </div>

        <Table
          columns={[
            {
              header: "Lead Details / Date",
              accessor: (row) => (
                <div>
                  <div className="font-medium text-slate-800 text-sm">{row.subject || "Property Enquiry"}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {new Date(row.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  {row.source && (
                    <span className="inline-block mt-1 text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                      SRC: {row.source}
                    </span>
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
                      : "Prospective Client"}
                  </div>
                  <div className="text-xs text-slate-500">{row.buyer?.email}</div>
                  {row.buyer?.phone && (
                    <div className="text-xs text-indigo-600 font-mono mt-0.5">{row.buyer.phone}</div>
                  )}
                </div>
              ),
            },
            {
              header: "Target Listing",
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
                      {row.property.price && (
                        <div className="text-xs font-bold text-slate-600 mt-0.5">
                          ₹{Number(row.property.price).toLocaleString("en-IN")}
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
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">Direct Platform Inquiry</span>
                  )}
                </div>
              ),
            },
            {
              header: "Assigned Broker",
              accessor: (row) => (
                <div>
                  {row.assignedBroker ? (
                    <div>
                      <div className="text-sm font-medium text-slate-800">
                        {row.assignedBroker.profile?.firstName
                          ? `${row.assignedBroker.profile.firstName} ${row.assignedBroker.profile.lastName || ""}`
                          : row.assignedBroker.email}
                      </div>
                      <div className="text-xs text-slate-400">{row.assignedBroker.email}</div>
                    </div>
                  ) : (
                    <span className="inline-flex items-center text-xs font-medium text-[#4F46E5] bg-[#FAF8FF] px-2.5 py-1 rounded-full">
                      Unassigned
                    </span>
                  )}
                </div>
              ),
            },
            {
              header: "Status",
              accessor: (row) => (
                <Badge variant={STATUS_VARIANTS[row.status] || "neutral"}>
                  {row.status.replace(/_/g, " ")}
                </Badge>
              ),
            },
            {
              header: "Actions",
              accessor: (row) => (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                    onClick={() => {
                      setAssignModalLead(row);
                      setSelectedBrokerId(row.assignedBrokerId || "");
                    }}
                  >
                    {row.assignedBrokerId ? "Reassign" : "Assign"}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="text-xs text-slate-700 bg-slate-100 hover:bg-slate-200"
                    onClick={() => {
                      setStatusModalLead(row);
                      setNewStatus(row.status);
                    }}
                  >
                    Update
                  </Button>
                </div>
              ),
            },
          ]}
          data={filtered}
          loading={loading}
          emptyMessage="No customer leads or inquiries found matching your filters."
        />
      </Card>

      {/* Assign Broker Modal */}
      {assignModalLead && (
        <Modal
          isOpen={!!assignModalLead}
          onClose={() => setAssignModalLead(null)}
          title="Assign Lead to Registered Broker"
        >
          <form onSubmit={handleAssignBroker} className="space-y-4">
            <div>
              <p className="text-xs text-slate-500 mb-2">
                Lead: <span className="font-semibold text-slate-700">{assignModalLead.subject}</span>
              </p>
              <p className="text-xs text-slate-500 mb-4">
                Client:{" "}
                <span className="font-semibold text-slate-700">
                  {assignModalLead.buyer?.profile?.firstName} {assignModalLead.buyer?.profile?.lastName} (
                  {assignModalLead.buyer?.email})
                </span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Broker / Agency
              </label>
              <Select
                value={selectedBrokerId}
                onChange={(e) => setSelectedBrokerId(e.target.value)}
                options={[
                  { value: "", label: "-- Choose a verified broker --" },
                  ...brokers.map((b) => ({
                    value: b.id,
                    label: `${b.profile?.firstName ? `${b.profile.firstName} ${b.profile.lastName || ""}` : b.email} (${b.email})`,
                  })),
                ]}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assignment Notes / Instructions
              </label>
              <Textarea
                placeholder="e.g. Client requested callback after 5 PM. High intent buyer."
                value={assignNotes}
                onChange={(e) => setAssignNotes(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAssignModalLead(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={actionLoading}
                disabled={!selectedBrokerId}
              >
                Confirm Assignment
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Status Update Modal */}
      {statusModalLead && (
        <Modal
          isOpen={!!statusModalLead}
          onClose={() => setStatusModalLead(null)}
          title="Update Lead Lifecycle Status"
        >
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div>
              <p className="text-xs text-slate-500 mb-3">
                Updating status for lead: <span className="font-semibold text-slate-700">{statusModalLead.subject}</span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Status
              </label>
              <Select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                options={[
                  { value: "NEW", label: "NEW" },
                  { value: "CONTACTED", label: "CONTACTED" },
                  { value: "INTERESTED", label: "INTERESTED" },
                  { value: "FOLLOW_UP_REQUIRED", label: "FOLLOW UP REQUIRED" },
                  { value: "SITE_VISIT_SCHEDULED", label: "SITE VISIT SCHEDULED" },
                  { value: "NEGOTIATION", label: "NEGOTIATION" },
                  { value: "CONVERTED", label: "CONVERTED" },
                  { value: "CLOSED", label: "CLOSED" },
                  { value: "NOT_INTERESTED", label: "NOT INTERESTED" },
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                CRM Progress Notes
              </label>
              <Textarea
                placeholder="e.g. Site visit conducted. Client finalizing token advance."
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStatusModalLead(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={actionLoading}>
                Save Status
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
}
