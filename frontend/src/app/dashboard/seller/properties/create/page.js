"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Button from "@/components/common/Button";
import { Input, Select, Textarea } from "@/components/common/FormElements";

export default function CreatePropertyPage() {
  const router = useRouter();

  const [taxonomies, setTaxonomies] = useState({
    categories: [],
    locations: [],
    amenities: [],
    purposes: [],
    constructionStatuses: [],
  });

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    purpose: "BUY",
    categoryId: "",
    locationId: "",
    constructionStatus: "READY_TO_MOVE",
    price: "",
    builtUpArea: "",
    carpetArea: "",
    bedrooms: "3",
    bathrooms: "3",
    balconies: "2",
    parkingSpots: "1",
    furnishingStatus: "Semi-Furnished",
    floorNumber: "4",
    totalFloors: "12",
    facing: "East",
    address: "",
    imageUrl: "",
    amenityIds: [],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    async function loadMetadata() {
      try {
        const res = await fetch(`${backendUrl}/api/taxonomies/all`);
        if (res.ok) {
          const json = await res.json();
          setTaxonomies(json.data);
          if (json.data.categories?.length > 0) {
            setFormData((prev) => ({
              ...prev,
              categoryId: json.data.categories[0].id,
              locationId: json.data.locations?.[0]?.id || "",
            }));
          }
        }
      } catch (e) {
        console.warn("Using defaults for taxonomy metadata");
      }
    }
    loadMetadata();
  }, [backendUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAmenityToggle = (amenityId) => {
    setFormData((prev) => {
      const exists = prev.amenityIds.includes(amenityId);
      return {
        ...prev,
        amenityIds: exists
          ? prev.amenityIds.filter((id) => id !== amenityId)
          : [...prev.amenityIds, amenityId],
      };
    });
  };

  const handleSubmit = async (isDraft = false) => {
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        builtUpArea: parseFloat(formData.builtUpArea),
        carpetArea: parseFloat(formData.carpetArea),
        bedrooms: parseInt(formData.bedrooms, 10),
        bathrooms: parseInt(formData.bathrooms, 10),
        balconies: parseInt(formData.balconies, 10),
        parkingSpots: parseInt(formData.parkingSpots, 10),
        floorNumber: parseInt(formData.floorNumber, 10),
        totalFloors: parseInt(formData.totalFloors, 10),
        images: formData.imageUrl ? [{ url: formData.imageUrl }] : [],
        isDraft,
      };

      const res = await fetch(`${backendUrl}/api/properties`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(
          data.message ||
            "Property submitted successfully! It is now pending Super Admin review."
        );
      } else {
        setError(data.message || "Failed to create listing.");
      }
    } catch (err) {
      setError("Failed to connect to backend server. Make sure port 5000 is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout
      role="SELLER"
      title="Create New Property Listing"
      subtitle="Fill in property details, configurations, amenities & submit for platform verification"
      actions={
        <Link href="/dashboard/super-admin/properties">
          <Button variant="outline" size="sm">
            &larr; Back to Listings
          </Button>
        </Link>
      }
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {success && (
          <div className="p-4 rounded-xl bg-[#F5F3FF] border border-[#A78BFA]/40 text-[#334155] text-xs font-semibold">
            {success}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-[#FAF8FF] border border-[#A78BFA]/40 text-[#334155] text-xs font-semibold">
            {error}
          </div>
        )}

        <Card title="1. Basic Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Input
                label="Property Title"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Luxury 3BHK Penthouse with Private Terrace"
              />
            </div>

            <Select
              label="Listing Purpose"
              name="purpose"
              value={formData.purpose}
              onChange={handleChange}
              options={[
                { label: "Buy (For Sale)", value: "BUY" },
                { label: "Rent / Lease", value: "RENT" },
                { label: "Resale", value: "RESALE" },
              ]}
              required
            />

            <Select
              label="Property Category"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              options={
                taxonomies.categories.length > 0
                  ? taxonomies.categories.map((c) => ({ label: c.name, value: c.id }))
                  : [{ label: "Apartment / Flat", value: "apartment-default" }]
              }
              required
            />

            <Select
              label="Construction Status"
              name="constructionStatus"
              value={formData.constructionStatus}
              onChange={handleChange}
              options={[
                { label: "Ready to Move", value: "READY_TO_MOVE" },
                { label: "Under Construction", value: "UNDER_CONSTRUCTION" },
                { label: "New Launch", value: "NEW_LAUNCH" },
              ]}
              required
            />

            <Select
              label="Ahmedabad / Gujarat Locality"
              name="locationId"
              value={formData.locationId}
              onChange={handleChange}
              options={
                taxonomies.locations.length > 0
                  ? taxonomies.locations.map((l) => ({ label: `${l.areaLocality}, ${l.city}`, value: l.id }))
                  : [{ label: "Bodakdev, Ahmedabad", value: "bodakdev-default" }]
              }
              required
            />

            <div className="md:col-span-2">
              <Textarea
                label="Property Description"
                name="description"
                required
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Detail the layout, views, sunlight, construction quality, society clubhouse, and connectivity..."
              />
            </div>
          </div>
        </Card>

        <Card title="2. Pricing & Dimension Specifications">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Total Price (INR)"
              name="price"
              type="number"
              required
              value={formData.price}
              onChange={handleChange}
              placeholder="e.g. 12500000"
              helper="Price in Indian Rupees"
            />

            <Input
              label="Built-Up Area (Sq Ft)"
              name="builtUpArea"
              type="number"
              required
              value={formData.builtUpArea}
              onChange={handleChange}
              placeholder="e.g. 2100"
            />

            <Input
              label="Carpet Area (Sq Ft)"
              name="carpetArea"
              type="number"
              required
              value={formData.carpetArea}
              onChange={handleChange}
              placeholder="e.g. 1650"
            />

            <Select
              label="Furnishing Status"
              name="furnishingStatus"
              value={formData.furnishingStatus}
              onChange={handleChange}
              options={[
                { label: "Unfurnished", value: "Unfurnished" },
                { label: "Semi-Furnished", value: "Semi-Furnished" },
                { label: "Fully Furnished", value: "Fully Furnished" },
              ]}
            />

            <Input
              label="Floor Number"
              name="floorNumber"
              type="number"
              value={formData.floorNumber}
              onChange={handleChange}
              placeholder="e.g. 5"
            />

            <Input
              label="Total Floors in Building"
              name="totalFloors"
              type="number"
              value={formData.totalFloors}
              onChange={handleChange}
              placeholder="e.g. 14"
            />
          </div>
        </Card>

        <Card title="3. Configuration & Layout">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input
              label="Bedrooms"
              name="bedrooms"
              type="number"
              value={formData.bedrooms}
              onChange={handleChange}
            />
            <Input
              label="Bathrooms"
              name="bathrooms"
              type="number"
              value={formData.bathrooms}
              onChange={handleChange}
            />
            <Input
              label="Balconies"
              name="balconies"
              type="number"
              value={formData.balconies}
              onChange={handleChange}
            />
            <Input
              label="Parking Spots"
              name="parkingSpots"
              type="number"
              value={formData.parkingSpots}
              onChange={handleChange}
            />
          </div>
        </Card>

        <Card title="4. Property Amenities">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {taxonomies.amenities.map((am) => {
              const checked = formData.amenityIds.includes(am.id);
              return (
                <button
                  type="button"
                  key={am.id}
                  onClick={() => handleAmenityToggle(am.id)}
                  className={`p-3 rounded-xl border text-left transition duration-150 cursor-pointer ${
                    checked
                      ? "border-[#4F46E5] bg-[#F5F3FF] ring-1 ring-[#4F46E5]"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <span className={`block font-semibold text-xs ${checked ? "text-[#4F46E5]" : "text-[#334155]"}`}>
                    {am.name}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card title="5. Media & Visuals">
          <Input
            label="Primary Property Image URL"
            name="imageUrl"
            value={formData.imageUrl}
            onChange={handleChange}
            placeholder="https://images.unsplash.com/photo-1600585154340-be6161a56a0c"
            helper="Paste an image URL for the listing thumbnail"
          />
        </Card>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <Button
            variant="outline"
            size="md"
            onClick={() => handleSubmit(true)}
            disabled={loading}
          >
            Save as Draft
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => handleSubmit(false)}
            loading={loading}
          >
            Submit Listing for Verification
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
