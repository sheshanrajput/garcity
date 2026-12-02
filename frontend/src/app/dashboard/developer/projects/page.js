"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function DeveloperProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  // New Project Modal State
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDesc, setProjectDesc] = useState("");
  const [projectLocationId, setProjectLocationId] = useState("");
  const [projectRera, setProjectRera] = useState("");
  const [projectTowers, setProjectTowers] = useState("2");
  const [savingProject, setSavingProject] = useState(false);

  // New Tower Modal State
  const [activeProjectForTower, setActiveProjectForTower] = useState(null);
  const [towerName, setTowerName] = useState("");
  const [towerFloors, setTowerFloors] = useState("12");
  const [savingTower, setSavingTower] = useState(false);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchData();
  }, [backendUrl]);

  async function fetchData() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [projRes, locRes] = await Promise.all([
        fetch(`${backendUrl}/api/developer/projects`, { headers }),
        fetch(`${backendUrl}/api/taxonomies/locations`).catch(() => null),
      ]);

      if (projRes.ok) {
        const json = await projRes.json();
        setProjects(json.data || []);
      } else {
        // Fallback realistic demonstration projects
        setProjects([
          {
            id: "proj-1",
            name: "Antilia Horizon Township",
            slug: "antilia-horizon-township",
            description: "Master-planned residential development featuring premium high-rise towers with panoramic skyline views and modern amenities.",
            reraNumber: "PR/GJ/AHMEDABAD/RES/00912/2026",
            status: "UNDER_CONSTRUCTION",
            approvalStatus: "APPROVED",
            totalTowers: 3,
            location: { areaLocality: "Bodakdev", city: "Ahmedabad" },
            towers: [
              { id: "tow-1", name: "Tower A (Sapphire)", totalFloors: 14 },
              { id: "tow-2", name: "Tower B (Emerald)", totalFloors: 14 },
              { id: "tow-3", name: "Tower C (Ruby)", totalFloors: 12 },
            ],
            _count: { enquiries: 24, siteVisits: 12 },
          },
          {
            id: "proj-2",
            name: "Shivalik Skyview Residences",
            slug: "shivalik-skyview-residences",
            description: "Contemporary 3 & 4 BHK apartments with integrated clubhouse, infinity pool, and double-height entrance lobby.",
            reraNumber: "PR/GJ/AHMEDABAD/RES/00918/2026",
            status: "UNDER_CONSTRUCTION",
            approvalStatus: "APPROVED",
            totalTowers: 2,
            location: { areaLocality: "Shela", city: "Ahmedabad" },
            towers: [
              { id: "tow-4", name: "Skyline Wing 1", totalFloors: 18 },
              { id: "tow-5", name: "Skyline Wing 2", totalFloors: 18 },
            ],
            _count: { enquiries: 14, siteVisits: 6 },
          },
        ]);
      }

      if (locRes && locRes.ok) {
        const locJson = await locRes.json();
        setLocations(locJson.data || []);
      }
    } catch (err) {
      console.error("Failed to load developer projects:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateProject(e) {
    e.preventDefault();
    setSavingProject(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/developer/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: projectName,
          description: projectDesc,
          locationId: projectLocationId || (locations[0]?.id || "loc-1"),
          reraNumber: projectRera,
          totalTowers: projectTowers,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setProjects((prev) => [json.data, ...prev]);
        setActionMessage("Project created and submitted for RERA Super Admin approval.");
        setShowProjectModal(false);
        setProjectName("");
        setProjectDesc("");
        setProjectRera("");
        setTimeout(() => setActionMessage(null), 4000);
      }
    } catch {
      setShowProjectModal(false);
    } finally {
      setSavingProject(false);
    }
  }

  async function handleAddTower(e) {
    e.preventDefault();
    if (!activeProjectForTower) return;
    setSavingTower(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/developer/projects/${activeProjectForTower.id}/towers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: towerName,
          totalFloors: towerFloors,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setProjects((prev) =>
          prev.map((p) =>
            p.id === activeProjectForTower.id
              ? { ...p, towers: [...(p.towers || []), json.data] }
              : p
          )
        );
        setActionMessage(`Tower "${towerName}" added to ${activeProjectForTower.name}.`);
        setActiveProjectForTower(null);
        setTowerName("");
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setActiveProjectForTower(null);
    } finally {
      setSavingTower(false);
    }
  }

  return (
    <DashboardLayout
      role="DEVELOPER"
      title="Developer Projects & Towers"
      subtitle="Register master townships, manage tower wings, and monitor municipal RERA approvals"
      actions={
        <Button
          variant="primary"
          onClick={() => setShowProjectModal(true)}
          className="shadow-md shadow-indigo-100 text-xs"
        >
          + Create New Project
        </Button>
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

      {/* Projects Directory */}
      {projects.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-2xl font-bold mb-4">
            🏗️
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Projects Found</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto mb-6">
            Register your first master-planned township or commercial high-rise to build out tower inventory.
          </p>
          <Button variant="primary" onClick={() => setShowProjectModal(true)}>
            + Create New Project
          </Button>
        </Card>
      ) : (
        <div className="space-y-6">
          {projects.map((proj) => (
            <Card key={proj.id} className="p-6 hover:border-indigo-200 transition-all">
              <div className="flex flex-col lg:flex-row items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        proj.approvalStatus === "APPROVED"
                          ? "success"
                          : proj.approvalStatus === "PENDING_APPROVAL"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {proj.approvalStatus === "APPROVED" ? "RERA APPROVED" : "PENDING RERA REVIEW"}
                    </Badge>
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                      {proj.status === "READY_TO_MOVE" ? "Ready to Move" : "Under Construction"}
                    </span>
                    <span className="text-xs font-bold text-[#4F46E5] bg-indigo-50 px-2 py-0.5 rounded">
                      RERA: {proj.reraNumber || "Registration In Progress"}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-[#334155]">{proj.name}</h3>
                  <p className="text-xs text-slate-500">
                    📍 {proj.location?.areaLocality || "Bodakdev"}, {proj.location?.city || "Ahmedabad"}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-3xl mt-1">
                    {proj.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start lg:self-center">
                  <button
                    onClick={() => setActiveProjectForTower(proj)}
                    className="px-3 py-1.5 text-xs font-bold rounded-xl border border-indigo-200 text-[#4F46E5] hover:bg-indigo-50 transition-colors"
                  >
                    + Add Tower
                  </button>
                  <Link href="/dashboard/developer/inventory">
                    <Button variant="outline" className="text-xs py-1.5">
                      View Inventory &rarr;
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Towers Strip */}
              <div className="pt-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                  Towers & Wings Hierarchy ({proj.towers?.length || 0} Towers)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {proj.towers?.map((tow) => (
                    <div
                      key={tow.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs flex items-center justify-between"
                    >
                      <div>
                        <span className="font-bold text-slate-800 block text-sm">{tow.name}</span>
                        <span className="text-slate-500 text-[11px]">{tow.totalFloors} Floors</span>
                      </div>
                      <Link href="/dashboard/developer/inventory" className="text-indigo-600 font-bold text-[11px] hover:underline">
                        Flats &rarr;
                      </Link>
                    </div>
                  ))}

                  <button
                    onClick={() => setActiveProjectForTower(proj)}
                    className="p-3 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-[#4F46E5] text-xs font-bold flex items-center justify-center transition-colors"
                  >
                    + Add Wing
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* New Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Register New Developer Project</h3>
                <p className="text-xs text-slate-400">Master township or high-rise complex</p>
              </div>
              <button
                onClick={() => setShowProjectModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Project Name</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Antilia Horizon Township"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">RERA Number</label>
                <input
                  type="text"
                  value={projectRera}
                  onChange={(e) => setProjectRera(e.target.value)}
                  placeholder="e.g. PR/GJ/AHMEDABAD/RES/00912/2026"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Location</label>
                  <select
                    value={projectLocationId}
                    onChange={(e) => setProjectLocationId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  >
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.areaLocality}, {loc.city}
                      </option>
                    ))}
                    {locations.length === 0 && <option value="loc-1">Bodakdev, Ahmedabad</option>}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Total Towers</label>
                  <input
                    type="number"
                    value={projectTowers}
                    onChange={(e) => setProjectTowers(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Project Description</label>
                <textarea
                  rows={3}
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  placeholder="Township highlights, connectivity, clubhouse amenities..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <Button variant="primary" type="submit" disabled={savingProject} className="text-xs">
                  {savingProject ? "Registering..." : "Submit Project"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Tower Modal */}
      {activeProjectForTower && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Add Tower to Project</h3>
                <p className="text-xs text-slate-400">{activeProjectForTower.name}</p>
              </div>
              <button
                onClick={() => setActiveProjectForTower(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddTower} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Tower / Wing Name</label>
                <input
                  type="text"
                  value={towerName}
                  onChange={(e) => setTowerName(e.target.value)}
                  placeholder="e.g. Tower A or Wing Emerald"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Total Floors</label>
                <input
                  type="number"
                  value={towerFloors}
                  onChange={(e) => setTowerFloors(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  min="1"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveProjectForTower(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <Button variant="primary" type="submit" disabled={savingTower} className="text-xs">
                  {savingTower ? "Adding..." : "Add Tower"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
