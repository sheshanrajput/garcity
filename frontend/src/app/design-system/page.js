"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import Badge from "@/components/common/Badge";
import { Input, Select, Textarea } from "@/components/common/FormElements";
import Table from "@/components/common/Table";
import Modal from "@/components/common/Modal";

export default function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [tablePage, setTablePage] = useState(1);

  const sampleTableColumns = [
    { header: "Account / Name", accessor: "name" },
    { header: "Role", accessor: "role", render: (r) => <Badge variant="default">{r.role}</Badge> },
    { header: "City", accessor: "city" },
    {
      header: "Status",
      accessor: "status",
      render: (r) => (
        <Badge variant={r.status === "APPROVED" ? "success" : r.status === "PENDING" ? "warning" : "danger"}>
          {r.status}
        </Badge>
      ),
    },
    {
      header: "Action",
      align: "right",
      render: () => (
        <Button variant="ghost" size="sm">
          View Details
        </Button>
      ),
    },
  ];

  const sampleTableData = [
    { name: "Aarav Sharma", role: "BUYER", city: "Ahmedabad", status: "APPROVED" },
    { name: "Vikram Patel", role: "SELLER", city: "Ahmedabad", status: "APPROVED" },
    { name: "Rajesh Vora", role: "BROKER", city: "Ahmedabad", status: "APPROVED" },
    { name: "Taral Patel (Shivalik)", role: "DEVELOPER", city: "Ahmedabad", status: "APPROVED" },
    { name: "Suresh Shah", role: "SELLER", city: "Ahmedabad", status: "PENDING" },
    { name: "Deepak Verma (GreenTech)", role: "DEVELOPER", city: "Gandhinagar", status: "REJECTED" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8FF] text-[#334155] font-sans pb-16">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="h-10 w-10 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-bold text-lg shadow-sm">
              G
            </Link>
            <div>
              <h1 className="text-base font-bold text-[#334155]">GarCity Official Design System</h1>
              <p className="text-[11px] text-slate-500">Royal Purple + White &bull; Common UI Components</p>
            </div>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm">
              &larr; Back to Platform
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-12">
        {/* Section 1: Official Color Palette Tokens */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#334155]">1. Official Approved Brand Colours</h2>
            <p className="text-xs text-slate-500">Strictly enforced across all 6 dashboards and public marketplace</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="h-16 rounded-xl bg-[#4F46E5] mb-3 shadow-inner" />
              <div className="font-bold text-sm text-[#334155]">Royal Purple</div>
              <div className="font-mono text-xs text-[#4F46E5] mt-1">#4F46E5</div>
              <p className="text-xs text-slate-500 mt-2">Primary brand, buttons, active highlights</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="h-16 rounded-xl bg-[#A78BFA] mb-3 shadow-inner" />
              <div className="font-bold text-sm text-[#334155]">Lavender</div>
              <div className="font-mono text-xs text-[#A78BFA] mt-1">#A78BFA</div>
              <p className="text-xs text-slate-500 mt-2">Secondary highlights, accents, tints</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="h-16 rounded-xl bg-white border border-slate-200 mb-3 shadow-inner" />
              <div className="font-bold text-sm text-[#334155]">White</div>
              <div className="font-mono text-xs text-slate-400 mt-1">#FFFFFF</div>
              <p className="text-xs text-slate-500 mt-2">Main background, cards, surfaces</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="h-16 rounded-xl bg-[#334155] mb-3 shadow-inner" />
              <div className="font-bold text-sm text-[#334155]">Dark Slate</div>
              <div className="font-mono text-xs text-slate-600 mt-1">#334155</div>
              <p className="text-xs text-slate-500 mt-2">Primary text, headings, typography</p>
            </div>
          </div>
        </section>

        {/* Section 2: Reusable Buttons */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#334155]">2. Reusable Buttons</h2>
            <p className="text-xs text-slate-500">Official variants, states, and responsive sizing</p>
          </div>

          <Card>
            <div className="space-y-6">
              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Variants</span>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary">Primary Button</Button>
                  <Button variant="secondary">Secondary Button</Button>
                  <Button variant="outline">Outline Button</Button>
                  <Button variant="ghost">Ghost Button</Button>
                  <Button variant="danger">Danger Button</Button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Sizing</span>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm">Small (sm)</Button>
                  <Button size="md">Medium (md)</Button>
                  <Button size="lg">Large (lg)</Button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">States</span>
                <div className="flex flex-wrap items-center gap-3">
                  <Button loading>Loading State</Button>
                  <Button disabled>Disabled State</Button>
                  <Button variant="secondary" onClick={() => setModalOpen(true)}>
                    Trigger Interactive Modal
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </section>

        {/* Section 3: Status & Role Badges */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#334155]">3. Status &amp; Role Badges</h2>
            <p className="text-xs text-slate-500">Standardized pill indicators</p>
          </div>

          <Card>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="default">Default Lavender</Badge>
              <Badge variant="royal">Royal Purple</Badge>
              <Badge variant="lavender">Solid Lavender</Badge>
              <Badge variant="success">Approved</Badge>
              <Badge variant="warning">Pending Review</Badge>
              <Badge variant="danger">Rejected</Badge>
              <Badge variant="neutral">Draft</Badge>
            </div>
          </Card>
        </section>

        {/* Section 4: Form Elements */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#334155]">4. Form Elements &amp; Inputs</h2>
            <p className="text-xs text-slate-500">Validated inputs with focus rings in Royal Purple</p>
          </div>

          <Card>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Property Title"
                placeholder="e.g. 3BHK Penthouse in Bodakdev"
                helper="Use a descriptive, clear title"
                required
              />

              <Input
                label="Price (INR)"
                type="number"
                placeholder="e.g. 13500000"
                helper="Enter price in Indian Rupees"
                required
              />

              <Select
                label="Property Purpose"
                options={[
                  { label: "Buy (For Sale)", value: "BUY" },
                  { label: "Rent / Lease", value: "RENT" },
                  { label: "Resale", value: "RESALE" },
                ]}
                required
              />

              <Input
                label="RERA Registration Number"
                placeholder="PR/GJ/AHMEDABAD/..."
                error="Please enter a valid Gujarat RERA registration number"
              />

              <div className="md:col-span-2">
                <Textarea
                  label="Detailed Property Description"
                  placeholder="Describe amenities, location connectivity, floor plan..."
                  rows={3}
                />
              </div>
            </div>
          </Card>
        </section>

        {/* Section 5: Responsive Table */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#334155]">5. Standardized Data Table</h2>
            <p className="text-xs text-slate-500">Responsive, paginated data table with hover interactions</p>
          </div>

          <Table
            columns={sampleTableColumns}
            data={sampleTableData}
            currentPage={tablePage}
            totalPages={3}
            onPageChange={(p) => setTablePage(p)}
          />
        </section>
      </main>

      {/* Interactive Modal Component */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="GarCity Design System Modal"
        onConfirm={() => setModalOpen(false)}
        confirmText="Acknowledge"
      >
        <p>
          This is the standardized reusable modal dialog component. It features smooth backdrop
          blur, keyboard escape-key dismissal, accessible dialog semantics, and the official Royal Purple
          action buttons.
        </p>
      </Modal>
    </div>
  );
}
