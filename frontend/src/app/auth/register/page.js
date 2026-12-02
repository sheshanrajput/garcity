"use client";

import { useState } from "react";
import Link from "next/link";

const ROLES = [
  { id: "BUYER", name: "Buyer", desc: "Search, shortlist, compare & book properties" },
  { id: "SELLER", name: "Seller", desc: "List properties & connect with interested buyers" },
  { id: "BROKER", name: "Broker", desc: "Client CRM, manage leads & close deals" },
  { id: "DEVELOPER", name: "Developer", desc: "Manage projects, towers & inventory" },
  { id: "LEGAL_CONSULTANT", name: "Legal Consultant", desc: "Document verification & advisory" },
];

export default function RegisterPage() {
  const [selectedRole, setSelectedRole] = useState("BUYER");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    // Broker
    agencyName: "",
    licenseNumber: "",
    brokerRera: "",
    experienceYears: "",
    specialization: "",
    // Developer
    companyName: "",
    registrationNumber: "",
    devRera: "",
    establishedYear: "",
    // Legal Consultant
    barCouncilNumber: "",
    qualifications: "",
    consultationFee: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        role: selectedRole,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        password: formData.password,
        // Role specifics
        agencyName: formData.agencyName || undefined,
        licenseNumber: formData.licenseNumber || undefined,
        reraNumber: selectedRole === "BROKER" ? formData.brokerRera : formData.devRera,
        experienceYears: formData.experienceYears || undefined,
        specialization: formData.specialization || undefined,
        companyName: formData.companyName || undefined,
        registrationNumber: formData.registrationNumber || undefined,
        establishedYear: formData.establishedYear || undefined,
        barCouncilNumber: formData.barCouncilNumber || undefined,
        qualifications: formData.qualifications || undefined,
        consultationFee: formData.consultationFee || undefined,
      };

      const res = await fetch(`${backendUrl}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage(
          data.message ||
            "Registration submitted successfully! Your account is pending Super Admin review."
        );
      } else {
        setError(data.message || "Registration failed. Please check your information.");
      }
    } catch (err) {
      setError("Could not connect to the backend server. Please verify backend is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#334155] py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 rounded-2xl bg-[#4F46E5] text-white items-center justify-center font-bold text-xl shadow-md mb-4">
            G
          </div>
          <h1 className="text-3xl font-extrabold text-[#334155] tracking-tight">
            Create Your GarCity Account
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Join the centralized real estate marketplace &bull; Royal Purple + White
          </p>
        </div>

        {/* Step 1: Select Role */}
        <div className="mb-8">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Select Your Account Role
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {ROLES.map((r) => {
              const active = selectedRole === r.id;
              return (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  className={`p-3 rounded-xl border text-left transition duration-150 ${
                    active
                      ? "border-[#4F46E5] bg-[#F5F3FF] shadow-sm ring-2 ring-[#4F46E5]/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <span
                    className={`block font-semibold text-xs ${
                      active ? "text-[#4F46E5]" : "text-[#334155]"
                    }`}
                  >
                    {r.name}
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-1 line-clamp-2">
                    {r.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Alert Notifications */}
        {message && (
          <div className="mb-6 p-4 rounded-xl bg-[#F5F3FF] border border-[#A78BFA]/40 text-[#334155] text-sm">
            <div className="font-semibold mb-1">Application Submitted</div>
            <p>{message}</p>
            <div className="mt-3">
              <Link
                href="/auth/login"
                className="text-xs font-bold text-[#334155] underline hover:text-[#4F46E5]"
              >
                Proceed to Login &rarr;
              </Link>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-[#FAF8FF] border border-[#A78BFA]/40 text-[#334155] text-sm">
            <span className="font-semibold">Error: </span>
            {error}
          </div>
        )}

        {/* Form Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Common Details */}
            <div>
              <h3 className="text-sm font-bold text-[#334155] border-b border-slate-100 pb-2 mb-4">
                Personal Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
                    placeholder="e.g. Ramesh"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
                    placeholder="e.g. Patel"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
                    placeholder="ramesh@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>
            </div>

            {/* Role-Specific Fields: Broker */}
            {selectedRole === "BROKER" && (
              <div>
                <h3 className="text-sm font-bold text-[#4F46E5] border-b border-indigo-100 pb-2 mb-4">
                  Broker Agency &amp; Professional Verification
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Agency Name</label>
                    <input
                      type="text"
                      name="agencyName"
                      value={formData.agencyName}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="e.g. Gujarat Realty Partners"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">RERA Number</label>
                    <input
                      type="text"
                      name="brokerRera"
                      value={formData.brokerRera}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="PR/GJ/AHMEDABAD/..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Experience (Years)</label>
                    <input
                      type="number"
                      name="experienceYears"
                      value={formData.experienceYears}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="e.g. 8"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Specialization</label>
                    <input
                      type="text"
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="e.g. Residential &amp; Commercial"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Role-Specific Fields: Developer */}
            {selectedRole === "DEVELOPER" && (
              <div>
                <h3 className="text-sm font-bold text-[#4F46E5] border-b border-indigo-100 pb-2 mb-4">
                  Developer &amp; Construction Company Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Company / Builder Name *</label>
                    <input
                      type="text"
                      name="companyName"
                      required={selectedRole === "DEVELOPER"}
                      value={formData.companyName}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="e.g. Shivalik Group"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Project RERA Number</label>
                    <input
                      type="text"
                      name="devRera"
                      value={formData.devRera}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="PR/GJ/AHMEDABAD/..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Registration / CIN Number</label>
                    <input
                      type="text"
                      name="registrationNumber"
                      value={formData.registrationNumber}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="U45200GJ2015PTC..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Established Year</label>
                    <input
                      type="number"
                      name="establishedYear"
                      value={formData.establishedYear}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="e.g. 2012"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Role-Specific Fields: Legal Consultant */}
            {selectedRole === "LEGAL_CONSULTANT" && (
              <div>
                <h3 className="text-sm font-bold text-[#4F46E5] border-b border-indigo-100 pb-2 mb-4">
                  Bar Council &amp; Professional Practice
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Bar Council Number *</label>
                    <input
                      type="text"
                      name="barCouncilNumber"
                      required={selectedRole === "LEGAL_CONSULTANT"}
                      value={formData.barCouncilNumber}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="G/1234/2018"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Qualifications *</label>
                    <input
                      type="text"
                      name="qualifications"
                      required={selectedRole === "LEGAL_CONSULTANT"}
                      value={formData.qualifications}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="B.A. LL.B, LL.M (Real Estate Law)"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Consultation Fee (INR)</label>
                    <input
                      type="number"
                      name="consultationFee"
                      value={formData.consultationFee}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="e.g. 2500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Specialization</label>
                    <input
                      type="text"
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                      placeholder="Title Clearance, RERA, Sale Deeds"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Password Credentials */}
            <div>
              <h3 className="text-sm font-bold text-[#334155] border-b border-slate-100 pb-2 mb-4">
                Account Credentials
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Password * (min 8 chars)</label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={8}
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm Password *</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    minLength={8}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5]"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold text-sm transition duration-150 shadow-md shadow-indigo-100 disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Submitting Registration..." : `Register as ${selectedRole.replace('_', ' ')}`}
              </button>
              <p className="text-center text-xs text-slate-500 mt-4">
                Already registered?{" "}
                <Link href="/auth/login" className="text-[#4F46E5] font-semibold hover:underline">
                  Sign In to GarCity
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
