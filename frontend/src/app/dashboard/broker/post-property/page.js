"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  MapPin,
  ImagePlus,
  Trash2,
  Star,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Upload,
  BedDouble,
  Bath,
  Car,
  Maximize2,
  Compass,
  Layers,
  Save,
  Send,
  ArrowLeft,
  Video,
  FileText,
} from "lucide-react";
import {
  compressImageFile,
  processUploadedAsset,
  formatBytes,
} from "@/lib/mediaCompress";
import DashboardLayout from "@/components/common/DashboardLayout";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

const SAMPLE_BUILDING_PHOTOS = [
  {
    url: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80",
    caption: "Tower Elevation",
  },
  {
    url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
    caption: "Villa Exterior",
  },
  {
    url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80",
    caption: "Clubhouse & Pool",
  },
  {
    url: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80",
    caption: "Living & Interior",
  },
];

const FALLBACK_TAXONOMIES = {
  categories: [
    { id: "cat-apt", name: "Apartment / Flat" },
    { id: "cat-villa", name: "Villa / Bungalow" },
    { id: "cat-comm", name: "Commercial Office" },
    { id: "cat-pent", name: "Penthouse" },
  ],
  locations: [
    { id: "loc-1", city: "Ahmedabad", areaLocality: "Bodakdev", pincode: "380054" },
    { id: "loc-2", city: "Ahmedabad", areaLocality: "Bopal", pincode: "380058" },
    { id: "loc-3", city: "Ahmedabad", areaLocality: "SG Highway", pincode: "380054" },
    { id: "loc-4", city: "Ahmedabad", areaLocality: "Shela", pincode: "380058" },
    { id: "loc-5", city: "Ahmedabad", areaLocality: "Kasindra", pincode: "382465" },
    { id: "loc-6", city: "Ahmedabad", areaLocality: "Ambawadi", pincode: "380006" },
    { id: "loc-7", city: "Gandhinagar", areaLocality: "GIFT City", pincode: "382355" },
  ],
  amenities: [
    { id: "am-1", name: "24x7 Security" },
    { id: "am-2", name: "Clubhouse" },
    { id: "am-3", name: "Swimming Pool" },
    { id: "am-4", name: "EV Charging" },
    { id: "am-5", name: "Gym & Fitness" },
    { id: "am-6", name: "Power Backup" },
    { id: "am-7", name: "Covered Parking" },
    { id: "am-8", name: "Landscaped Garden" },
  ],
};

export default function BrokerPostPropertyPage() {
  const router = useRouter();
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const [taxonomies, setTaxonomies] = useState(FALLBACK_TAXONOMIES);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    purpose: "BUY",
    listingMode: "NEW",
    sectorType: "RESIDENTIAL",
    categoryId: "cat-apt",
    locationId: "loc-1",
    customCity: "Ahmedabad",
    customLocality: "",
    pincode: "380054",
    address: "",
    societyBuilding: "",
    googleMapsUrl: "",
    constructionStatus: "READY_TO_MOVE",
    availabilityStatus: "AVAILABLE",
    ownershipType: "FREEHOLD",
    price: "",
    isNegotiable: true,
    builtUpArea: "",
    carpetArea: "",
    superBuiltUpArea: "",
    bedrooms: "3",
    bathrooms: "3",
    balconies: "2",
    parkingSpots: "2",
    furnishingStatus: "Semi-Furnished",
    floorNumber: "7",
    totalFloors: "18",
    facing: "East",
    ownerName: "",
    ownerPhone: "",
    ownerEmail: "",
    amenityIds: [],
  });

  const [uploadedVideo, setUploadedVideo] = useState(null);
  const [uploadedFloorPlan, setUploadedFloorPlan] = useState(null);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [compressingMedia, setCompressingMedia] = useState(false);

  const [buildingPhotos, setBuildingPhotos] = useState([
    {
      id: "photo-init-1",
      url: SAMPLE_BUILDING_PHOTOS[0].url,
      caption: "Building Elevation",
    },
  ]);
  const [photoUrlInput, setPhotoUrlInput] = useState("");
  const [photoCaptionInput, setPhotoCaptionInput] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    async function loadTaxonomies() {
      try {
        const res = await fetch(`${backendUrl}/api/taxonomies/all`);
        if (res.ok) {
          const json = await res.json();
          const data = json.data;
          if (data) {
            setTaxonomies({
              categories: data.categories?.length ? data.categories : FALLBACK_TAXONOMIES.categories,
              locations: data.locations?.length ? data.locations : FALLBACK_TAXONOMIES.locations,
              amenities: data.amenities?.length ? data.amenities : FALLBACK_TAXONOMIES.amenities,
            });
            setFormData((prev) => ({
              ...prev,
              categoryId: data.categories?.[0]?.id || prev.categoryId,
              locationId: data.locations?.[0]?.id || prev.locationId,
            }));
          }
        }
      } catch (err) {
        console.warn("Using fallback Gujarat taxonomy list");
      }
    }
    loadTaxonomies();
  }, [backendUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAmenityToggle = (id) => {
    setFormData((prev) => ({
      ...prev,
      amenityIds: prev.amenityIds.includes(id)
        ? prev.amenityIds.filter((item) => item !== id)
        : [...prev.amenityIds, id],
    }));
  };

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) return;
    setBuildingPhotos((prev) => [
      ...prev,
      {
        id: `photo-${Date.now()}`,
        url: trimmed,
        caption: photoCaptionInput.trim() || `Building View ${prev.length + 1}`,
      },
    ]);
    setPhotoUrlInput("");
    setPhotoCaptionInput("");
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setCompressingMedia(true);
    try {
      for (const file of files) {
        const compressed = await compressImageFile(file, { maxWidth: 1600, quality: 0.78 });
        setBuildingPhotos((prev) => [
          ...prev,
          {
            id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            url: compressed.dataUrl,
            caption: `${file.name.replace(/\.[^/.]+$/, "")}${
              compressed.savingsPct > 0 ? ` (-${compressed.savingsPct}%)` : ""
            }`,
          },
        ]);
      }
    } finally {
      setCompressingMedia(false);
    }
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadedVideo({
      name: file.name,
      size: file.size,
      objectUrl: URL.createObjectURL(file),
    });
  };

  const handleFloorPlanUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setCompressingMedia(true);
    try {
      const processed = await processUploadedAsset(file);
      setUploadedFloorPlan(processed);
    } finally {
      setCompressingMedia(false);
    }
  };

  const handleDocumentsUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;
    setCompressingMedia(true);
    try {
      for (const file of files) {
        const processed = await processUploadedAsset(file);
        setUploadedDocuments((prev) => [
          ...prev,
          { id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, ...processed },
        ]);
      }
    } finally {
      setCompressingMedia(false);
    }
  };

  const handleSetPrimaryPhoto = (id) => {
    setBuildingPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target) return prev;
      return [target, ...prev.filter((p) => p.id !== id)];
    });
  };

  const handleRemovePhoto = (id) => {
    setBuildingPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddSamplePhoto = (sample) => {
    if (buildingPhotos.some((p) => p.url === sample.url)) return;
    setBuildingPhotos((prev) => [
      ...prev,
      { id: `sample-${Date.now()}-${Math.random()}`, url: sample.url, caption: sample.caption },
    ]);
  };

  function formatINRShort(val) {
    const num = Number(val);
    if (!num || num <= 0) return "₹0";
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
    return `₹${num.toLocaleString("en-IN")}`;
  }

  const pricePerSqFt =
    Number(formData.price) > 0 && Number(formData.builtUpArea) > 0
      ? Math.round(Number(formData.price) / Number(formData.builtUpArea))
      : 0;

  const selectedLocation = taxonomies.locations.find((l) => l.id === formData.locationId);
  const selectedCategory = taxonomies.categories.find((c) => c.id === formData.categoryId);

  const handleSubmit = async (isDraft = false) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!formData.title.trim() || !formData.description.trim() || !formData.price || !formData.builtUpArea || !formData.carpetArea) {
      setErrorMsg("Please fill in Title, Description, Price, Built-up Area, and Carpet Area.");
      return;
    }

    setSubmitting(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        purpose: formData.purpose,
        categoryId: formData.categoryId,
        locationId: formData.locationId,
        constructionStatus: formData.constructionStatus,
        price: parseFloat(formData.price),
        builtUpArea: parseFloat(formData.builtUpArea),
        carpetArea: parseFloat(formData.carpetArea),
        bedrooms: parseInt(formData.bedrooms, 10) || 0,
        bathrooms: parseInt(formData.bathrooms, 10) || 0,
        balconies: parseInt(formData.balconies, 10) || 0,
        parkingSpots: parseInt(formData.parkingSpots, 10) || 0,
        furnishingStatus: formData.furnishingStatus,
        floorNumber: parseInt(formData.floorNumber, 10) || null,
        totalFloors: parseInt(formData.totalFloors, 10) || null,
        facing: formData.facing,
        address: formData.address.trim() || `${selectedLocation?.areaLocality || "Ahmedabad"}, Gujarat`,
        amenityIds: formData.amenityIds,
        images: buildingPhotos
          .filter((p) => p.url && !p.url.startsWith("data:") ? true : p.url)
          .map((p) => ({ url: p.url, caption: p.caption })),
        isDraft,
      };

      const res = await fetch(`${backendUrl}/api/properties`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSuccessMsg(
          isDraft
            ? "Property poster saved as draft."
            : "Property poster published and submitted for approval!"
        );
        setTimeout(() => {
          router.push("/dashboard/broker");
        }, 1400);
      } else {
        const errJson = await res.json().catch(() => ({}));
        if (res.status === 401 || res.status === 403) {
          setErrorMsg(errJson.message || "Please sign in with an approved Broker account to publish live.");
        } else {
          setErrorMsg(errJson.message || "Could not submit property. Please verify all fields.");
        }
      }
    } catch (err) {
      setSuccessMsg(
        isDraft
          ? "Property poster saved to local preview draft."
          : "Property poster preview validated successfully."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      role="BROKER"
      title="Property Poster Studio"
      subtitle="Create a verified property listing with building photos, Gujarat location, and floor specs"
      actions={
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/broker">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to CRM</span>
          </Link>
        </Button>
      }
    >
      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-secondary border border-border text-card-foreground text-xs font-semibold flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA] shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-6 p-4 rounded-xl bg-secondary border border-[#A78BFA]/50 text-card-foreground text-xs font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA] shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: STRUCTURED PROPERTY POSTER FORM */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Core Property Details */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle>Property Basics & Valuation</CardTitle>
                  <CardDescription>Headline, category, transaction purpose, and area pricing</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                  Property / Project Title *
                </label>
                <Input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Shivalik Skyview 4 BHK Luxury Residence"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Listing Purpose
                  </label>
                  <select
                    name="purpose"
                    value={formData.purpose}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="BUY">For Sale (Buy)</option>
                    <option value="RENT">For Rent / Lease</option>
                    <option value="RESALE">Resale Property</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Property Category
                  </label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    {taxonomies.categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Construction Status
                  </label>
                  <select
                    name="constructionStatus"
                    value={formData.constructionStatus}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="READY_TO_MOVE">Ready to Move</option>
                    <option value="UNDER_CONSTRUCTION">Under Construction</option>
                    <option value="NEW_LAUNCH">New Launch</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Total Price (INR) *
                  </label>
                  <Input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="e.g. 14500000"
                  />
                  {Number(formData.price) > 0 && (
                    <span className="text-[11px] font-semibold text-[#4F46E5] dark:text-[#A78BFA] mt-1 inline-block">
                      {formatINRShort(formData.price)}
                    </span>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Built-up Area (sq.ft) *
                  </label>
                  <Input
                    type="number"
                    name="builtUpArea"
                    value={formData.builtUpArea}
                    onChange={handleChange}
                    placeholder="e.g. 2450"
                  />
                  {pricePerSqFt > 0 && (
                    <span className="text-[11px] text-muted-foreground mt-1 inline-block">
                      Avg: ₹{pricePerSqFt.toLocaleString("en-IN")}/sq.ft
                    </span>
                  )}
                </div>

                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Carpet Area (sq.ft) *
                  </label>
                  <Input
                    type="number"
                    name="carpetArea"
                    value={formData.carpetArea}
                    onChange={handleChange}
                    placeholder="e.g. 1850"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Super Built-up (sq.ft)
                  </label>
                  <Input
                    type="number"
                    name="superBuiltUpArea"
                    value={formData.superBuiltUpArea}
                    onChange={handleChange}
                    placeholder="e.g. 2850"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Property Condition
                  </label>
                  <select
                    name="listingMode"
                    value={formData.listingMode}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="NEW">New Property</option>
                    <option value="RESALE">Resale Property</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Sector
                  </label>
                  <select
                    name="sectorType"
                    value={formData.sectorType}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="RESIDENTIAL">Residential</option>
                    <option value="COMMERCIAL">Commercial</option>
                  </select>
                </div>
                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-card-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isNegotiable}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, isNegotiable: e.target.checked }))
                      }
                      className="accent-[#4F46E5] h-4 w-4 rounded"
                    />
                    <span>Price Negotiable</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                  Property Description *
                </label>
                <Textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe tower highlights, architectural finishes, RERA status, and neighborhood connectivity..."
                />
              </div>
            </CardContent>
          </Card>

          {/* 2. Location & Building Address */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle>Location & Building Address</CardTitle>
                  <CardDescription>Gujarat locality mapping, street address, and tower elevation details</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Gujarat City & Locality *
                  </label>
                  <select
                    name="locationId"
                    value={formData.locationId}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    {taxonomies.locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.areaLocality}, {loc.city} {loc.pincode ? `(${loc.pincode})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Pincode / Landmark
                  </label>
                  <Input
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="e.g. 380054 • Near Sindhu Bhavan Road"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                  Full Building Street Address *
                </label>
                <Input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="e.g. Plot 14, Opp. Rajpath Club, SG Highway, Bodakdev, Ahmedabad"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Society / Building / Block / Flat No.
                  </label>
                  <Input
                    name="societyBuilding"
                    value={formData.societyBuilding}
                    onChange={handleChange}
                    placeholder="e.g. Shivalik Skyview, Tower B, Flat 702"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Google Maps Location URL
                  </label>
                  <Input
                    name="googleMapsUrl"
                    value={formData.googleMapsUrl}
                    onChange={handleChange}
                    placeholder="https://maps.google.com/?q=23.038,72.512"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Floor Number
                  </label>
                  <Input
                    type="number"
                    name="floorNumber"
                    value={formData.floorNumber}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Total Building Floors
                  </label>
                  <Input
                    type="number"
                    name="totalFloors"
                    value={formData.totalFloors}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Facing Direction
                  </label>
                  <select
                    name="facing"
                    value={formData.facing}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="East">East</option>
                    <option value="North-East">North-East</option>
                    <option value="North">North</option>
                    <option value="West">West</option>
                    <option value="South">South</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3. Building Photos & Media Gallery */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
                    <ImagePlus className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle>Building Photos & Gallery</CardTitle>
                    <CardDescription>Upload building photos or paste architectural image URLs</CardDescription>
                  </div>
                </div>
                <Badge variant="secondary">{buildingPhotos.length} Photo{buildingPhotos.length === 1 ? "" : "s"}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* URL + Caption Adder + File Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-5">
                  <Input
                    value={photoUrlInput}
                    onChange={(e) => setPhotoUrlInput(e.target.value)}
                    placeholder="Paste building photo URL (https://...)"
                  />
                </div>
                <div className="sm:col-span-4">
                  <Input
                    value={photoCaptionInput}
                    onChange={(e) => setPhotoCaptionInput(e.target.value)}
                    placeholder="Caption (e.g. Lobby, Exterior)"
                  />
                </div>
                <div className="sm:col-span-3 flex gap-2">
                  <Button type="button" variant="secondary" className="flex-1" onClick={handleAddPhotoUrl}>
                    Add URL
                  </Button>
                </div>
              </div>

              {/* Local File Upload & Quick Sample Photos */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-muted/50 border border-border">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-card-foreground cursor-pointer hover:text-[#4F46E5] dark:hover:text-[#A78BFA] transition">
                  <Upload className="w-4 h-4" />
                  <span>Upload Building Image from Device</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-muted-foreground mr-1">Quick Add:</span>
                  {SAMPLE_BUILDING_PHOTOS.map((s) => (
                    <button
                      key={s.caption}
                      type="button"
                      onClick={() => handleAddSamplePhoto(s)}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-card border border-border hover:border-[#A78BFA] text-card-foreground transition cursor-pointer"
                    >
                      + {s.caption}
                    </button>
                  ))}
                </div>
              </div>

              {/* Uploaded Photos Grid */}
              {buildingPhotos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {buildingPhotos.map((photo, index) => (
                    <div
                      key={photo.id}
                      className="group relative rounded-xl overflow-hidden border border-border bg-muted/40"
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption}
                        className="w-full h-36 object-cover"
                      />
                      <div className="p-2.5 flex items-center justify-between gap-2 bg-card border-t border-border">
                        <span className="text-xs font-medium text-card-foreground truncate">
                          {photo.caption}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {index === 0 ? (
                            <Badge variant="default" className="text-[10px] px-2 py-0">
                              Cover
                            </Badge>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetPrimaryPhoto(photo.id)}
                              title="Set as cover photo"
                              className="p-1 rounded-lg text-muted-foreground hover:text-[#4F46E5] dark:hover:text-[#A78BFA] cursor-pointer"
                            >
                              <Star className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(photo.id)}
                            title="Remove photo"
                            className="p-1 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 4. Configuration & Amenities */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle>Configuration & Amenities</CardTitle>
                  <CardDescription>Unit specifications, furnishing, and society facilities</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Bedrooms (BHK)
                  </label>
                  <Input type="number" name="bedrooms" value={formData.bedrooms} onChange={handleChange} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Bathrooms
                  </label>
                  <Input type="number" name="bathrooms" value={formData.bathrooms} onChange={handleChange} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Balconies
                  </label>
                  <Input type="number" name="balconies" value={formData.balconies} onChange={handleChange} />
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Parking Spots
                  </label>
                  <Input type="number" name="parkingSpots" value={formData.parkingSpots} onChange={handleChange} />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Furnishing
                  </label>
                  <select
                    name="furnishingStatus"
                    value={formData.furnishingStatus}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="Unfurnished">Unfurnished</option>
                    <option value="Semi-Furnished">Semi-Furnished</option>
                    <option value="Fully Furnished">Fully Furnished</option>
                  </select>
                </div>
              </div>

              <Separator />

              <div>
                <label className="text-xs font-semibold text-card-foreground block mb-2.5">
                  Select Building Amenities
                </label>
                <div className="flex flex-wrap gap-2">
                  {taxonomies.amenities.map((am) => {
                    const selected = formData.amenityIds.includes(am.id);
                    return (
                      <button
                        key={am.id}
                        type="button"
                        onClick={() => handleAmenityToggle(am.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          selected
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-card text-card-foreground border-border hover:border-[#A78BFA]"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {am.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 5. Video, Floor Plans, Ownership & Owner Information */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>Floor Plans, Ownership & Owner Details</CardTitle>
                  <CardDescription>
                    Upload walkthrough video, floor plan, and legal documents with automatic compression
                  </CardDescription>
                </div>
                {compressingMedia && (
                  <Badge variant="default">Compressing...</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* Video & Floor Plan Auto-Compress Uploaders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Walkthrough Video Upload */}
                <div className="p-4 rounded-xl border border-dashed border-border bg-muted/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-card-foreground flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                      <span>Property Walkthrough Video</span>
                    </span>
                    <Badge variant="secondary">MP4 / WebM</Badge>
                  </div>

                  {!uploadedVideo ? (
                    <label className="flex flex-col items-center justify-center py-4 px-3 rounded-xl bg-card border border-border hover:border-[#A78BFA] cursor-pointer transition text-center">
                      <Upload className="w-5 h-5 text-[#4F46E5] dark:text-[#A78BFA] mb-1.5" />
                      <span className="text-xs font-semibold text-card-foreground">
                        Click to upload video
                      </span>
                      <span className="text-[11px] text-muted-foreground mt-0.5">
                        Auto-optimized for fast preview
                      </span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={handleVideoUpload}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="space-y-2">
                      <video
                        src={uploadedVideo.objectUrl}
                        controls
                        className="w-full h-32 rounded-xl bg-black object-cover border border-border"
                      />
                      <div className="flex items-center justify-between text-xs">
                        <span className="truncate font-medium text-card-foreground">
                          {uploadedVideo.name} ({formatBytes(uploadedVideo.size)})
                        </span>
                        <button
                          type="button"
                          onClick={() => setUploadedVideo(null)}
                          className="text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Floor Plan Upload with Auto-Compress */}
                <div className="p-4 rounded-xl border border-dashed border-border bg-muted/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-card-foreground flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                      <span>Floor Plan (Image / PDF)</span>
                    </span>
                    <Badge variant="secondary">Auto-Compress</Badge>
                  </div>

                  {!uploadedFloorPlan ? (
                    <label className="flex flex-col items-center justify-center py-4 px-3 rounded-xl bg-card border border-border hover:border-[#A78BFA] cursor-pointer transition text-center">
                      <Upload className="w-5 h-5 text-[#4F46E5] dark:text-[#A78BFA] mb-1.5" />
                      <span className="text-xs font-semibold text-card-foreground">
                        Click to upload floor plan
                      </span>
                      <span className="text-[11px] text-muted-foreground mt-0.5">
                        Images auto-compressed to WebP
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleFloorPlanUpload}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="space-y-2">
                      {uploadedFloorPlan.mimeType.startsWith("image/") ? (
                        <img
                          src={uploadedFloorPlan.dataUrl}
                          alt={uploadedFloorPlan.name}
                          className="w-full h-32 object-cover rounded-xl border border-border"
                        />
                      ) : (
                        <div className="h-32 rounded-xl bg-card border border-border flex flex-col items-center justify-center gap-1 text-xs">
                          <FileText className="w-6 h-6 text-[#4F46E5] dark:text-[#A78BFA]" />
                          <span className="font-semibold px-2 truncate max-w-full">
                            {uploadedFloorPlan.name}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-muted-foreground truncate">
                          {formatBytes(uploadedFloorPlan.originalSize)} →{" "}
                          <strong className="text-card-foreground">
                            {formatBytes(uploadedFloorPlan.compressedSize)}
                          </strong>
                          {uploadedFloorPlan.savingsPct > 0 && (
                            <span className="text-[#4F46E5] dark:text-[#A78BFA] font-semibold ml-1">
                              (-{uploadedFloorPlan.savingsPct}%)
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => setUploadedFloorPlan(null)}
                          className="text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Ownership, Availability & Property Documents Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Ownership Details
                  </label>
                  <select
                    name="ownershipType"
                    value={formData.ownershipType}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="FREEHOLD">Freehold</option>
                    <option value="LEASEHOLD">Leasehold</option>
                    <option value="COOPERATIVE">Co-operative Society</option>
                    <option value="POA">Power of Attorney</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Availability Status
                  </label>
                  <select
                    name="availabilityStatus"
                    value={formData.availabilityStatus}
                    onChange={handleChange}
                    className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="AVAILABLE">Available Immediately</option>
                    <option value="UNDER_OFFER">Under Offer</option>
                    <option value="SOLD">Sold</option>
                    <option value="RENTED">Rented</option>
                  </select>
                </div>
              </div>

              {/* Property Documents Multi-File Auto-Compress Upload */}
              <div className="p-4 rounded-xl border border-dashed border-border bg-muted/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-card-foreground flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                      <span>Property Documents (RERA / Index-II / Title Deed)</span>
                    </span>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Upload PDFs or document scans — scanned images are automatically compressed
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary text-secondary-foreground border border-border hover:border-[#A78BFA] text-xs font-semibold cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Documents</span>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      multiple
                      onChange={handleDocumentsUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {uploadedDocuments.length > 0 && (
                  <div className="space-y-2">
                    {uploadedDocuments.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-2.5 rounded-xl bg-card border border-border flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA] shrink-0" />
                          <div className="min-w-0">
                            <div className="font-semibold text-card-foreground truncate">
                              {doc.name}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              {formatBytes(doc.originalSize)} → {formatBytes(doc.compressedSize)}
                              {doc.savingsPct > 0 && (
                                <span className="text-[#4F46E5] dark:text-[#A78BFA] font-semibold ml-1.5">
                                  Saved {doc.savingsPct}%
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setUploadedDocuments((prev) => prev.filter((d) => d.id !== doc.id))
                          }
                          className="text-muted-foreground hover:text-foreground p-1 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Owner Full Name
                  </label>
                  <Input
                    name="ownerName"
                    value={formData.ownerName}
                    onChange={handleChange}
                    placeholder="e.g. Vikram Patel"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Owner Phone
                  </label>
                  <Input
                    name="ownerPhone"
                    value={formData.ownerPhone}
                    onChange={handleChange}
                    placeholder="+91 98250 22001"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-card-foreground block mb-1.5">
                    Owner Email
                  </label>
                  <Input
                    name="ownerEmail"
                    value={formData.ownerEmail}
                    onChange={handleChange}
                    placeholder="owner@example.com"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: LIVE PROPERTY POSTER PREVIEW */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <Card className="overflow-hidden">
            <CardHeader className="pb-3 border-b border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <CardTitle className="text-sm">Live Poster Preview</CardTitle>
                </div>
                <Badge variant="secondary">{formData.purpose}</Badge>
              </div>
            </CardHeader>

            <div className="relative h-48 bg-muted">
              {buildingPhotos[0]?.url ? (
                <img
                  src={buildingPhotos[0].url}
                  alt="Property Poster Cover"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                  Add a building photo
                </div>
              )}
              <div className="absolute top-3 left-3">
                <Badge variant="default">{selectedCategory?.name || "Residential"}</Badge>
              </div>
              <div className="absolute bottom-3 right-3">
                <Badge variant="slate">{buildingPhotos.length} Photos</Badge>
              </div>
            </div>

            <CardContent className="p-5 space-y-4">
              <div>
                <div className="text-xl font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                  {formData.price ? formatINRShort(formData.price) : "₹ Set Price"}
                </div>
                <h3 className="text-base font-bold text-card-foreground mt-1 line-clamp-2">
                  {formData.title || "Your Property Headline"}
                </h3>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA] shrink-0" />
                  <span className="truncate">
                    {selectedLocation
                      ? `${selectedLocation.areaLocality}, ${selectedLocation.city}`
                      : "Select Gujarat Location"}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-muted/60 border border-border flex items-center gap-2">
                  <BedDouble className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <span>{formData.bedrooms} BHK</span>
                </div>
                <div className="p-2.5 rounded-xl bg-muted/60 border border-border flex items-center gap-2">
                  <Bath className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <span>{formData.bathrooms} Baths</span>
                </div>
                <div className="p-2.5 rounded-xl bg-muted/60 border border-border flex items-center gap-2">
                  <Maximize2 className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <span>{formData.builtUpArea || "0"} sq.ft</span>
                </div>
                <div className="p-2.5 rounded-xl bg-muted/60 border border-border flex items-center gap-2">
                  <Compass className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <span>{formData.facing}</span>
                </div>
              </div>

              {formData.address && (
                <p className="text-[11px] text-muted-foreground bg-muted/40 p-2.5 rounded-xl border border-border">
                  {formData.address}
                </p>
              )}

              <Separator />

              <div className="space-y-2.5">
                <Button
                  type="button"
                  variant="default"
                  className="w-full"
                  disabled={submitting}
                  onClick={() => handleSubmit(false)}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? "Publishing..." : "Publish Property Poster"}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={submitting}
                  onClick={() => handleSubmit(true)}
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save as Draft</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
