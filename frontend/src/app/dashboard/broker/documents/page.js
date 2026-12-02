"use client";

import { useState } from "react";
import {
  FileCheck2,
  Upload,
  ShieldCheck,
  Clock,
  CheckCircle2,
  FileText,
  BadgeCheck,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const INITIAL_DOCS = [
  {
    id: "doc-1",
    category: "KYC",
    title: "Broker Identity Verification (PAN / Aadhaar)",
    number: "ABCDE1234F",
    expiry: "Lifetime",
    status: "VERIFIED",
    updatedAt: "12 Oct 2026",
  },
  {
    id: "doc-2",
    category: "KYC",
    title: "Office Address Verification (Electricity / Lease)",
    number: "SG-HWY-OFFICE-402",
    expiry: "31 Dec 2027",
    status: "VERIFIED",
    updatedAt: "15 Oct 2026",
  },
  {
    id: "doc-3",
    category: "RERA",
    title: "GujRERA Broker Registration Certificate",
    number: "PR/GJ/AHMEDABAD/AA00123/2026",
    expiry: "31 Mar 2027 (Expiry Reminder Active)",
    status: "VERIFIED",
    updatedAt: "01 Nov 2026",
  },
  {
    id: "doc-4",
    category: "DEAL",
    title: "Brokerage Mandate & Deal Agreement (GC-BOK-2026-0081)",
    number: "AGR-0081",
    expiry: "N/A",
    status: "SIGNED",
    updatedAt: "18 Nov 2026",
  },
];

export default function BrokerDocumentsPage() {
  const [docs, setDocs] = useState(INITIAL_DOCS);
  const [tab, setTab] = useState("ALL");
  const [docTitle, setDocTitle] = useState("");
  const [docNumber, setDocNumber] = useState("");
  const [docExpiry, setDocExpiry] = useState("");
  const [docCategory, setDocCategory] = useState("KYC");
  const [toastMsg, setToastMsg] = useState(null);

  const handleUpload = (e) => {
    e.preventDefault();
    if (!docTitle.trim()) return;
    const created = {
      id: `doc-${Date.now()}`,
      category: docCategory,
      title: docTitle.trim(),
      number: docNumber.trim() || "PENDING-REF",
      expiry: docExpiry || "No Expiry",
      status: "UNDER_REVIEW",
      updatedAt: "Just now",
    };
    setDocs((prev) => [created, ...prev]);
    setDocTitle("");
    setDocNumber("");
    setDocExpiry("");
    setToastMsg(`Uploaded "${created.title}" for verification.`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const filtered = docs.filter((d) => tab === "ALL" || d.category === tab);

  return (
    <DashboardLayout
      role="BROKER"
      title="Documents & Verification"
      subtitle="Manage Broker KYC, Identity & Address verification, GujRERA license, expiry reminders, and deal agreements"
    >
      {toastMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-secondary border border-[#A78BFA]/40 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Verification Status Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase block">
                KYC Verification Status
              </span>
              <span className="text-lg font-bold text-[#4F46E5] dark:text-[#A78BFA] mt-1 block">
                100% Verified
              </span>
            </div>
            <BadgeCheck className="w-6 h-6 text-[#4F46E5] dark:text-[#A78BFA]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase block">
                GujRERA License
              </span>
              <span className="text-sm font-bold text-card-foreground mt-1 block">
                PR/GJ/AHMEDABAD/AA00123/2026
              </span>
            </div>
            <ShieldCheck className="w-6 h-6 text-[#4F46E5] dark:text-[#A78BFA]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase block">
                Expiry Reminders
              </span>
              <span className="text-sm font-bold text-card-foreground mt-1 block">
                RERA Renewal: 31 Mar 2027
              </span>
            </div>
            <Clock className="w-6 h-6 text-muted-foreground" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Document List */}
        <div className="lg:col-span-8 space-y-4">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              <TabsTrigger value="ALL">All Documents ({docs.length})</TabsTrigger>
              <TabsTrigger value="KYC">KYC & Identity</TabsTrigger>
              <TabsTrigger value="RERA">RERA & License</TabsTrigger>
              <TabsTrigger value="DEAL">Deal & Agreements</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="space-y-3">
            {filtered.map((doc) => (
              <Card key={doc.id}>
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-card-foreground">{doc.title}</h4>
                        <Badge variant="secondary">{doc.category}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Ref: <span className="font-semibold text-card-foreground">{doc.number}</span> &bull; Expiry: {doc.expiry}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={doc.status === "VERIFIED" || doc.status === "SIGNED" ? "default" : "outline"}>
                      {doc.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Upload New Document */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Upload className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Upload Supporting Document</span>
            </CardTitle>
            <CardDescription>Submit KYC, RERA renewal, or signed deal agreements</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpload} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold block mb-1">Category</label>
                <select
                  value={docCategory}
                  onChange={(e) => setDocCategory(e.target.value)}
                  className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="KYC">KYC (Identity / Address)</option>
                  <option value="RERA">RERA / Broker License</option>
                  <option value="DEAL">Deal / Agreement Document</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Document Title *</label>
                <Input
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. GST Registration Certificate"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Document / License Number</label>
                <Input
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  placeholder="e.g. 24AABCU9603R1ZM"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Expiry Date (for Reminder)</label>
                <Input
                  type="date"
                  value={docExpiry}
                  onChange={(e) => setDocExpiry(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Attach File (PDF / Image)</label>
                <Input type="file" accept=".pdf,image/*" />
              </div>
              <Button type="submit" className="w-full">
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>Upload Document</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
