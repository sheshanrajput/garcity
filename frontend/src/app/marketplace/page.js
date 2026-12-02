"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import { Select } from "@/components/common/FormElements";

export default function MarketplacePage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [purpose, setPurpose] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "9",
        sortBy,
      });

      if (searchQuery) params.append("q", searchQuery);
      if (purpose) params.append("purpose", purpose);
      if (category) params.append("category", category);
      if (minPrice) params.append("minPrice", minPrice);
      if (maxPrice) params.append("maxPrice", maxPrice);
      if (bedrooms) params.append("bedrooms", bedrooms);

      const res = await fetch(`${backendUrl}/api/marketplace/search?${params.toString()}`);

      if (res.ok) {
        const json = await res.json();
        setProperties(json.data || []);
        setTotalPages(json.pagination?.totalPages || 1);
        setTotalCount(json.pagination?.total || 0);
      } else {
        // Fallback seeded view
        setProperties([
          {
            id: "1",
            title: "Luxury 3BHK Apartment in Bodakdev",
            slug: "luxury-3bhk-apartment-bodakdev-ahmedabad",
            purpose: "BUY",
            price: 13500000,
            pricePerSqFt: 6750,
            builtUpArea: 2000,
            carpetArea: 1650,
            bedrooms: 3,
            bathrooms: 3,
            parkingSpots: 2,
            category: { name: "Apartment / Flat", slug: "apartment" },
            location: { areaLocality: "Bodakdev", city: "Ahmedabad" },
            images: [{ imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800" }],
          },
          {
            id: "2",
            title: "Premium Corporate Office Space on SG Highway",
            slug: "corporate-office-space-sg-highway-ahmedabad",
            purpose: "BUY",
            price: 9500000,
            pricePerSqFt: 7916,
            builtUpArea: 1200,
            carpetArea: 980,
            bedrooms: 0,
            bathrooms: 2,
            parkingSpots: 3,
            category: { name: "Commercial Office", slug: "commercial-office" },
            location: { areaLocality: "SG Highway", city: "Ahmedabad" },
            images: [{ imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800" }],
          },
        ]);
        setTotalCount(2);
      }
    } catch (e) {
      console.warn("Could not fetch marketplace properties live, using defaults");
    } finally {
      setLoading(false);
    }
  }, [backendUrl, page, searchQuery, purpose, category, sortBy, minPrice, maxPrice, bedrooms]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const formatPrice = (val) => {
    const num = parseFloat(val);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lacs`;
    return `₹${num.toLocaleString("en-IN")}`;
  };

  return (
    <div className="min-h-screen bg-[#FAF8FF] text-[#334155] font-sans flex flex-col">
      <Header />

      {/* Hero Search Header */}
      <section className="bg-white border-b border-slate-200 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4F46E5] bg-[#F5F3FF] px-2.5 py-1 rounded-full border border-[#A78BFA]/30 inline-block mb-3">
              Ahmedabad &bull; Gujarat Real Estate
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#334155] tracking-tight">
              Explore Verified Properties in GarCity
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Browse RERA-compliant apartments, luxury villas, and corporate commercial spaces
            </p>
          </div>

          {/* Quick Search Bar */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by locality (e.g. Bodakdev, SG Highway, Bopal) or title..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-[#FAF8FF] text-sm focus:outline-none focus:bg-white focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
              />
            </div>
            <Button variant="primary" size="lg" onClick={() => { setPage(1); fetchProperties(); }}>
              Search Properties
            </Button>
          </div>
        </div>
      </section>

      {/* Main Content Area: Sidebar Filters & Catalog Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Filters Sidebar */}
          <aside className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-bold text-sm text-[#334155]">Filters</h3>
                <button
                  onClick={() => {
                    setPurpose("");
                    setCategory("");
                    setMinPrice("");
                    setMaxPrice("");
                    setBedrooms("");
                    setSearchQuery("");
                    setPage(1);
                  }}
                  className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                >
                  Reset All
                </button>
              </div>

              {/* Purpose */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Purpose
                </label>
                <div className="grid grid-cols-3 gap-1 bg-[#FAF8FF] p-1 rounded-xl border border-slate-200">
                  {["", "BUY", "RENT"].map((p) => (
                    <button
                      key={p}
                      onClick={() => { setPurpose(p); setPage(1); }}
                      className={`py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                        purpose === p ? "bg-[#4F46E5] text-white" : "text-slate-600 hover:text-[#4F46E5]"
                      }`}
                    >
                      {p === "" ? "All" : p === "BUY" ? "Buy" : "Rent"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Category
                </label>
                <Select
                  options={[
                    { label: "All Categories", value: "" },
                    { label: "Apartments & Flats", value: "apartment" },
                    { label: "Villas & Bungalows", value: "villa" },
                    { label: "Commercial Office", value: "commercial-office" },
                    { label: "Retail Showroom", value: "retail-showroom" },
                    { label: "Residential Plots", value: "residential-plot" },
                  ]}
                  value={category}
                  onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                />
              </div>

              {/* Bedrooms */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Bedrooms (BHK)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {["", "2", "3", "4"].map((b) => (
                    <button
                      key={b}
                      onClick={() => { setBedrooms(b); setPage(1); }}
                      className={`py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                        bedrooms === b
                          ? "bg-[#4F46E5] text-white border-[#4F46E5]"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {b === "" ? "Any" : `${b} BHK`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget Range */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Budget (INR)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min ₹"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#4F46E5]"
                  />
                  <input
                    type="number"
                    placeholder="Max ₹"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>
            </div>
          </aside>

          {/* Catalog Listings */}
          <div className="lg:col-span-3 space-y-6">
            {/* Header bar: Results count & Sort */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="text-xs font-medium text-slate-500">
                Showing <strong className="text-[#334155]">{properties.length}</strong> of{" "}
                <strong className="text-[#334155]">{totalCount}</strong> verified properties
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-[#334155] focus:outline-none focus:border-[#4F46E5]"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="area_desc">Largest Area</option>
                </select>
              </div>
            </div>

            {/* Grid of Property Cards */}
            {loading ? (
              <div className="py-24 text-center text-slate-400">Loading verified properties...</div>
            ) : properties.length === 0 ? (
              <div className="py-24 text-center bg-white rounded-2xl border border-slate-200 p-8">
                <h3 className="font-bold text-base text-[#334155]">No properties found</h3>
                <p className="text-xs text-slate-500 mt-1">Try adjusting your filters or search keywords.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((p) => {
                  const img = p.images?.[0]?.imageUrl || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800";
                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:border-[#A78BFA] hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        {/* Image Thumbnail & Badges */}
                        <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img}
                            alt={p.title}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-3 left-3 flex gap-1.5">
                            <Badge variant="royal" size="sm">{p.purpose}</Badge>
                            <Badge variant="default" size="sm">{p.category?.name}</Badge>
                          </div>
                          <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-lg text-xs font-bold text-[#4F46E5] shadow-xs">
                            {formatPrice(p.price)}
                          </div>
                        </div>

                        {/* Property Details */}
                        <div className="p-4 space-y-3">
                          <Link href={`/marketplace/property/${p.slug}`}>
                            <h3 className="font-bold text-sm text-[#334155] hover:text-[#4F46E5] transition line-clamp-1">
                              {p.title}
                            </h3>
                          </Link>
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <span>📍</span> {p.location?.areaLocality}, {p.location?.city}
                          </p>

                          {/* Configurations */}
                          <div className="flex items-center gap-3 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                            {p.bedrooms > 0 && <span>🛏️ {p.bedrooms} BHK</span>}
                            {p.bathrooms > 0 && <span>🚿 {p.bathrooms} Baths</span>}
                            <span>📐 {p.builtUpArea} sq.ft</span>
                          </div>
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div className="p-4 pt-0">
                        <Link href={`/marketplace/property/${p.slug}`} className="block">
                          <Button variant="outline" size="sm" className="w-full">
                            View Full Details &rarr;
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
