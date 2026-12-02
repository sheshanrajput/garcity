"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";

export default function LegalDocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  // Review Modal State
  const [activeModalDoc, setActiveModalDoc] = useState(null);
  const [docStatus, setDocStatus] = useState("COMPLETED");
  const [consultantNotes, setConsultantNotes] = useState("");
  const [savingDoc, setSavingDoc] = useState(false);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchDocuments();
  }, [backendUrl]);

  async function fetchDocuments() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/legal/documents`, { headers });
      if (res.ok) {
        const json = await res.json();
        setDocuments(json.data || []);
      } else {
        // Fallback realistic demonstration documents
        setDocuments([
          {
            id: "doc-1",
            documentTitle: "Index II & Sub-Registrar Sale Deed (2018)",
            documentUrl: "https://storage.garcity.com/docs/sample-index2.pdf",
            status: "COMPLETED",
            consultantNotes: "Original registration entry cross-verified with Sub-Registrar Office Ahmedabad-4 records. Clear marketable title with chain of custody intact.",
            reviewedAt: new Date().toISOString(),
            createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
            consultation: {
              subject: "30-Year Revenue Search for Bodakdev Penthouse",
              buyer: { profile: { firstName: "Aarav", lastName: "Shah" }, phone: "+91 98251 11223" },
            },
          },
          {
            id: "doc-2",
            documentTitle: "Form 7/12 & 8-A Village Revenue Extract",
            documentUrl: "https://storage.garcity.com/docs/sample-7-12.pdf",
            status: "UNDER_REVIEW",
            consultantNotes: "Checking revenue mutation entry No. 4120 for non-agricultural (NA) land conversion order.",
            reviewedAt: null,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            consultation: {
              subject: "30-Year Revenue Search for Bodakdev Penthouse",
              buyer: { profile: { firstName: "Aarav", lastName: "Shah" }, phone: "+91 98251 11223" },
            },
          },
          {
            id: "doc-3",
            documentTitle: "Builder-Buyer Allotment Agreement Draft",
            documentUrl: "https://storage.garcity.com/docs/sample-draft.pdf",
            status: "UPLOADED",
            consultantNotes: null,
            reviewedAt: null,
            createdAt: new Date().toISOString(),
            consultation: {
              subject: "Drafting Tripartite Agreement for Shela Apartment",
              buyer: { profile: { firstName: "Neha", lastName: "Patel" }, phone: "+91 98252 22334" },
            },
          },
        ]);
      }
    } catch (err) {
      console.error("Failed to load documents:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveReview(e) {
    e.preventDefault();
    if (!activeModalDoc) return;
    setSavingDoc(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/legal/documents/${activeModalDoc.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          status: docStatus,
          consultantNotes,
        }),
      });

      if (res.ok) {
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === activeModalDoc.id
              ? { ...d, status: docStatus, consultantNotes, reviewedAt: new Date().toISOString() }
              : d
          )
        );
        setActionMessage(`Document scrutiny updated to ${docStatus}.`);
        setActiveModalDoc(null);
        setTimeout(() => setActionMessage(null), 3000);
      }
    } catch {
      setActiveModalDoc(null);
    } finally {
      setSavingDoc(false);
    }
  }

  const filtered = documents.filter((d) => {
    if (filterStatus === "ALL") return true;
    return d.status === filterStatus;
  });

  return (
    <DashboardLayout
      role="LEGAL_CONSULTANT"
      title="Property Document Scrutiny & Due Diligence"
      subtitle="Audit title deeds, Index II, 7/12 extracts, and RERA approvals for clear marketable titles"
    >
      {actionMessage && (
        <div className="mb-6 p-4 rounded-xl bg-[#F5F3FF] border border-[#A78BFA]/40 text-[#334155] text-sm font-semibold flex items-center justify-between">
          <span>✓ {actionMessage}</span>
          <button onClick={() => setActionMessage(null)} className="text-[#4F46E5] hover:text-[#334155] font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold w-full sm:w-auto mb-6 overflow-x-auto">
        {[
          { key: "ALL", label: `All Documents (${documents.length})` },
          {
            key: "UPLOADED",
            label: `New Uploads (${documents.filter((d) => d.status === "UPLOADED").length})`,
          },
          {
            key: "UNDER_REVIEW",
            label: `Under Scrutiny (${documents.filter((d) => d.status === "UNDER_REVIEW").length})`,
          },
          {
            key: "COMPLETED",
            label: `Clear Title Verified (${documents.filter((d) => d.status === "COMPLETED" || d.status === "REVIEWED").length})`,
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

      {/* Document List */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-2xl font-bold mb-4">
            📄
          </div>
          <h3 className="text-lg font-bold text-slate-800">No Documents Found</h3>
          <p className="text-slate-500 text-sm mt-1 max-w-md mx-auto">
            Client uploaded deeds and municipal certificates will appear here for legal scrutiny.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((doc) => (
            <Card
              key={doc.id}
              className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 hover:border-indigo-200 transition-all"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      doc.status === "COMPLETED" || doc.status === "REVIEWED"
                        ? "success"
                        : doc.status === "UNDER_REVIEW"
                        ? "warning"
                        : "info"
                    }
                  >
                    {doc.status}
                  </Badge>
                  <span className="text-xs text-slate-400">
                    Uploaded:{" "}
                    {new Date(doc.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-800">{doc.documentTitle}</h3>
                <p className="text-xs text-slate-500">
                  Case: <span className="font-semibold text-slate-700">{doc.consultation?.subject}</span>{" "}
                  &bull; Client: {doc.consultation?.buyer?.profile?.firstName} {doc.consultation?.buyer?.profile?.lastName}
                </p>

                {doc.consultantNotes ? (
                  <p className="text-xs text-[#334155] bg-[#F5F3FF] p-2.5 rounded-xl border border-[#A78BFA]/40 mt-2 leading-relaxed">
                    ⚖️ <span className="font-bold">Advocate Legal Scrutiny:</span> {doc.consultantNotes}
                  </p>
                ) : (
                  <p className="text-xs text-slate-400 italic">No advocate scrutiny notes recorded yet.</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 self-start lg:self-center">
                <button
                  onClick={() => {
                    setActiveModalDoc(doc);
                    setDocStatus(doc.status === "UPLOADED" ? "UNDER_REVIEW" : doc.status);
                    setConsultantNotes(doc.consultantNotes || "");
                  }}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-sm transition-colors whitespace-nowrap"
                >
                  ⚖️ Scrutinize & Opinion
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {activeModalDoc && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Legal Document Scrutiny</h3>
                <p className="text-xs text-slate-400">{activeModalDoc.documentTitle}</p>
              </div>
              <button
                onClick={() => setActiveModalDoc(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveReview} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Scrutiny Verdict & Status
                </label>
                <select
                  value={docStatus}
                  onChange={(e) => setDocStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white focus:ring-2 focus:ring-[#4F46E5] outline-none"
                >
                  <option value="UNDER_REVIEW">UNDER_REVIEW (Verification In Progress)</option>
                  <option value="ADDITIONAL_INFO_REQUIRED">ADDITIONAL_INFO_REQUIRED (Request Supplemental Deeds)</option>
                  <option value="REVIEWED">REVIEWED (Due Diligence Recorded)</option>
                  <option value="COMPLETED">COMPLETED (Clear Marketable Title Certified)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Legal Scrutiny Opinion & Notes
                </label>
                <textarea
                  rows={4}
                  value={consultantNotes}
                  onChange={(e) => setConsultantNotes(e.target.value)}
                  placeholder="Record verification against Sub-Registrar records, mutation numbers, chain of title, or encumbrance remarks..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4F46E5] outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveModalDoc(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <Button variant="primary" type="submit" disabled={savingDoc} className="text-xs">
                  {savingDoc ? "Recording..." : "Certify Review"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
