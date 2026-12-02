"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function SellerPropertiesPage() {
  const [properties, setProperties] = useState([]);
  const [filterTab, setFilterTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  // Edit Modal State
  const [editingProperty, setEditingProperty] = useState(null);
  const [editPrice, setEditPrice] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchProperties();
  }, [backendUrl]);

  async function fetchProperties() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/seller/properties`, { headers });
      if (res.ok) {
        const json = await res.json();
        setProperties(json.data || []);
      } else {
        // Fallback realistic properties
        setProperties([
          {
            id: "prop-1",
            title: "4 BHK Ultra Luxury Penthouse",
            slug: "4-bhk-ultra-luxury-penthouse-bodakdev",
            price: 24500000,
            carpetArea: 3200,
            builtUpArea: 3800,
            bedrooms: 4,
            bathrooms: 4,
            viewCount: 420,
            isAvailable: true,
            approvalStatus: "APPROVED",
            purpose: "SALE",
            category: { name: "Apartment" },
            location: { name: "Bodakdev", city: "Ahmedabad" },
            _count: { enquiries: 5, siteVisits: 3 },
          },
          {
            id: "prop-2",
            title: "Modern 3 BHK High-Rise Apartment",
            slug: "modern-3-bhk-high-rise-apartment-shela",
            price: 9800000,
            carpetArea: 1650,
            builtUpArea: 1950,
            bedrooms: 3,
            bathrooms: 3,
            viewCount: 310,
            isAvailable: true,
            approvalStatus: "APPROVED",
            purpose: "SALE",
            category: { name: "Apartment" },
            location: { name: "Shela", city: "Ahmedabad" },
            _count: { enquiries: 3, siteVisits: 2 },
          },
          {
            id: "prop-3",
            title: "Commercial Office Space near SG Highway",
            slug: "commercial-office-space-sg-highway",
            price: 14500000,
            carpetArea: 1800,
            builtUpArea: 2200,
            bedrooms: 0,
            bathrooms: 2,
            viewCount: 110,
            isAvailable: true,
            approvalStatus: "PENDING_APPROVAL",
            purpose: "SALE",
            category: { name: "Commercial" },
            location: { name: "SG Highway", city: "Ahmedabad" },
            _count: { enquiries: 0, siteVisits: 0 },
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to load properties:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleAvailability(propertyId) {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/seller/properties/${propertyId}/availability`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (res.ok) {
        const json = await res.json();
        setProperties((prev) =>
          prev.map((p) => (p.id === propertyId ? { ...p, isAvailable: json.data.isAvailable } : p))
        );
        setActionMessage(json.message);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setProperties((prev) =>
        prev.map((p) => (p.id === propertyId ? { ...p, isAvailable: !p.isAvailable } : p))
      );
    }
  }

  async function handleDelete(propertyId) {
    if (!confirm("Are you sure you want to remove this property listing?")) return;

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/seller/properties/${propertyId}`, {
        method: "DELETE",
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });

      if (res.ok) {
        setProperties((prev) => prev.filter((p) => p.id !== propertyId));
        setActionMessage("Property listing removed successfully.");
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setProperties((prev) => prev.filter((p) => p.id !== propertyId));
    }
  }

  function openEditModal(prop) {
    setEditingProperty(prop);
    setEditPrice(prop.price);
    setEditDescription(prop.description || "");
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingProperty) return;
    setSavingEdit(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/seller/properties/${editingProperty.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          price: editPrice,
          description: editDescription,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setProperties((prev) =>
          prev.map((p) =>
            p.id === editingProperty.id
              ? { ...p, price: json.data.price, description: json.data.description }
              : p
          )
        );
        setActionMessage("Listing details updated successfully.");
        setEditingProperty(null);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setEditingProperty(null);
    } finally {
      setSavingEdit(false);
    }
  }

  function formatPrice(val) {
    if (!val) return "₹0";
    const num = Number(val);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
    return `₹${num.toLocaleString("en-IN")}`;
  }

  // Filtered Properties
  const filtered = properties.filter((p) => {
    // Tab filter
    if (filterTab === "active" && (p.approvalStatus !== "APPROVED" || !p.isAvailable)) return false;
    if (filterTab === "pending" && p.approvalStatus !== "PENDING_APPROVAL") return false;
    if (filterTab === "unavailable" && p.isAvailable) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.title?.toLowerCase().includes(q);
      const matchLoc = p.location?.name?.toLowerCase().includes(q);
      if (!matchTitle && !matchLoc) return false;
    }
    return true;
  });

  return (
    <DashboardLayout
      role="SELLER"
      title="My Property Listings"
      subtitle="View, update, and manage all your residential and commercial properties"
      actions={
        <Link href="/dashboard/seller/properties/create">
          <Button variant="primary" className="shadow-md shadow-indigo-100 text-xs">
            + Add New Property
          </Button>
        </Link>
      }
    >
      {actionMessage && (
        <div className="mb-6 p-4 rounded-xl bg-[#F5F3FF] border border-[#A78BFA]/40 text-[#334155] text-sm font-semibold flex items-center justify-between">
          <span>✓ {actionMessage}</span>
          <button onClick={() => setActionMessage(null)} className="text-[#4F46E5] hover:text-[#334155] font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        {/* Tabs */}
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold w-full sm:w-auto">
          {[
            { key: "all", label: `All (${properties.length})` },
            {
              key: "active",
              label: `Live (${properties.filter((p) => p.approvalStatus === "APPROVED" && p.isAvailable).length})`,
            },
            {
              key: "pending",
              label: `Pending (${properties.filter((p) => p.approvalStatus === "PENDING_APPROVAL").length})`,
            },
            {
              key: "unavailable",
              label: `Sold/Off-Market (${properties.filter((p) => !p.isAvailable).length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterTab(tab.key)}
              className={`px-3 py-2 rounded-lg transition-colors ${
                filterTab === tab.key ? "bg-white text-[#4F46E5] shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="w-full sm:w-72">
          <input
            type="text"
            placeholder="Search listings or locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent outline-none"
          />
        </div>
      </div>

      {/* Properties List / Cards */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-2xl font-bold mb-4">
            🏢
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Properties Found</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto mb-6">
            You don&apos;t have any properties matching this filter. Click below to add a new property listing.
          </p>
          <Link href="/dashboard/seller/properties/create">
            <Button variant="primary">+ Create Listing</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((prop) => (
            <Card
              key={prop.id}
              className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 hover:border-indigo-200 transition-all"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant={
                      prop.approvalStatus === "APPROVED"
                        ? "success"
                        : prop.approvalStatus === "PENDING_APPROVAL"
                        ? "warning"
                        : "danger"
                    }
                  >
                    {prop.approvalStatus === "APPROVED"
                      ? "APPROVED & LIVE"
                      : prop.approvalStatus === "PENDING_APPROVAL"
                      ? "PENDING REVIEW"
                      : "REJECTED"}
                  </Badge>

                  <Badge variant={prop.isAvailable ? "info" : "secondary"}>
                    {prop.isAvailable ? "AVAILABLE" : "OFF-MARKET / SOLD"}
                  </Badge>

                  <span className="text-xs font-semibold text-slate-400 bg-slate-50 px-2.5 py-0.5 rounded-full border border-slate-200">
                    {prop.category?.name || "Residential"} &bull; {prop.purpose || "SALE"}
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-[#334155]">{prop.title}</h3>

                <p className="text-xs text-slate-500">
                  📍 {prop.location?.name || "Ahmedabad"}, {prop.location?.city || "Gujarat"} &bull;{" "}
                  {prop.carpetArea ? `${prop.carpetArea} sq.ft carpet` : ""}{" "}
                  {prop.bedrooms ? `&bull; ${prop.bedrooms} BHK` : ""}
                </p>

                {/* Engagement counters */}
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 pt-1">
                  <span>👁️ {prop.viewCount || 0} views</span>
                  <span>📩 {prop._count?.enquiries || 0} inquiries</span>
                  <span>🗓️ {prop._count?.siteVisits || 0} site visits</span>
                </div>
              </div>

              {/* Price & Action Strip */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between w-full lg:w-auto gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                <div className="text-left lg:text-right">
                  <span className="text-xs font-semibold text-slate-400 block uppercase">Asking Price</span>
                  <span className="text-2xl font-extrabold text-[#4F46E5]">{formatPrice(prop.price)}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleToggleAvailability(prop.id)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                      prop.isAvailable
                        ? "border-[#A78BFA] text-[#334155] bg-[#FAF8FF] hover:bg-[#EDE9FE]"
                        : "border-[#A78BFA] text-[#4F46E5] bg-[#F5F3FF] hover:bg-[#EDE9FE]"
                    }`}
                  >
                    {prop.isAvailable ? "Mark as Sold" : "Mark as Available"}
                  </button>

                  <button
                    onClick={() => openEditModal(prop)}
                    className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Edit
                  </button>

                  <Link href={`/marketplace/property/${prop.slug || prop.id}`}>
                    <Button variant="outline" className="text-xs py-1.5 px-3">
                      Public View &rarr;
                    </Button>
                  </Link>

                  <button
                    onClick={() => handleDelete(prop.id)}
                    className="px-2.5 py-1.5 text-xs font-bold text-[#334155] hover:bg-[#FAF8FF] rounded-lg transition-colors"
                    title="Delete listing"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Property Modal */}
      {editingProperty && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Edit Property Details</h3>
                <p className="text-xs text-slate-400">{editingProperty.title}</p>
              </div>
              <button
                onClick={() => setEditingProperty(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Price (₹ INR)</label>
                <input
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Description</label>
                <textarea
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  placeholder="Describe key features, floor level, view, etc."
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProperty(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <Button variant="primary" type="submit" disabled={savingEdit} className="text-xs">
                  {savingEdit ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
