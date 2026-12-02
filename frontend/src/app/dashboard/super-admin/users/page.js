"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Table from "@/components/common/Table";
import Modal from "@/components/common/Modal";
import { Select, Textarea } from "@/components/common/FormElements";

const ROLES_FILTER = [
  { label: "All Roles", value: "" },
  { label: "Super Admin", value: "SUPER_ADMIN" },
  { label: "Buyer", value: "BUYER" },
  { label: "Seller", value: "SELLER" },
  { label: "Broker", value: "BROKER" },
  { label: "Developer", value: "DEVELOPER" },
  { label: "Legal Consultant", value: "LEGAL_CONSULTANT" },
];

const STATUS_FILTER = [
  { label: "All Statuses", value: "" },
  { label: "Approved (Active)", value: "APPROVED" },
  { label: "Pending Approval", value: "PENDING" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Suspended", value: "SUSPENDED" },
  { label: "Deactivated", value: "DEACTIVATED" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modals state
  const [inspectUser, setInspectUser] = useState(null);
  const [statusModalUser, setStatusModalUser] = useState(null);
  const [newStatus, setNewStatus] = useState("APPROVED");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const params = new URLSearchParams({
        page: page.toString(),
        limit: "15",
      });
      if (search) params.append("search", search);
      if (selectedRole) params.append("role", selectedRole);
      if (selectedStatus) params.append("status", selectedStatus);

      const res = await fetch(`${backendUrl}/api/admin/users?${params.toString()}`, { headers });

      if (res.ok) {
        const json = await res.json();
        setUsers(json.data || []);
        setTotalPages(json.pagination?.totalPages || 1);
        setTotalCount(json.pagination?.total || 0);
      } else {
        // Seeded fallback demonstration
        setUsers([
          {
            id: "1",
            email: "admin@garcity.com",
            phone: "+91 99000 00001",
            status: "APPROVED",
            role: { name: "SUPER_ADMIN" },
            profile: { firstName: "Platform", lastName: "SuperAdmin", city: "Ahmedabad" },
            createdAt: new Date().toISOString(),
          },
          {
            id: "2",
            email: "aarav.sharma@garcity.com",
            phone: "+91 98250 11001",
            status: "APPROVED",
            role: { name: "BUYER" },
            profile: { firstName: "Aarav", lastName: "Sharma", city: "Ahmedabad" },
            createdAt: new Date().toISOString(),
          },
          {
            id: "3",
            email: "suresh.shah@garcity.com",
            phone: "+91 98250 22003",
            status: "PENDING",
            role: { name: "SELLER" },
            profile: { firstName: "Suresh", lastName: "Shah", city: "Ahmedabad" },
            createdAt: new Date().toISOString(),
          },
          {
            id: "4",
            email: "greentech.dev@garcity.com",
            phone: "+91 98250 44003",
            status: "REJECTED",
            role: { name: "DEVELOPER" },
            profile: { firstName: "Deepak", lastName: "Verma", city: "Gandhinagar" },
            developerProfile: { companyName: "GreenTech Habitat Infra", reraNumber: "PR/GJ/2025/112" },
            registrationApproval: { rejectionReason: "Missing certified RERA project documents." },
            createdAt: new Date().toISOString(),
          },
        ]);
        setTotalCount(16);
      }
    } catch (e) {
      console.warn("Could not fetch users live, using seeded view:", e);
    } finally {
      setLoading(false);
    }
  }, [backendUrl, page, search, selectedRole, selectedStatus]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleUpdateStatus = async () => {
    if (!statusModalUser) return;
    setStatusSubmitting(true);
    setActionSuccess(null);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/admin/users/${statusModalUser.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: newStatus,
          remarks: statusRemarks,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setActionSuccess(`User status updated to ${newStatus}`);
        setStatusModalUser(null);
        fetchUsers();
      } else {
        alert(data.message || "Failed to update status");
      }
    } catch (err) {
      alert("Failed to connect to backend server");
    } finally {
      setStatusSubmitting(false);
    }
  };

  const columns = [
    {
      header: "User / Account",
      accessor: "email",
      render: (r) => (
        <div>
          <div className="font-bold text-sm text-[#334155]">
            {r.profile?.firstName ? `${r.profile.firstName} ${r.profile.lastName}` : "Unnamed"}
          </div>
          <div className="text-xs text-slate-500">{r.email}</div>
        </div>
      ),
    },
    {
      header: "Role",
      accessor: "role",
      render: (r) => (
        <Badge variant={r.role?.name === "SUPER_ADMIN" ? "royal" : "default"}>
          {r.role?.name || "UNKNOWN"}
        </Badge>
      ),
    },
    {
      header: "Phone",
      accessor: "phone",
      render: (r) => <span className="font-mono text-xs">{r.phone || "—"}</span>,
    },
    {
      header: "Account Status",
      accessor: "status",
      render: (r) => {
        const variants = {
          APPROVED: "success",
          PENDING: "warning",
          REJECTED: "danger",
          SUSPENDED: "neutral",
          DEACTIVATED: "neutral",
        };
        return <Badge variant={variants[r.status] || "neutral"}>{r.status}</Badge>;
      },
    },
    {
      header: "Location",
      accessor: "city",
      render: (r) => <span className="text-xs text-slate-600">{r.profile?.city || "Gujarat"}</span>,
    },
    {
      header: "Actions",
      align: "right",
      render: (r) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setInspectUser(r)}
          >
            Inspect
          </Button>
          {r.role?.name !== "SUPER_ADMIN" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setStatusModalUser(r);
                setNewStatus(r.status);
                setStatusRemarks("");
              }}
            >
              Status
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="SUPER_ADMIN"
      title="User Management & Governance"
      subtitle={`Manage all registered accounts, permissions, and lifecycle states (${totalCount} Total Accounts)`}
      actions={
        <Link href="/dashboard/super-admin">
          <Button variant="outline" size="sm">
            &larr; Overview
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {actionSuccess && (
          <div className="p-4 rounded-xl bg-[#F5F3FF] border border-[#A78BFA]/40 text-[#334155] text-xs font-semibold">
            {actionSuccess}
          </div>
        )}

        {/* Filters & Search Card */}
        <Card noPadding>
          <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white rounded-2xl">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Search Users</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, phone..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#4F46E5]"
              />
            </div>

            <div>
              <Select
                label="Filter by Role"
                options={ROLES_FILTER}
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              />
            </div>

            <div>
              <Select
                label="Filter by Status"
                options={STATUS_FILTER}
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              />
            </div>
          </div>
        </Card>

        {/* Users Table */}
        <Table
          columns={columns}
          data={users}
          loading={loading}
          currentPage={page}
          totalPages={totalPages}
          onPageChange={(p) => setPage(p)}
          emptyMessage="No users match the selected search or filter criteria."
        />
      </div>

      {/* Inspect User Dossier Modal */}
      <Modal
        isOpen={!!inspectUser}
        onClose={() => setInspectUser(null)}
        title="User Account Dossier"
        confirmText="Close"
        onConfirm={() => setInspectUser(null)}
        maxWidth="max-w-2xl"
      >
        {inspectUser && (
          <div className="space-y-6 text-xs">
            <div className="flex items-center justify-between p-4 rounded-xl bg-[#FAF8FF] border border-[#A78BFA]/30">
              <div>
                <h4 className="font-bold text-sm text-[#334155]">
                  {inspectUser.profile?.firstName} {inspectUser.profile?.lastName}
                </h4>
                <p className="text-slate-500">{inspectUser.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="royal">{inspectUser.role?.name}</Badge>
                <Badge variant={inspectUser.status === "APPROVED" ? "success" : inspectUser.status === "PENDING" ? "warning" : "danger"}>
                  {inspectUser.status}
                </Badge>
              </div>
            </div>

            {/* Profile Information */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 block font-medium">User ID</span>
                <span className="font-mono text-slate-700">{inspectUser.id}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Mobile Phone</span>
                <span className="font-mono text-slate-700">{inspectUser.phone || "None"}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">City / State</span>
                <span className="text-slate-700">{inspectUser.profile?.city || "Ahmedabad"}, Gujarat</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Registration Date</span>
                <span className="text-slate-700">{new Date(inspectUser.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Role-Specific Attributes */}
            {inspectUser.brokerProfile && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-bold text-[#4F46E5] block">Broker Profile Details</span>
                <p>Agency: <strong>{inspectUser.brokerProfile.agencyName || "N/A"}</strong></p>
                <p>RERA Number: <strong>{inspectUser.brokerProfile.reraNumber || "N/A"}</strong></p>
              </div>
            )}

            {inspectUser.developerProfile && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-bold text-[#4F46E5] block">Developer Entity Details</span>
                <p>Company: <strong>{inspectUser.developerProfile.companyName || "N/A"}</strong></p>
                <p>RERA Registration: <strong>{inspectUser.developerProfile.reraNumber || "N/A"}</strong></p>
              </div>
            )}

            {inspectUser.legalConsultantProfile && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-bold text-[#4F46E5] block">Legal Consultant Practice</span>
                <p>Bar Council No: <strong>{inspectUser.legalConsultantProfile.barCouncilNumber || "N/A"}</strong></p>
              </div>
            )}

            {inspectUser.registrationApproval?.rejectionReason && (
              <div className="p-3 rounded-lg bg-[#FAF8FF] border border-[#A78BFA]/40 text-[#334155] space-y-1">
                <span className="font-bold block">Rejection Reason Record:</span>
                <p>{inspectUser.registrationApproval.rejectionReason}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Account Status Modification Modal */}
      <Modal
        isOpen={!!statusModalUser}
        onClose={() => setStatusModalUser(null)}
        title={`Modify Account Status for ${statusModalUser?.profile?.firstName || statusModalUser?.email}`}
        confirmText="Save Status Change"
        onConfirm={handleUpdateStatus}
        loading={statusSubmitting}
      >
        {statusModalUser && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-600">
              Select the new account status for <strong>{statusModalUser.email}</strong> ({statusModalUser.role?.name}).
              This action will dispatch an in-app notification and record an immutable audit log entry.
            </p>

            <Select
              label="Account Lifecycle Status"
              options={[
                { label: "Approved (Full Access)", value: "APPROVED" },
                { label: "Pending (Locked under Review)", value: "PENDING" },
                { label: "Suspended (Temporary Administrative Block)", value: "SUSPENDED" },
                { label: "Deactivated (Deactivated Account)", value: "DEACTIVATED" },
                { label: "Rejected (Application Rejected)", value: "REJECTED" },
              ]}
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
            />

            <Textarea
              label="Administrative Remarks / Justification"
              placeholder="e.g. KYC document verification completed / Terms violation..."
              value={statusRemarks}
              onChange={(e) => setStatusRemarks(e.target.value)}
              rows={3}
            />
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
