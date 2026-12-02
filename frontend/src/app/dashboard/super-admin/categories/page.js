"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Table from "@/components/common/Table";
import Modal from "@/components/common/Modal";
import { Input, Select, Textarea } from "@/components/common/FormElements";

export default function AdminTaxonomyPage() {
  const [activeTab, setActiveTab] = useState("categories");
  const [data, setData] = useState({
    categories: [],
    locations: [],
    amenities: [],
    purposes: [],
    constructionStatuses: [],
  });
  const [loading, setLoading] = useState(true);

  // Modals
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCat, setNewCat] = useState({ name: "", slug: "", type: "RESIDENTIAL", description: "" });
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [newLoc, setNewLoc] = useState({ state: "Gujarat", city: "Ahmedabad", areaLocality: "", pincode: "" });
  const [amenityModalOpen, setAmenityModalOpen] = useState(false);
  const [newAmenity, setNewAmenity] = useState({ name: "", category: "General" });
  const [submitting, setSubmitting] = useState(false);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const fetchTaxonomies = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${backendUrl}/api/taxonomies/all`);
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      } else {
        // Fallback seeded view
        setData({
          purposes: [
            { value: "BUY", label: "Buy (For Sale)" },
            { value: "RENT", label: "Rent / Lease" },
            { value: "RESALE", label: "Resale" },
          ],
          constructionStatuses: [
            { value: "NEW_LAUNCH", label: "New Launch" },
            { value: "UNDER_CONSTRUCTION", label: "Under Construction" },
            { value: "READY_TO_MOVE", label: "Ready to Move" },
          ],
          categories: [
            { id: "1", name: "Apartment / Flat", slug: "apartment", type: "RESIDENTIAL", _count: { properties: 1 }, isActive: true },
            { id: "2", name: "Villa / Bungalow", slug: "villa", type: "RESIDENTIAL", _count: { properties: 1 }, isActive: true },
            { id: "3", name: "Commercial Office", slug: "commercial-office", type: "COMMERCIAL", _count: { properties: 1 }, isActive: true },
            { id: "4", name: "Retail Showroom", slug: "retail-showroom", type: "COMMERCIAL", _count: { properties: 0 }, isActive: true },
            { id: "5", name: "Residential Plot", slug: "residential-plot", type: "PLOT_LAND", _count: { properties: 0 }, isActive: true },
          ],
          locations: [
            { id: "1", state: "Gujarat", city: "Ahmedabad", areaLocality: "Bodakdev", pincode: "380054", _count: { properties: 1, projects: 0 } },
            { id: "2", state: "Gujarat", city: "Ahmedabad", areaLocality: "SG Highway", pincode: "380054", _count: { properties: 1, projects: 0 } },
            { id: "3", state: "Gujarat", city: "Ahmedabad", areaLocality: "Bopal", pincode: "380058", _count: { properties: 1, projects: 1 } },
            { id: "4", state: "Gujarat", city: "Ahmedabad", areaLocality: "Prahlad Nagar", pincode: "380015", _count: { properties: 0, projects: 0 } },
            { id: "5", state: "Gujarat", city: "Gandhinagar", areaLocality: "GIFT City", pincode: "382355", _count: { properties: 0, projects: 0 } },
          ],
          amenities: [
            { id: "1", name: "Covered Parking", category: "General" },
            { id: "2", name: "Swimming Pool", category: "Leisure" },
            { id: "3", name: "Club House", category: "Leisure" },
            { id: "4", name: "24/7 Security & CCTV", category: "Safety" },
            { id: "5", name: "Gymnasium", category: "Fitness" },
          ],
        });
      }
    } catch (e) {
      console.warn("Could not fetch live taxonomies, using defaults");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaxonomies();
  }, [backendUrl]);

  const handleCreateCategory = async () => {
    setSubmitting(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/taxonomies/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(newCat),
      });
      if (res.ok) {
        setCatModalOpen(false);
        setNewCat({ name: "", slug: "", type: "RESIDENTIAL", description: "" });
        fetchTaxonomies();
      } else {
        const err = await res.json();
        alert(err.message || "Failed to create category");
      }
    } catch (e) {
      alert("Backend connection error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateLocation = async () => {
    setSubmitting(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/taxonomies/locations`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(newLoc),
      });
      if (res.ok) {
        setLocModalOpen(false);
        setNewLoc({ state: "Gujarat", city: "Ahmedabad", areaLocality: "", pincode: "" });
        fetchTaxonomies();
      } else {
        const err = await res.json();
        alert(err.message || "Failed to add location");
      }
    } catch (e) {
      alert("Backend connection error");
    } finally {
      setSubmitting(false);
    }
  };

  const categoryColumns = [
    { header: "Category Name", accessor: "name", render: (r) => <span className="font-bold text-[#334155]">{r.name}</span> },
    { header: "Slug", accessor: "slug", render: (r) => <code className="text-xs text-[#4F46E5] font-mono">{r.slug}</code> },
    { header: "Type", accessor: "type", render: (r) => <Badge variant="default">{r.type}</Badge> },
    { header: "Listings", accessor: "_count", render: (r) => <span className="font-semibold">{r._count?.properties || 0}</span> },
    { header: "Status", accessor: "isActive", render: (r) => <Badge variant={r.isActive ? "success" : "neutral"}>{r.isActive ? "Active" : "Inactive"}</Badge> },
  ];

  const locationColumns = [
    { header: "Locality / Area", accessor: "areaLocality", render: (r) => <span className="font-bold text-[#334155]">{r.areaLocality}</span> },
    { header: "City", accessor: "city" },
    { header: "State", accessor: "state" },
    { header: "Pincode", accessor: "pincode", render: (r) => <span className="font-mono">{r.pincode || "—"}</span> },
    {
      header: "Active Inventory",
      accessor: "inventory",
      render: (r) => (
        <span className="text-xs text-slate-500">
          Props: <strong>{r._count?.properties || 0}</strong> &bull; Projects: <strong>{r._count?.projects || 0}</strong>
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="SUPER_ADMIN"
      title="Categories &amp; Location Management"
      subtitle="Configure property taxonomy, Ahmedabad localities, amenities &amp; construction stages"
      actions={
        <div className="flex gap-2">
          <Link href="/dashboard/super-admin">
            <Button variant="outline" size="sm">
              &larr; Overview
            </Button>
          </Link>
          {activeTab === "categories" && (
            <Button variant="primary" size="sm" onClick={() => setCatModalOpen(true)}>
              + Add Category
            </Button>
          )}
          {activeTab === "locations" && (
            <Button variant="primary" size="sm" onClick={() => setLocModalOpen(true)}>
              + Add Locality
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 gap-6 text-xs font-bold uppercase tracking-wider">
          {[
            { id: "categories", label: `Property Categories (${data.categories.length})` },
            { id: "locations", label: `Localities (${data.locations.length})` },
            { id: "amenities", label: `Amenities (${data.amenities.length})` },
            { id: "system", label: "Purposes & Construction Enums" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 border-b-2 transition cursor-pointer ${
                activeTab === tab.id
                  ? "border-[#4F46E5] text-[#4F46E5]"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Categories */}
        {activeTab === "categories" && (
          <Table columns={categoryColumns} data={data.categories} loading={loading} />
        )}

        {/* Tab 2: Locations */}
        {activeTab === "locations" && (
          <Table columns={locationColumns} data={data.locations} loading={loading} />
        )}

        {/* Tab 3: Amenities */}
        {activeTab === "amenities" && (
          <Card title="Standard Platform Amenities">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {data.amenities.map((am) => (
                <div key={am.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="font-semibold text-xs text-[#334155]">{am.name}</div>
                  <Badge variant="default" size="sm" className="mt-1">
                    {am.category || "General"}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Tab 4: System Enums */}
        {activeTab === "system" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="Property Purposes (Marketplace Segments)">
              <div className="space-y-2">
                {data.purposes.map((p) => (
                  <div key={p.value} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="font-bold text-xs text-[#334155]">{p.label}</span>
                    <Badge variant="royal">{p.value}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Construction Statuses">
              <div className="space-y-2">
                {data.constructionStatuses.map((cs) => (
                  <div key={cs.value} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <span className="font-bold text-xs text-[#334155]">{cs.label}</span>
                    <Badge variant="default">{cs.value}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Add Category Modal */}
      <Modal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Add Property Category"
        confirmText="Save Category"
        onConfirm={handleCreateCategory}
        loading={submitting}
      >
        <div className="space-y-4">
          <Input
            label="Category Name"
            placeholder="e.g. Penthouse"
            value={newCat.name}
            onChange={(e) => {
              const name = e.target.value;
              const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              setNewCat((prev) => ({ ...prev, name, slug }));
            }}
            required
          />
          <Input
            label="Slug (URL Friendly)"
            placeholder="penthouse"
            value={newCat.slug}
            onChange={(e) => setNewCat((prev) => ({ ...prev, slug: e.target.value }))}
            required
          />
          <Select
            label="Category Group"
            options={[
              { label: "Residential", value: "RESIDENTIAL" },
              { label: "Commercial", value: "COMMERCIAL" },
              { label: "Plot / Land", value: "PLOT_LAND" },
              { label: "Other", value: "OTHER" },
            ]}
            value={newCat.type}
            onChange={(e) => setNewCat((prev) => ({ ...prev, type: e.target.value }))}
          />
          <Textarea
            label="Description"
            placeholder="Brief description of this category..."
            value={newCat.description}
            onChange={(e) => setNewCat((prev) => ({ ...prev, description: e.target.value }))}
          />
        </div>
      </Modal>

      {/* Add Location Modal */}
      <Modal
        isOpen={locModalOpen}
        onClose={() => setLocModalOpen(false)}
        title="Add Locality / Area"
        confirmText="Save Locality"
        onConfirm={handleCreateLocation}
        loading={submitting}
      >
        <div className="space-y-4">
          <Input
            label="Area / Locality Name"
            placeholder="e.g. Science City"
            value={newLoc.areaLocality}
            onChange={(e) => setNewLoc((prev) => ({ ...prev, areaLocality: e.target.value }))}
            required
          />
          <Input
            label="City"
            placeholder="Ahmedabad"
            value={newLoc.city}
            onChange={(e) => setNewLoc((prev) => ({ ...prev, city: e.target.value }))}
            required
          />
          <Input
            label="State"
            value={newLoc.state}
            onChange={(e) => setNewLoc((prev) => ({ ...prev, state: e.target.value }))}
            required
          />
          <Input
            label="Pincode"
            placeholder="380060"
            value={newLoc.pincode}
            onChange={(e) => setNewLoc((prev) => ({ ...prev, pincode: e.target.value }))}
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
