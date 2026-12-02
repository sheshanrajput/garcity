"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function DeveloperUpdatesPage() {
  const [updates, setUpdates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateDesc, setUpdateDesc] = useState("");
  const [progressPct, setProgressPct] = useState("35");
  const [savingUpdate, setSavingUpdate] = useState(false);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchData();
  }, [backendUrl]);

  async function fetchData() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [updRes, projRes] = await Promise.all([
        fetch(`${backendUrl}/api/developer/updates`, { headers }),
        fetch(`${backendUrl}/api/developer/projects`, { headers }),
      ]);

      if (updRes.ok) {
        const json = await updRes.json();
        setUpdates(json.data || []);
      } else {
        // Fallback realistic demonstration updates
        setUpdates([
          {
            id: "upd-1",
            title: "14th Floor Roof Slab Concreting Complete",
            description: "Superstructure complete for Tower A. Internal brick masonry and plumbing sleeve installations underway.",
            progressPercentage: 68,
            updateDate: new Date().toISOString(),
            project: { id: "proj-1", name: "Antilia Horizon Township" },
          },
          {
            id: "upd-2",
            title: "Podium Clubhouse & Landscaping Work Initiated",
            description: "Swimming pool structural excavation completed. Club lounge double-height glazing frames installed.",
            progressPercentage: 45,
            updateDate: new Date(Date.now() - 86400000 * 10).toISOString(),
            project: { id: "proj-2", name: "Shivalik Skyview Residences" },
          },
          {
            id: "upd-3",
            title: "Basement 2 Raft Foundation & Piling Completed",
            description: "Complete soil stabilization and heavy pile cap casting verified by structural audit consultant.",
            progressPercentage: 20,
            updateDate: new Date(Date.now() - 86400000 * 30).toISOString(),
            project: { id: "proj-1", name: "Antilia Horizon Township" },
          },
        ]);
      }

      if (projRes.ok) {
        const projJson = await projRes.json();
        setProjects(projJson.data || []);
      }
    } catch (err) {
      console.error("Failed to load construction updates:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateUpdate(e) {
    e.preventDefault();
    const projId = selectedProjectId || (projects[0]?.id || "proj-1");
    setSavingUpdate(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/developer/projects/${projId}/updates`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: updateTitle,
          description: updateDesc,
          progressPercentage: progressPct,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        setUpdates((prev) => [json.data, ...prev]);
        setActionMessage("Construction progress milestone published.");
        setShowModal(false);
        setUpdateTitle("");
        setUpdateDesc("");
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setShowModal(false);
    } finally {
      setSavingUpdate(false);
    }
  }

  return (
    <DashboardLayout
      role="DEVELOPER"
      title="Construction Progress & Milestone Logs"
      subtitle="Publish verified civil progress updates and percentage completion reports for buyers and RERA auditors"
      actions={
        <Button
          variant="primary"
          onClick={() => setShowModal(true)}
          className="shadow-md shadow-indigo-100 text-xs"
        >
          + Log Construction Milestone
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

      {/* Updates Timeline Feed */}
      {updates.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-2xl font-bold mb-4">
            🏗️
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Construction Milestones Logged</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto mb-6">
            Keep buyers, banks, and RERA inspectors updated with ongoing slab and structural milestones.
          </p>
          <Button variant="primary" onClick={() => setShowModal(true)}>
            + Log First Milestone
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {updates.map((upd) => (
            <Card key={upd.id} className="p-6 hover:border-indigo-200 transition-all">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#4F46E5] bg-indigo-50 px-2.5 py-1 rounded-lg">
                    {upd.project?.name || "Township Development"}
                  </span>
                  <span className="text-xs text-slate-400">
                    Logged:{" "}
                    {new Date(upd.updateDate).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Progress:</span>
                  <span className="text-sm font-extrabold text-[#4F46E5] bg-[#F5F3FF] px-2.5 py-0.5 rounded-full border border-[#A78BFA]/40">
                    {upd.progressPercentage}%
                  </span>
                </div>
              </div>

              <div className="pt-3">
                <h3 className="text-base font-bold text-slate-800 mb-1">{upd.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{upd.description}</p>

                {/* Progress bar visualizer */}
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
                    <span>Civil Structure Status</span>
                    <span>{upd.progressPercentage}% Complete</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#4F46E5] to-[#4F46E5] rounded-full transition-all duration-500"
                      style={{ width: `${upd.progressPercentage}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Log Milestone Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Publish Construction Milestone</h3>
                <p className="text-xs text-slate-400">Certified progress log for project timeline</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUpdate} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Select Project</label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white focus:ring-2 focus:ring-[#4F46E5] outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                  {projects.length === 0 && <option value="proj-1">Antilia Horizon Township</option>}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Milestone Title</label>
                <input
                  type="text"
                  value={updateTitle}
                  onChange={(e) => setUpdateTitle(e.target.value)}
                  placeholder="e.g. 10th Floor Slab Casting Complete"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Overall Progress Percentage (0 - 100%)
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progressPct}
                    onChange={(e) => setProgressPct(e.target.value)}
                    className="flex-1 accent-[#4F46E5]"
                  />
                  <span className="text-sm font-extrabold text-[#4F46E5] w-12 text-right">
                    {progressPct}%
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Detailed Work Description
                </label>
                <textarea
                  rows={3}
                  value={updateDesc}
                  onChange={(e) => setUpdateDesc(e.target.value)}
                  placeholder="Civil works completed, materials used, next inspection schedule..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <Button variant="primary" type="submit" disabled={savingUpdate} className="text-xs">
                  {savingUpdate ? "Publishing..." : "Publish Milestone"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
