"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function DeveloperInventoryPage() {
  const [units, setUnits] = useState([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [searchUnit, setSearchUnit] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchInventory();
  }, [backendUrl]);

  async function fetchInventory() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/developer/inventory`, { headers });
      if (res.ok) {
        const json = await res.json();
        setUnits(json.data || []);
      } else {
        // Fallback realistic demonstration units
        setUnits([
          {
            id: "unit-1",
            unitNumber: "1401",
            configuration: "4BHK Ultra Luxury Penthouse",
            carpetArea: 3200,
            superBuiltUpArea: 3800,
            price: 24500000,
            status: "AVAILABLE",
            floor: { floorNumber: 14, tower: { name: "Tower A (Sapphire)", project: { name: "Antilia Horizon Township" } } },
          },
          {
            id: "unit-2",
            unitNumber: "1402",
            configuration: "4BHK Ultra Luxury Penthouse",
            carpetArea: 3200,
            superBuiltUpArea: 3800,
            price: 24500000,
            status: "BOOKED",
            floor: { floorNumber: 14, tower: { name: "Tower A (Sapphire)", project: { name: "Antilia Horizon Township" } } },
          },
          {
            id: "unit-3",
            unitNumber: "1001",
            configuration: "3BHK Luxury Suite",
            carpetArea: 1750,
            superBuiltUpArea: 2150,
            price: 13500000,
            status: "SOLD",
            floor: { floorNumber: 10, tower: { name: "Tower B (Emerald)", project: { name: "Antilia Horizon Township" } } },
          },
          {
            id: "unit-4",
            unitNumber: "1002",
            configuration: "3BHK Luxury Suite",
            carpetArea: 1750,
            superBuiltUpArea: 2150,
            price: 13500000,
            status: "AVAILABLE",
            floor: { floorNumber: 10, tower: { name: "Tower B (Emerald)", project: { name: "Antilia Horizon Township" } } },
          },
          {
            id: "unit-5",
            unitNumber: "502",
            configuration: "3BHK Executive High-Rise",
            carpetArea: 1650,
            superBuiltUpArea: 1950,
            price: 9800000,
            status: "RESERVED",
            floor: { floorNumber: 5, tower: { name: "Skyline Wing 1", project: { name: "Shivalik Skyview Residences" } } },
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to load inventory:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStatus(unitId, newStatus) {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/developer/units/${unitId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setUnits((prev) =>
          prev.map((u) => (u.id === unitId ? { ...u, status: newStatus } : u))
        );
        setActionMessage(`Unit status updated to ${newStatus}`);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setUnits((prev) =>
        prev.map((u) => (u.id === unitId ? { ...u, status: newStatus } : u))
      );
    }
  }

  function formatPrice(val) {
    if (!val) return "₹0";
    const num = Number(val);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
    return `₹${num.toLocaleString("en-IN")}`;
  }

  const filtered = units.filter((u) => {
    if (filterStatus !== "ALL" && u.status !== filterStatus) return false;
    if (searchUnit.trim()) {
      const q = searchUnit.toLowerCase();
      const matchNum = u.unitNumber?.toLowerCase().includes(q);
      const matchTow = u.floor?.tower?.name?.toLowerCase().includes(q);
      const matchProj = u.floor?.tower?.project?.name?.toLowerCase().includes(q);
      if (!matchNum && !matchTow && !matchProj) return false;
    }
    return true;
  });

  return (
    <DashboardLayout
      role="DEVELOPER"
      title="4-Tier Inventory & Units Matrix"
      subtitle="Interactive Project ➔ Tower ➔ Floor ➔ Flat allocation and real-time sales absorption"
      actions={
        <Link href="/dashboard/developer/projects">
          <Button variant="outline" className="text-xs">
            Manage Towers & Wings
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
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold w-full sm:w-auto overflow-x-auto">
          {[
            { key: "ALL", label: `All Units (${units.length})` },
            {
              key: "AVAILABLE",
              label: `Available (${units.filter((u) => u.status === "AVAILABLE").length})`,
            },
            {
              key: "RESERVED",
              label: `Reserved (${units.filter((u) => u.status === "RESERVED").length})`,
            },
            {
              key: "BOOKED",
              label: `Booked (${units.filter((u) => u.status === "BOOKED").length})`,
            },
            {
              key: "SOLD",
              label: `Sold (${units.filter((u) => u.status === "SOLD").length})`,
            },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={`px-3 py-2 rounded-lg whitespace-nowrap transition-colors ${
                filterStatus === tab.key ? "bg-white text-[#4F46E5] shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-64">
          <input
            type="text"
            placeholder="Search flat number or tower..."
            value={searchUnit}
            onChange={(e) => setSearchUnit(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#4F46E5] outline-none"
          />
        </div>
      </div>

      {/* Units Grid */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-2xl font-bold mb-4">
            🏢
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Units Found</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto">
            No flats match your selected filter.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((unit) => (
            <Card
              key={unit.id}
              className="p-5 flex flex-col justify-between hover:border-indigo-200 transition-all shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-extrabold text-[#334155] bg-slate-100 px-2.5 py-1 rounded-lg">
                      Flat {unit.unitNumber}
                    </span>
                    <Badge
                      variant={
                        unit.status === "AVAILABLE"
                          ? "success"
                          : unit.status === "RESERVED"
                          ? "warning"
                          : unit.status === "BOOKED"
                          ? "info"
                          : "secondary"
                      }
                    >
                      {unit.status}
                    </Badge>
                  </div>
                  <span className="text-lg font-extrabold text-[#4F46E5]">
                    {formatPrice(unit.price)}
                  </span>
                </div>

                <h4 className="font-bold text-slate-800 text-sm">{unit.configuration}</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {unit.floor?.tower?.project?.name} &bull; {unit.floor?.tower?.name} (Floor {unit.floor?.floorNumber})
                </p>

                <div className="flex items-center gap-3 text-xs text-slate-600 mt-2 font-semibold">
                  <span>📐 {unit.carpetArea} sq.ft carpet</span>
                  {unit.superBuiltUpArea && <span>&bull; {unit.superBuiltUpArea} sq.ft SBA</span>}
                </div>
              </div>

              {/* Status Selector Strip */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Inventory Status:</span>
                <select
                  value={unit.status}
                  onChange={(e) => handleUpdateStatus(unit.id, e.target.value)}
                  className="text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-[#4F46E5]"
                >
                  <option value="AVAILABLE">AVAILABLE</option>
                  <option value="RESERVED">RESERVED</option>
                  <option value="BOOKED">BOOKED</option>
                  <option value="SOLD">SOLD</option>
                </select>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
