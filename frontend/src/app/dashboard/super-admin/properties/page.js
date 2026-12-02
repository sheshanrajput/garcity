"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Table from "@/components/common/Table";
import Modal from "@/components/common/Modal";
import { Textarea } from "@/components/common/FormElements";

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectModalProp, setRejectModalProp] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/properties/admin/pending`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.ok) {
        const json = await res.json();
        setProperties(json.data || []);
      } else {
        // Fallback seeded view
        setProperties([
          {
            id: "p-3",
            title: "4BHK Gated Villa in Bopal",
            slug: "4bhk-gated-villa-bopal-ahmedabad",
            purpose: "BUY",
            price: 24500000,
            builtUpArea: 3500,
            approvalStatus: "PENDING_APPROVAL",
            category: { name: "Villa / Bungalow" },
            location: { areaLocality: "Bopal", city: "Ahmedabad" },
            seller: { email: "vikram.patel@garcity.com", profile: { firstName: "Vikram", lastName: "Patel" } },
            createdAt: new Date().toISOString(),
          },
          {
            id: "p-1",
            title: "Luxury 3BHK Apartment in Bodakdev",
            slug: "luxury-3bhk-apartment-bodakdev-ahmedabad",
            purpose: "BUY",
            price: 13500000,
            builtUpArea: 2000,
            approvalStatus: "APPROVED",
            category: { name: "Apartment / Flat" },
            location: { areaLocality: "Bodakdev", city: "Ahmedabad" },
            seller: { email: "vikram.patel@garcity.com", profile: { firstName: "Vikram", lastName: "Patel" } },
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch (e) {
      console.warn("Could not fetch properties live");
    } finally {
      setLoading(false);
    }
  }, [backendUrl]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handleApprove = async (propId) => {
    setActionLoading(true);
    setActionSuccess(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/properties/admin/${propId}/approve`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setActionSuccess("Property approved successfully and published to marketplace!");
        fetchProperties();
      } else {
        const err = await res.json();
        alert(err.message || "Failed to approve property");
      }
    } catch (e) {
      alert("Backend connection error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectModalProp || !rejectionReason.trim()) {
      alert("Please enter a valid rejection reason");
      return;
    }
    setActionLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/properties/admin/${rejectModalProp.id}/reject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rejectionReason }),
      });
      if (res.ok) {
        setActionSuccess("Property listing rejected with notification sent to seller.");
        setRejectModalProp(null);
        setRejectionReason("");
        fetchProperties();
      } else {
        const err = await res.json();
        alert(err.message || "Failed to reject property");
      }
    } catch (e) {
      alert("Backend connection error");
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      header: "Property / Title",
      accessor: "title",
      render: (r) => (
        <div>
          <div className="font-bold text-sm text-[#334155]">{r.title}</div>
          <div className="text-xs text-slate-500">
            {r.location?.areaLocality}, {r.location?.city} &bull; {r.category?.name}
          </div>
        </div>
      ),
    },
    {
      header: "Seller",
      accessor: "seller",
      render: (r) => (
        <div>
          <div className="font-semibold text-xs text-[#334155]">
            {r.seller?.profile?.firstName} {r.seller?.profile?.lastName}
          </div>
          <div className="text-[11px] text-slate-500">{r.seller?.email}</div>
        </div>
      ),
    },
    {
      header: "Price",
      accessor: "price",
      render: (r) => (
        <span className="font-bold font-mono text-xs text-[#4F46E5]">
          ₹{(parseFloat(r.price) / 100000).toFixed(2)} Lacs
        </span>
      ),
    },
    {
      header: "Status",
      accessor: "approvalStatus",
      render: (r) => {
        const variants = {
          APPROVED: "success",
          PENDING_APPROVAL: "warning",
          REJECTED: "danger",
          DRAFT: "neutral",
        };
        return <Badge variant={variants[r.approvalStatus] || "neutral"}>{r.approvalStatus}</Badge>;
      },
    },
    {
      header: "Actions",
      align: "right",
      render: (r) => (
        <div className="flex items-center justify-end gap-2">
          {r.approvalStatus === "PENDING_APPROVAL" && (
            <>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleApprove(r.id)}
                disabled={actionLoading}
              >
                Approve
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setRejectModalProp(r);
                  setRejectionReason("");
                }}
                disabled={actionLoading}
              >
                Reject
              </Button>
            </>
          )}
          {r.approvalStatus === "APPROVED" && (
            <Badge variant="success" size="sm">
              Live Listing
            </Badge>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="SUPER_ADMIN"
      title="Property Listings &amp; Verification"
      subtitle="Super Admin listing review queue, verification audits &amp; marketplace controls"
      actions={
        <div className="flex gap-2">
          <Link href="/dashboard/super-admin">
            <Button variant="outline" size="sm">
              &larr; Overview
            </Button>
          </Link>
          <Link href="/dashboard/seller/properties/create">
            <Button variant="primary" size="sm">
              + New Property
            </Button>
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        {actionSuccess && (
          <div className="p-4 rounded-xl bg-[#F5F3FF] border border-[#A78BFA]/40 text-[#334155] text-xs font-semibold">
            {actionSuccess}
          </div>
        )}

        <Table
          columns={columns}
          data={properties}
          loading={loading}
          emptyMessage="No properties currently awaiting approval."
        />
      </div>

      {/* Reject Property Modal */}
      <Modal
        isOpen={!!rejectModalProp}
        onClose={() => setRejectModalProp(null)}
        title={`Reject Listing: "${rejectModalProp?.title}"`}
        confirmText="Confirm Rejection"
        confirmVariant="danger"
        onConfirm={handleReject}
        loading={actionLoading}
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600">
            Please provide a specific rejection reason for seller{" "}
            <strong>{rejectModalProp?.seller?.email}</strong> (e.g. incorrect pricing, incomplete floor plan, unverified deed).
          </p>

          <Textarea
            label="Rejection Reason *"
            placeholder="Minimum 5 characters detailing why this listing was not approved..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={3}
            required
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
