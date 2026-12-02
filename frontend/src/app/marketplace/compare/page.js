"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import BuyerTopHeader from "@/components/common/BuyerTopHeader";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Gujarat Property Catalog for Comparison
const ALL_CATALOG_PROPERTIES = [
  {
    id: "prop-1",
    slug: "suvas-ananta-kasindra-ahmedabad",
    title: "Suvas Ananta",
    builder: "Suvas Brickton Projects LLP",
    location: "Kasindra, Ahmedabad",
    address: "Opp. Shree Satya Sai Hospital, Kasindra Road",
    priceDisplay: "₹1.44 Cr - 2.07 Cr",
    rawPrice: 14400000,
    config: "4 BHK Villa",
    bhk: 4,
    carpetArea: "3,250 sq.ft",
    builtUpArea: "4,100 sq.ft",
    bathrooms: 4,
    balconies: 3,
    parking: "2 Covered",
    furnishing: "Semi-Furnished",
    facing: "East-North",
    floorInfo: "G + 2 Floors",
    status: "Under Construction",
    possession: "March 2028",
    reraId: "PR/GJ/AHMEDABAD/DAS/RAA09912/300424",
    avgPrice: "₹47.05 K/sq.yd",
    zeroBrokerage: true,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
    amenities: [
      "Clubhouse",
      "Swimming Pool",
      "24x7 Security",
      "Power Backup",
      "Gym & Fitness",
      "Landscaped Garden",
      "EV Charging Point",
      "Children Play Area",
      "Rainwater Harvesting"
    ]
  },
  {
    id: "prop-2",
    slug: "shyam-swastik-hathijan-ahmedabad",
    title: "Shyam Swastik",
    builder: "Shyam Group",
    location: "Hathijan, Ahmedabad",
    address: "Near Hathijan Ring Road Circle, Hathijan",
    priceDisplay: "₹87.01 L - 1.12 Cr",
    rawPrice: 8701000,
    config: "3, 4 BHK Apartments",
    bhk: 3,
    carpetArea: "1,550 sq.ft",
    builtUpArea: "2,150 sq.ft",
    bathrooms: 3,
    balconies: 2,
    parking: "1 Dedicated",
    furnishing: "Unfurnished",
    facing: "North-East",
    floorInfo: "14 Floors",
    status: "Under Construction",
    possession: "December 2026",
    reraId: "PR/GJ/AHMEDABAD/CITY/RAA08124/151224",
    avgPrice: "₹7.77 K/sq.ft",
    zeroBrokerage: false,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
    amenities: [
      "Clubhouse",
      "Swimming Pool",
      "24x7 Security",
      "Power Backup",
      "Gym & Fitness",
      "Landscaped Garden",
      "Children Play Area"
    ]
  },
  {
    id: "prop-3",
    slug: "parkview-h9-ambawadi-ahmedabad",
    title: "Parkview H9",
    builder: "Parkview Group",
    location: "Ambawadi, Ahmedabad",
    address: "Off Polytechnic Cross Roads, Ambawadi",
    priceDisplay: "₹2.50 Cr - 3.40 Cr",
    rawPrice: 25000000,
    config: "4 BHK Ultra-Luxury",
    bhk: 4,
    carpetArea: "2,850 sq.ft",
    builtUpArea: "3,650 sq.ft",
    bathrooms: 4,
    balconies: 3,
    parking: "2 Covered Basement",
    furnishing: "Fully Furnished",
    facing: "East",
    floorInfo: "11 Floors",
    status: "Ready to Move",
    possession: "Immediate",
    reraId: "PR/GJ/AHMEDABAD/AHM/RAA07721/010123",
    avgPrice: "₹9.25 K/sq.ft",
    zeroBrokerage: true,
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
    amenities: [
      "Clubhouse",
      "Swimming Pool",
      "24x7 Security",
      "Power Backup",
      "Gym & Fitness",
      "Landscaped Garden",
      "EV Charging Point",
      "Rainwater Harvesting"
    ]
  },
  {
    id: "prop-4",
    slug: "idlewoods-villas-dahegam-gandhinagar",
    title: "Idlewoods Luxury Villas",
    builder: "Gopi Buildspace Private Limited",
    location: "Dahegam, Gandhinagar",
    address: "Dahegam-Gandhinagar Highway, Near Narmada Canal",
    priceDisplay: "₹2.90 Cr - 4.30 Cr",
    rawPrice: 29000000,
    config: "5 BHK Luxury Estate",
    bhk: 5,
    carpetArea: "4,600 sq.ft",
    builtUpArea: "5,800 sq.ft",
    bathrooms: 5,
    balconies: 4,
    parking: "3 Covered",
    furnishing: "Bare Shell",
    facing: "North",
    floorInfo: "G + 1 Independent",
    status: "New Launch",
    possession: "December 2028",
    reraId: "PR/GJ/GANDHINAGAR/DHG/RAA10190/100825",
    avgPrice: "₹11.50 K/sq.ft",
    zeroBrokerage: true,
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
    amenities: [
      "Clubhouse",
      "Swimming Pool",
      "24x7 Security",
      "Power Backup",
      "Gym & Fitness",
      "Landscaped Garden",
      "EV Charging Point",
      "Children Play Area",
      "Rainwater Harvesting"
    ]
  }
];

const ALL_AMENITIES = [
  "Clubhouse",
  "Swimming Pool",
  "24x7 Security",
  "Power Backup",
  "Gym & Fitness",
  "Landscaped Garden",
  "EV Charging Point",
  "Children Play Area",
  "Rainwater Harvesting"
];

export default function CompareAndCalculatorsPage() {
  const [activeTab, setActiveTab] = useState("compare"); // "compare" | "stamp-duty" | "emi"

  // Comparison State
  const [selectedSlugs, setSelectedSlugs] = useState([
    "suvas-ananta-kasindra-ahmedabad",
    "shyam-swastik-hathijan-ahmedabad"
  ]);

  // Stamp Duty Calculator State
  const [stampPropertyValue, setStampPropertyValue] = useState(10000000); // ₹1 Crore
  const [stampBuyerGender, setStampBuyerGender] = useState("FEMALE");
  const [stampDutyResult, setStampDutyResult] = useState(null);

  // EMI Calculator State
  const [loanAmount, setLoanAmount] = useState(5000000); // ₹50 Lakhs
  const [annualRate, setAnnualRate] = useState(8.5); // 8.5%
  const [tenureYears, setTenureYears] = useState(20); // 20 years
  const [emiResult, setEmiResult] = useState(null);

  // Calculate Stamp Duty (Gujarat Stamp Act 1958)
  useEffect(() => {
    const val = Number(stampPropertyValue) || 0;
    if (val <= 0) return;

    let stampRate = 0.049;
    let regRate = 0.01;
    const surchargeRate = 0.005;

    if (stampBuyerGender === "FEMALE") {
      stampRate = 0.039;
      regRate = 0.0;
    } else if (stampBuyerGender === "JOINT") {
      stampRate = 0.044;
      regRate = 0.005;
    }

    const stampDuty = Math.round(val * stampRate);
    const regFee = Math.round(val * regRate);
    const surcharge = Math.round(val * surchargeRate);
    const total = stampDuty + regFee + surcharge;

    // Standard male total
    const maleTotal = Math.round(val * 0.049 + val * 0.01 + val * 0.005);
    const savings = Math.max(0, maleTotal - total);

    setStampDutyResult({
      propertyValue: val,
      gender: stampBuyerGender,
      stampDuty,
      registrationFee: regFee,
      surcharge,
      totalDuty: total,
      effectiveRatePct: ((total / val) * 100).toFixed(2),
      femaleConcessionSavings: savings
    });
  }, [stampPropertyValue, stampBuyerGender]);

  // Calculate EMI & Amortization
  useEffect(() => {
    const P = Number(loanAmount) || 0;
    const r = (Number(annualRate) || 0) / (12 * 100);
    const n = (Number(tenureYears) || 0) * 12;

    if (P <= 0 || r <= 0 || n <= 0) return;

    const monthlyEMI = Math.round((P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    const totalPayment = monthlyEMI * n;
    const totalInterest = totalPayment - P;

    // Build yearly schedule
    let balance = P;
    const schedule = [];
    for (let yr = 1; yr <= tenureYears; yr++) {
      let yrPrincipal = 0;
      let yrInterest = 0;
      for (let m = 0; m < 12; m++) {
        const intPmt = balance * r;
        const prinPmt = monthlyEMI - intPmt;
        yrInterest += intPmt;
        yrPrincipal += prinPmt;
        balance -= prinPmt;
      }
      schedule.push({
        year: yr,
        openingBalance: Math.round(balance + yrPrincipal),
        principalPaid: Math.round(yrPrincipal),
        interestPaid: Math.round(yrInterest),
        totalAnnualPaid: Math.round(yrPrincipal + yrInterest),
        endingBalance: yr === tenureYears ? 0 : Math.max(0, Math.round(balance))
      });
    }

    setEmiResult({
      monthlyEMI,
      totalPayment,
      totalInterest,
      principal: P,
      schedule
    });
  }, [loanAmount, annualRate, tenureYears]);

  const activeProperties = ALL_CATALOG_PROPERTIES.filter((p) =>
    selectedSlugs.includes(p.slug)
  );

  const toggleProperty = (slug) => {
    if (selectedSlugs.includes(slug)) {
      if (selectedSlugs.length > 1) {
        setSelectedSlugs(selectedSlugs.filter((s) => s !== slug));
      }
    } else {
      if (selectedSlugs.length < 4) {
        setSelectedSlugs([...selectedSlugs, slug]);
      }
    }
  };

  const formatINR = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors">
      {/* 1. UNIFIED TOP HEADER WITH DARK/LIGHT MODE */}
      <BuyerTopHeader />

      {/* 2. SUB-NAVIGATION BANNER */}
      <div className="bg-[#4F46E5] text-white py-7 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-white/80 font-medium mb-1">
              <Link href="/dashboard/buyer" className="hover:underline">Home</Link>
              <span>/</span>
              <span>Advanced Services</span>
              <span>/</span>
              <span className="text-white font-semibold">
                {activeTab === "compare" && "Property Comparison Matrix"}
                {activeTab === "stamp-duty" && "Gujarat Stamp Duty (Act 1958)"}
                {activeTab === "emi" && "Home Loan EMI & Amortization"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {activeTab === "compare" && "Side-by-Side Property Comparison Matrix"}
              {activeTab === "stamp-duty" && "Gujarat Stamp Duty & Registration Estimator"}
              {activeTab === "emi" && "Smart Home Loan EMI & Yearly Amortization"}
            </h1>
            <p className="text-sm text-purple-100 mt-1 max-w-2xl">
              {activeTab === "compare" &&
                "Evaluate up to 4 Gujarat verified listings across configurations, prices, RERA permits, and 9 core amenities."}
              {activeTab === "stamp-duty" &&
                "Official statutory calculations per Gujarat Stamp Act 1958 including 1% female concession and zero registration charges for women."}
              {activeTab === "emi" &&
                "Precise mathematical schedule modeling interest vs principal pay-down across 20-30 year tenures."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-white border border-white/20 text-xs px-3 py-1 rounded-full font-semibold">
              Gujarat Real Estate Engine v22.0
            </span>
          </div>
        </div>
      </div>

      {/* 3. MAIN CONTENT CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList>
            <TabsTrigger value="compare">Side-by-Side Compare</TabsTrigger>
            <TabsTrigger value="stamp-duty">Gujarat Stamp Duty Calculator</TabsTrigger>
            <TabsTrigger value="emi">Home Loan EMI Calculator</TabsTrigger>
          </TabsList>
        </Tabs>
        {/* ============================================================ */}
        {/* TAB 1: SIDE-BY-SIDE PROPERTY COMPARISON MATRIX */}
        {/* ============================================================ */}
        {activeTab === "compare" && (
          <div className="space-y-6">
            {/* Quick Picker Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Select Properties to Compare ({selectedSlugs.length}/4 selected)
                </h3>
                <p className="text-xs text-slate-500">
                  Click to add or remove properties from the comparison view
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {ALL_CATALOG_PROPERTIES.map((p) => {
                  const isSelected = selectedSlugs.includes(p.slug);
                  return (
                    <button
                      key={p.slug}
                      onClick={() => toggleProperty(p.slug)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        isSelected
                          ? "bg-[#4F46E5] text-white border-[#4F46E5]"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {isSelected ? "✓ " : "+ "} {p.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Comparison Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  {/* Property Photos & Titles */}
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-200">
                      <th className="p-4 w-48 text-xs font-extrabold uppercase text-slate-500 tracking-wider">
                        Feature / Property
                      </th>
                      {activeProperties.map((p) => (
                        <th key={p.slug} className="p-4 w-64 align-top">
                          <div className="relative group">
                            <img
                              src={p.image}
                              alt={p.title}
                              className="w-full h-36 object-cover rounded-xl mb-3 shadow-sm border border-slate-200"
                            />
                            {p.zeroBrokerage && (
                              <span className="absolute top-2 left-2 bg-[#4F46E5] text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow">
                                Zero Brokerage
                              </span>
                            )}
                            <button
                              onClick={() => toggleProperty(p.slug)}
                              title="Remove property"
                              className="absolute top-2 right-2 bg-white/90 hover:bg-white text-slate-600 rounded-full w-6 h-6 flex items-center justify-center text-xs shadow"
                            >
                              ✕
                            </button>
                          </div>
                          <h4 className="font-bold text-slate-900 text-base">{p.title}</h4>
                          <p className="text-xs text-slate-500">{p.builder}</p>
                          <p className="text-xs text-[#4F46E5] font-medium mt-0.5">{p.location}</p>
                          <div className="mt-3 flex gap-2">
                            <Link
                              href={`/marketplace/property/${p.slug}`}
                              className="flex-1 text-center bg-[#4F46E5] text-white text-xs font-semibold py-1.5 rounded-lg hover:bg-[#4338CA] transition"
                            >
                              View Details
                            </Link>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-xs">
                    {/* SECTION: PRICING & ECONOMICS */}
                    <tr className="bg-purple-50/50">
                      <td colSpan={activeProperties.length + 1} className="p-2.5 font-bold text-[#4F46E5] uppercase text-[11px] tracking-wider">
                        Pricing & Valuation
                      </td>
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Total Price</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 font-extrabold text-slate-900 text-sm">
                          {p.priceDisplay}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Avg. Rate / Unit Area</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 text-slate-700">
                          {p.avgPrice}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Est. 20-Yr Monthly EMI</td>
                      {activeProperties.map((p) => {
                        const emi = Math.round((p.rawPrice * 0.8 * 0.007083 * Math.pow(1.007083, 240)) / (Math.pow(1.007083, 240) - 1));
                        return (
                          <td key={p.slug} className="p-4 font-semibold text-[#4F46E5]">
                            {formatINR(emi)} / mo*
                          </td>
                        );
                      })}
                    </tr>

                    {/* SECTION: CONFIGURATION & SPACE */}
                    <tr className="bg-purple-50/50">
                      <td colSpan={activeProperties.length + 1} className="p-2.5 font-bold text-[#4F46E5] uppercase text-[11px] tracking-wider">
                        Configuration & Dimensions
                      </td>
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Typology</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 font-medium text-slate-800">
                          {p.config}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Carpet Area</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 font-medium text-slate-800">
                          {p.carpetArea}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Super Built-up Area</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 text-slate-700">
                          {p.builtUpArea}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Bedrooms & Bathrooms</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 text-slate-700">
                          {p.bhk} Beds • {p.bathrooms} Baths • {p.balconies} Balconies
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Floor & Structure</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 text-slate-700">
                          {p.floorInfo}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Facing Direction</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 text-slate-700">
                          {p.facing}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Parking Space</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 text-slate-700">
                          {p.parking}
                        </td>
                      ))}
                    </tr>

                    {/* SECTION: LEGAL & COMPLIANCE */}
                    <tr className="bg-purple-50/50">
                      <td colSpan={activeProperties.length + 1} className="p-2.5 font-bold text-[#4F46E5] uppercase text-[11px] tracking-wider">
                        RERA & Construction Status
                      </td>
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Construction Status</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4">
                          <span className="bg-purple-100 text-[#4F46E5] px-2 py-0.5 rounded text-[11px] font-bold">
                            {p.status}
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Possession Timeline</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 font-medium text-slate-800">
                          {p.possession}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-slate-600">Gujarat RERA Number</td>
                      {activeProperties.map((p) => (
                        <td key={p.slug} className="p-4 font-mono text-[11px] text-slate-600">
                          {p.reraId}
                        </td>
                      ))}
                    </tr>

                    {/* SECTION: AMENITIES CHECKLIST */}
                    <tr className="bg-purple-50/50">
                      <td colSpan={activeProperties.length + 1} className="p-2.5 font-bold text-[#4F46E5] uppercase text-[11px] tracking-wider">
                        Amenities & Facilities Checklist
                      </td>
                    </tr>
                    {ALL_AMENITIES.map((amenity) => (
                      <tr key={amenity}>
                        <td className="p-4 font-semibold text-slate-600">{amenity}</td>
                        {activeProperties.map((p) => {
                          const has = p.amenities.includes(amenity);
                          return (
                            <td key={p.slug} className="p-4">
                              {has ? (
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F46E5]">
                                  <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                  Included
                                </span>
                              ) : (
                                <span className="text-slate-400 font-medium">— Not Available</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: GUJARAT STAMP DUTY & REGISTRATION CALCULATOR */}
        {/* ============================================================ */}
        {activeTab === "stamp-duty" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Input Form */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Gujarat Property Particulars
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Applicable rates under Gujarat Stamp Act, 1958 & Revenue Department Guidelines.
                </p>
              </div>

              {/* Property Value Slider & Input */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-700">Property Valuation</label>
                  <span className="text-sm font-extrabold text-[#4F46E5]">
                    {formatINR(stampPropertyValue)}
                  </span>
                </div>
                <input
                  type="range"
                  min="1000000"
                  max="50000000"
                  step="500000"
                  value={stampPropertyValue}
                  onChange={(e) => setStampPropertyValue(Number(e.target.value))}
                  className="w-full accent-[#4F46E5] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>₹10 Lakhs</span>
                  <span>₹2.5 Cr</span>
                  <span>₹5.0 Cr</span>
                </div>
              </div>

              {/* Quick Select Buttons */}
              <div className="flex gap-2">
                {[5000000, 8700000, 14400000, 25000000].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setStampPropertyValue(amt)}
                    className="flex-1 py-1.5 px-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[11px] font-semibold text-slate-700"
                  >
                    {amt >= 10000000 ? `₹${amt / 10000000} Cr` : `₹${amt / 100000} L`}
                  </button>
                ))}
              </div>

              {/* Ownership Gender Radio */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Primary Ownership Type</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setStampBuyerGender("FEMALE")}
                    className={`p-3 rounded-xl border text-center transition ${
                      stampBuyerGender === "FEMALE"
                        ? "bg-purple-50 border-[#4F46E5] text-[#4F46E5] font-bold ring-2 ring-[#4F46E5]/20"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-xs font-bold">Female Owner</div>
                    <div className="text-[10px] text-purple-600 font-semibold mt-0.5">1% Concession</div>
                  </button>

                  <button
                    onClick={() => setStampBuyerGender("MALE")}
                    className={`p-3 rounded-xl border text-center transition ${
                      stampBuyerGender === "MALE"
                        ? "bg-purple-50 border-[#4F46E5] text-[#4F46E5] font-bold ring-2 ring-[#4F46E5]/20"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-xs font-bold">Male Owner</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Standard Rate</div>
                  </button>

                  <button
                    onClick={() => setStampBuyerGender("JOINT")}
                    className={`p-3 rounded-xl border text-center transition ${
                      stampBuyerGender === "JOINT"
                        ? "bg-purple-50 border-[#4F46E5] text-[#4F46E5] font-bold ring-2 ring-[#4F46E5]/20"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="text-xs font-bold">Joint (M + F)</div>
                    <div className="text-[10px] text-purple-600 font-semibold mt-0.5">Partial Relief</div>
                  </button>
                </div>
              </div>

              {/* District / Authority */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700">Registration Jurisdiction</label>
                <select className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:border-[#4F46E5]">
                  <option>Ahmedabad Urban Development Authority (AUDA)</option>
                  <option>Gandhinagar Urban Development Authority (GUDA)</option>
                  <option>Surat Urban Development Authority (SUDA)</option>
                  <option>Vadodara Urban Development Authority (VUDA)</option>
                  <option>Rajkot Urban Development Authority (RUDA)</option>
                </select>
              </div>

              {/* Statutory Note */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <div className="font-bold text-slate-800">Gujarat Stamp Act Statutory Policy:</div>
                <p>• Female buyers receive 1.00% stamp duty rebate and 100% exemption on registration fee.</p>
                <p>• 0.50% Gujarat Municipal / Panchayat surcharge applies universally.</p>
              </div>
            </div>

            {/* Computation & Breakdown Result Card */}
            <div className="lg:col-span-7 space-y-6">
              {stampDutyResult && (
                <>
                  {/* Concession Savings Callout */}
                  {stampDutyResult.femaleConcessionSavings > 0 && (
                    <div className="bg-[#4F46E5] text-white p-5 rounded-2xl shadow-sm flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold tracking-wider bg-white/20 px-2 py-0.5 rounded">
                          Women Homeowner Benefit
                        </span>
                        <h4 className="text-lg font-black">
                          You save {formatINR(stampDutyResult.femaleConcessionSavings)}!
                        </h4>
                        <p className="text-xs text-purple-100">
                          Due to 1% stamp concession and complete registration fee exemption in Gujarat.
                        </p>
                      </div>
                      <div className="h-12 w-12 bg-white/10 rounded-full flex items-center justify-center text-2xl font-bold">
                        ₹
                      </div>
                    </div>
                  )}

                  {/* Summary Metric Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                      <div className="text-xs text-slate-500 font-medium">Basic Stamp Duty</div>
                      <div className="text-xl font-black text-slate-900 mt-1">
                        {formatINR(stampDutyResult.stampDuty)}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {stampDutyResult.gender === "FEMALE" ? "3.90% Rate" : stampDutyResult.gender === "JOINT" ? "4.40% Rate" : "4.90% Rate"}
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                      <div className="text-xs text-slate-500 font-medium">Registration Fee</div>
                      <div className="text-xl font-black text-slate-900 mt-1">
                        {formatINR(stampDutyResult.registrationFee)}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {stampDutyResult.gender === "FEMALE" ? "0.00% (Exempt)" : stampDutyResult.gender === "JOINT" ? "0.50% Rate" : "1.00% Rate"}
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                      <div className="text-xs text-slate-500 font-medium">Total Payable</div>
                      <div className="text-xl font-black text-[#4F46E5] mt-1">
                        {formatINR(stampDutyResult.totalDuty)}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {stampDutyResult.effectiveRatePct}% Effective Rate
                      </div>
                    </div>
                  </div>

                  {/* Detailed Breakdown Table */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800">
                      Itemized Government Dues Schedule
                    </div>
                    <table className="w-full text-xs text-left">
                      <tbody className="divide-y divide-slate-100">
                        <tr>
                          <td className="p-4 text-slate-600">Assessed Property Value</td>
                          <td className="p-4 font-mono font-bold text-slate-900 text-right">
                            {formatINR(stampDutyResult.propertyValue)}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-4 text-slate-600">Gujarat Stamp Duty</td>
                          <td className="p-4 font-mono font-bold text-slate-900 text-right">
                            {formatINR(stampDutyResult.stampDuty)}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-4 text-slate-600">Sub-Registrar Registration Fee</td>
                          <td className="p-4 font-mono font-bold text-slate-900 text-right">
                            {formatINR(stampDutyResult.registrationFee)}
                          </td>
                        </tr>
                        <tr>
                          <td className="p-4 text-slate-600">Local Authority Surcharge (0.5%)</td>
                          <td className="p-4 font-mono font-bold text-slate-900 text-right">
                            {formatINR(stampDutyResult.surcharge)}
                          </td>
                        </tr>
                        <tr className="bg-purple-50/50 font-bold">
                          <td className="p-4 text-slate-900">Total Statutory Registration Cost</td>
                          <td className="p-4 font-mono text-[#4F46E5] text-base text-right">
                            {formatINR(stampDutyResult.totalDuty)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 3: HOME LOAN EMI & AMORTIZATION CALCULATOR */}
        {/* ============================================================ */}
        {activeTab === "emi" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Sliders Form */}
              <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Home Loan Parameters
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Calculate monthly installment and amortization profile.
                  </p>
                </div>

                {/* Loan Amount */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700">Loan Principal</label>
                    <span className="text-sm font-extrabold text-[#4F46E5]">
                      {formatINR(loanAmount)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1000000"
                    max="50000000"
                    step="250000"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className="w-full accent-[#4F46E5] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>₹10 L</span>
                    <span>₹2.5 Cr</span>
                    <span>₹5.0 Cr</span>
                  </div>
                </div>

                {/* Interest Rate */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700">Annual Interest Rate</label>
                    <span className="text-sm font-extrabold text-[#4F46E5]">{annualRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="7.0"
                    max="14.0"
                    step="0.1"
                    value={annualRate}
                    onChange={(e) => setAnnualRate(Number(e.target.value))}
                    className="w-full accent-[#4F46E5] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>7.0% (Prime)</span>
                    <span>10.5%</span>
                    <span>14.0%</span>
                  </div>
                </div>

                {/* Tenure Years */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700">Loan Duration</label>
                    <span className="text-sm font-extrabold text-[#4F46E5]">{tenureYears} Years</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="1"
                    value={tenureYears}
                    onChange={(e) => setTenureYears(Number(e.target.value))}
                    className="w-full accent-[#4F46E5] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>5 Yrs</span>
                    <span>18 Yrs</span>
                    <span>30 Yrs</span>
                  </div>
                </div>
              </div>

              {/* Results & Visual Ratio */}
              <div className="lg:col-span-7 space-y-6">
                {emiResult && (
                  <>
                    <div className="bg-[#4F46E5] text-white p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <span className="text-xs text-purple-200 uppercase tracking-wider font-bold">
                          Monthly Installment (EMI)
                        </span>
                        <div className="text-3xl font-black mt-1">
                          {formatINR(emiResult.monthlyEMI)}
                        </div>
                        <p className="text-xs text-purple-100 mt-1">
                          Payable every month for {tenureYears} years ({tenureYears * 12} months)
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="text-xs text-purple-200 font-semibold">Total Repayable</div>
                        <div className="text-xl font-bold mt-0.5">
                          {formatINR(emiResult.totalPayment)}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <div className="text-xs text-slate-500 font-semibold">Principal Borrowed</div>
                        <div className="text-lg font-black text-slate-900 mt-1">
                          {formatINR(emiResult.principal)}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {((emiResult.principal / emiResult.totalPayment) * 100).toFixed(1)}% of total
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <div className="text-xs text-slate-500 font-semibold">Total Interest Accrued</div>
                        <div className="text-lg font-black text-slate-900 mt-1">
                          {formatINR(emiResult.totalInterest)}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {((emiResult.totalInterest / emiResult.totalPayment) * 100).toFixed(1)}% of total
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar of Principal vs Interest */}
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
                      <div className="flex justify-between text-xs font-bold text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-full bg-[#4F46E5] inline-block"></span>
                          Principal: {formatINR(emiResult.principal)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-full bg-[#A78BFA] inline-block"></span>
                          Interest: {formatINR(emiResult.totalInterest)}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
                        <div
                          className="bg-[#4F46E5] h-full"
                          style={{
                            width: `${(emiResult.principal / emiResult.totalPayment) * 100}%`
                          }}
                        ></div>
                        <div
                          className="bg-[#A78BFA] h-full"
                          style={{
                            width: `${(emiResult.totalInterest / emiResult.totalPayment) * 100}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Amortization Schedule Table */}
            {emiResult && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                  <h4 className="font-bold text-xs text-slate-800">
                    Yearly Amortization Schedule ({tenureYears} Years)
                  </h4>
                  <span className="text-[10px] text-slate-500">
                    All calculations in INR (₹)
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-200 text-slate-600 font-bold">
                        <th className="p-3">Year</th>
                        <th className="p-3">Opening Balance</th>
                        <th className="p-3">Principal Paid</th>
                        <th className="p-3">Interest Paid</th>
                        <th className="p-3">Total Annual Installment</th>
                        <th className="p-3 text-right">Ending Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {emiResult.schedule.map((row) => (
                        <tr key={row.year} className="hover:bg-slate-50/50">
                          <td className="p-3 font-bold text-slate-800">Year {row.year}</td>
                          <td className="p-3 font-mono text-slate-600">{formatINR(row.openingBalance)}</td>
                          <td className="p-3 font-mono font-semibold text-[#4F46E5]">{formatINR(row.principalPaid)}</td>
                          <td className="p-3 font-mono text-slate-600">{formatINR(row.interestPaid)}</td>
                          <td className="p-3 font-mono font-bold text-slate-900">{formatINR(row.totalAnnualPaid)}</td>
                          <td className="p-3 font-mono font-bold text-right text-slate-900">{formatINR(row.endingBalance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
