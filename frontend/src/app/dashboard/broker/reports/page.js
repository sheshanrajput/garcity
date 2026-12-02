"use client";

import { useState } from "react";
import {
  BarChart3,
  Download,
  TrendingUp,
  Users,
  CalendarCheck,
  IndianRupee,
  Building2,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

const REPORT_METRICS = [
  { label: "Lead Conversion Rate", value: "24.8%", sub: "+3.2% vs last month", icon: TrendingUp },
  { label: "Monthly Inquiries", value: "38", sub: "Across 11 active properties", icon: Users },
  { label: "Site Visit Completion", value: "83.3%", sub: "10 of 12 tours completed", icon: CalendarCheck },
  { label: "Revenue Analytics", value: "₹12.90 L", sub: "Total commissions earned", icon: IndianRupee },
];

const PROPERTY_PERFORMANCE = [
  { property: "4 BHK Ultra Luxury Penthouse", location: "Bodakdev", views: 412, leads: 14, visits: 6, deals: 2, revenue: "₹7.40 L" },
  { property: "Suvas Ananta 4 BHK Villa", location: "Kasindra", views: 329, leads: 9, visits: 4, deals: 1, revenue: "₹3.70 L" },
  { property: "SG Highway Corporate Office", location: "SG Highway", views: 194, leads: 6, visits: 2, deals: 1, revenue: "₹1.80 L" },
];

export default function BrokerReportsPage() {
  const [period, setPeriod] = useState("LAST_30_DAYS");

  const handleExportExcel = () => {
    const csv = [
      "Property,Locality,Views,Leads,Site Visits,Deals Closed,Commission Revenue",
      ...PROPERTY_PERFORMANCE.map(
        (r) => `"${r.property}","${r.location}",${r.views},${r.leads},${r.visits},${r.deals},"${r.revenue}"`
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `broker_analytics_report_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout
      role="BROKER"
      title="Reports & Analytics"
      subtitle="Property performance, lead conversion, customer acquisition, team performance, and revenue exports"
      actions={
        <div className="flex items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="h-8 rounded-full border border-input bg-card px-3 text-xs font-semibold text-foreground outline-none"
          >
            <option value="LAST_30_DAYS">Last 30 Days</option>
            <option value="QUARTERLY">Last Quarter</option>
            <option value="YEARLY">FY 2026-27</option>
          </select>
          <Button variant="outline" size="sm" onClick={handleExportExcel}>
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel/CSV</span>
          </Button>
          <Button variant="default" size="sm" onClick={() => window.print()}>
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </Button>
        </div>
      }
    >
      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {REPORT_METRICS.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                    {m.label}
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-card-foreground tabular-nums">{m.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{m.sub}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Property Performance & Customer Acquisition */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Property Performance by Locality</span>
            </CardTitle>
            <CardDescription>Inquiry share across top Gujarat neighborhoods</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {[
              { area: "Bodakdev, Ahmedabad", pct: 42 },
              { area: "Kasindra & Bopal", pct: 28 },
              { area: "SG Highway Commercial", pct: 18 },
              { area: "GIFT City, Gandhinagar", pct: 12 },
            ].map((row) => (
              <div key={row.area} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{row.area}</span>
                  <span>{row.pct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Customer Acquisition & Deal Funnel</span>
            </CardTitle>
            <CardDescription>Conversion breakdown across pipeline stages</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-muted/40 border border-border">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase">Portal Leads</div>
              <div className="text-xl font-bold mt-1">58%</div>
            </div>
            <div className="p-4 rounded-xl bg-muted/40 border border-border">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase">WhatsApp & Referrals</div>
              <div className="text-xl font-bold mt-1">42%</div>
            </div>
            <div className="p-4 rounded-xl bg-muted/40 border border-border">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase">Deal Conversion</div>
              <div className="text-xl font-bold mt-1">20.8%</div>
            </div>
            <div className="p-4 rounded-xl bg-muted/40 border border-border">
              <div className="text-[11px] text-muted-foreground font-semibold uppercase">Avg. Deal Cycle</div>
              <div className="text-xl font-bold mt-1">19 Days</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Property-wise Performance Table */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle>Property-wise Performance & Deal Tracking</CardTitle>
          <CardDescription>Listing breakdown across views, leads, site visits, deals, and commission revenue</CardDescription>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Property</TableHead>
              <TableHead>Locality</TableHead>
              <TableHead>Views</TableHead>
              <TableHead>Leads</TableHead>
              <TableHead>Site Visits</TableHead>
              <TableHead>Deals Closed</TableHead>
              <TableHead>Commission Revenue</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PROPERTY_PERFORMANCE.map((row) => (
              <TableRow key={row.property}>
                <TableCell className="font-bold">{row.property}</TableCell>
                <TableCell>{row.location}</TableCell>
                <TableCell>{row.views}</TableCell>
                <TableCell>{row.leads}</TableCell>
                <TableCell>{row.visits}</TableCell>
                <TableCell>
                  <Badge variant="default">{row.deals} Deals</Badge>
                </TableCell>
                <TableCell className="font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                  {row.revenue}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </DashboardLayout>
  );
}
