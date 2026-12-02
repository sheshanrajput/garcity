"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  PlusSquare,
  Search,
  MapPin,
  Copy,
  Trash2,
  Star,
  Edit3,
  CheckSquare,
  Square,
  BedDouble,
  Maximize2,
  CheckCircle2,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const INITIAL_PROPERTIES = [
  {
    id: "prop-101",
    title: "4 BHK Ultra Luxury Penthouse",
    purpose: "BUY",
    listingMode: "NEW",
    category: "RESIDENTIAL",
    type: "Penthouse",
    price: 24500000,
    area: 3450,
    bedrooms: 4,
    location: "Bodakdev, Ahmedabad",
    status: "ACTIVE",
    isFeatured: true,
    views: 412,
    inquiries: 14,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "prop-102",
    title: "Suvas Ananta 4 BHK Villa",
    purpose: "BUY",
    listingMode: "NEW",
    category: "RESIDENTIAL",
    type: "Villa",
    price: 18500000,
    area: 3100,
    bedrooms: 4,
    location: "Kasindra, Ahmedabad",
    status: "ACTIVE",
    isFeatured: true,
    views: 329,
    inquiries: 9,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "prop-103",
    title: "SG Highway Corporate Office Floor",
    purpose: "RENT",
    listingMode: "RESALE",
    category: "COMMERCIAL",
    type: "Office",
    price: 145000,
    area: 2200,
    bedrooms: 0,
    location: "SG Highway, Ahmedabad",
    status: "PENDING_APPROVAL",
    isFeatured: false,
    views: 94,
    inquiries: 3,
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "prop-104",
    title: "Modern 3 BHK High-Rise Apartment",
    purpose: "BUY",
    listingMode: "RESALE",
    category: "RESIDENTIAL",
    type: "Flat",
    price: 9800000,
    area: 1850,
    bedrooms: 3,
    location: "Shela, Ahmedabad",
    status: "SOLD",
    isFeatured: false,
    views: 518,
    inquiries: 19,
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "prop-105",
    title: "Bopal Corner Retail Shop",
    purpose: "RENT",
    listingMode: "NEW",
    category: "COMMERCIAL",
    type: "Shop",
    price: 65000,
    area: 780,
    bedrooms: 0,
    location: "Bopal, Ahmedabad",
    status: "RENTED",
    isFeatured: false,
    views: 210,
    inquiries: 7,
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "prop-106",
    title: "GIFT City Riverfront Plot",
    purpose: "BUY",
    listingMode: "NEW",
    category: "RESIDENTIAL",
    type: "Plot",
    price: 31000000,
    area: 4500,
    bedrooms: 0,
    location: "GIFT City, Gandhinagar",
    status: "DRAFT",
    isFeatured: false,
    views: 0,
    inquiries: 0,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "prop-107",
    title: "2 BHK Budget Flat (Expired)",
    purpose: "BUY",
    listingMode: "RESALE",
    category: "RESIDENTIAL",
    type: "Flat",
    price: 4800000,
    area: 1120,
    bedrooms: 2,
    location: "Hathijan, Ahmedabad",
    status: "EXPIRED",
    isFeatured: false,
    views: 140,
    inquiries: 2,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "prop-108",
    title: "Incomplete Document Warehouse",
    purpose: "RENT",
    listingMode: "RESALE",
    category: "COMMERCIAL",
    type: "Shop",
    price: 90000,
    area: 3200,
    bedrooms: 0,
    location: "Sanathal, Ahmedabad",
    status: "REJECTED",
    isFeatured: false,
    views: 12,
    inquiries: 0,
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
  },
];

const STATUS_TABS = [
  { key: "ALL", label: "All" },
  { key: "ACTIVE", label: "Active" },
  { key: "PENDING_APPROVAL", label: "Pending" },
  { key: "DRAFT", label: "Drafts" },
  { key: "REJECTED", label: "Rejected" },
  { key: "SOLD", label: "Sold" },
  { key: "RENTED", label: "Rented" },
  { key: "EXPIRED", label: "Expired" },
  { key: "FEATURED", label: "Featured" },
];

export default function BrokerPropertiesPage() {
  const [properties, setProperties] = useState(INITIAL_PROPERTIES);
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingProp, setEditingProp] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [toastMsg, setToastMsg] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    async function loadMyListings() {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
        if (!token) return;
        const res = await fetch(`${backendUrl}/api/properties/my-listings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.data) && json.data.length > 0) {
            const mapped = json.data.map((p) => ({
              id: p.id,
              title: p.title,
              purpose: p.purpose || "BUY",
              listingMode: "NEW",
              category: p.category?.type || "RESIDENTIAL",
              type: p.category?.name || "Flat",
              price: Number(p.price),
              area: Number(p.builtUpArea || 1500),
              bedrooms: p.bedrooms || 0,
              location: `${p.location?.areaLocality || "Ahmedabad"}, ${p.location?.city || "Gujarat"}`,
              status: p.approvalStatus === "APPROVED" ? "ACTIVE" : p.approvalStatus,
              isFeatured: !!p.isFeatured,
              views: p.viewCount || 0,
              inquiries: 0,
              image: p.images?.[0]?.imageUrl || INITIAL_PROPERTIES[0].image,
            }));
            setProperties(mapped);
          }
        }
      } catch (e) {}
    }
    loadMyListings();
  }, [backendUrl]);

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const formatPrice = (val, purpose) => {
    const num = Number(val) || 0;
    const suffix = purpose === "RENT" ? "/mo" : "";
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr${suffix}`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L${suffix}`;
    return `₹${num.toLocaleString("en-IN")}${suffix}`;
  };

  const filtered = properties.filter((p) => {
    const matchesTab =
      activeTab === "ALL"
        ? true
        : activeTab === "FEATURED"
        ? p.isFeatured
        : p.status === activeTab;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      p.type.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkAction = (action) => {
    if (selectedIds.length === 0) return;
    if (action === "DELETE") {
      setProperties((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
      notify(`Deleted ${selectedIds.length} selected property listing(s).`);
    } else if (action === "SOLD" || action === "RENTED" || action === "ACTIVE") {
      setProperties((prev) =>
        prev.map((p) => (selectedIds.includes(p.id) ? { ...p, status: action } : p))
      );
      notify(`Updated ${selectedIds.length} listing(s) to ${action}.`);
    } else if (action === "FEATURED") {
      setProperties((prev) =>
        prev.map((p) => (selectedIds.includes(p.id) ? { ...p, isFeatured: true } : p))
      );
      notify(`Requested Featured status for ${selectedIds.length} listing(s).`);
    }
    setSelectedIds([]);
  };

  const handleDuplicate = (prop) => {
    const copy = {
      ...prop,
      id: `prop-copy-${Date.now()}`,
      title: `${prop.title} (Copy)`,
      status: "DRAFT",
      isFeatured: false,
      views: 0,
      inquiries: 0,
    };
    setProperties((prev) => [copy, ...prev]);
    notify(`Duplicated "${prop.title}" as Draft.`);
  };

  const handleDelete = (id) => {
    setProperties((prev) => prev.filter((p) => p.id !== id));
    notify("Property listing removed.");
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingProp) return;
    setProperties((prev) =>
      prev.map((p) =>
        p.id === editingProp.id
          ? { ...p, title: editTitle, price: Number(editPrice) || p.price }
          : p
      )
    );
    setEditingProp(null);
    notify("Property details updated.");
  };

  return (
    <DashboardLayout
      role="BROKER"
      title="Property Management"
      subtitle="Manage active, draft, pending, sold, rented, expired, and featured property listings"
      actions={
        <Button variant="default" size="sm" asChild>
          <Link href="/dashboard/broker/post-property">
            <PlusSquare className="w-3.5 h-3.5" />
            <span>Add New Property</span>
          </Link>
        </Button>
      }
    >
      {toastMsg && (
        <div className="mb-4 p-3.5 rounded-xl bg-secondary border border-[#A78BFA]/40 text-card-foreground text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Filter Tabs & Search */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-5">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="overflow-x-auto">
          <TabsList className="w-max">
            {STATUS_TABS.map((t) => (
              <TabsTrigger key={t.key} value={t.key}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="w-full xl:w-72 relative">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search properties, localities..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <Card className="mb-5 border-[#A78BFA]/50 bg-secondary/40">
          <CardContent className="p-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-card-foreground">
              {selectedIds.length} listing(s) selected for bulk management
            </span>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => handleBulkAction("ACTIVE")}>
                Mark Active
              </Button>
              <Button size="sm" variant="secondary" onClick={() => handleBulkAction("SOLD")}>
                Mark Sold
              </Button>
              <Button size="sm" variant="secondary" onClick={() => handleBulkAction("RENTED")}>
                Mark Rented
              </Button>
              <Button size="sm" variant="secondary" onClick={() => handleBulkAction("FEATURED")}>
                Request Featured
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleBulkAction("DELETE")}>
                Delete Selected
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Property Grid */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center mb-3">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-card-foreground">No Properties in This View</h3>
            <p className="text-xs text-muted-foreground mt-1 mb-4">
              Try switching tabs or add a new property listing.
            </p>
            <Button size="sm" asChild>
              <Link href="/dashboard/broker/post-property">Add New Property</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((prop) => {
            const isSelected = selectedIds.includes(prop.id);
            return (
              <Card
                key={prop.id}
                className={`overflow-hidden transition-colors ${
                  isSelected ? "border-[#4F46E5] dark:border-[#A78BFA]" : "hover:border-[#A78BFA]"
                }`}
              >
                <div className="relative h-44 bg-muted">
                  <img src={prop.image} alt={prop.title} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => toggleSelect(prop.id)}
                    className="absolute top-3 left-3 h-7 w-7 rounded-lg bg-card/90 border border-border flex items-center justify-center text-card-foreground cursor-pointer"
                    title="Select for bulk action"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                  <div className="absolute top-3 right-3 flex gap-1.5">
                    {prop.isFeatured && (
                      <Badge variant="default">
                        <Star className="w-3 h-3" />
                        <span>Featured</span>
                      </Badge>
                    )}
                    <Badge variant="slate">{prop.status.replace(/_/g, " ")}</Badge>
                  </div>
                </div>

                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-lg font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                        {formatPrice(prop.price, prop.purpose)}
                      </div>
                      <h3 className="text-sm font-bold text-card-foreground line-clamp-1">
                        {prop.title}
                      </h3>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{prop.location}</span>
                      </p>
                    </div>
                    <Badge variant="secondary">{prop.type}</Badge>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5" />
                      {prop.bedrooms > 0 ? `${prop.bedrooms} BHK` : prop.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5" />
                      {prop.area} sq.ft
                    </span>
                    <span>{prop.views} views &bull; {prop.inquiries} leads</span>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setEditingProp(prop);
                        setEditTitle(prop.title);
                        setEditPrice(String(prop.price));
                      }}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleDuplicate(prop)}
                      title="Duplicate Property"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(prop.id)}
                      title="Delete Property"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Quick Edit Dialog */}
      <Dialog open={!!editingProp} onOpenChange={(open) => !open && setEditingProp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Property Listing</DialogTitle>
            <DialogDescription>Update title or asking price for {editingProp?.location}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold block mb-1.5">Property Title</label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1.5">Price (INR)</label>
              <Input type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingProp(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
