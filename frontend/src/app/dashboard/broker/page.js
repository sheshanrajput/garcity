"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Handshake,
  BadgeCheck,
  Users,
  CalendarCheck,
  TrendingUp,
  IndianRupee,
  ArrowRight,
  Building2,
  PlusSquare,
  Clock,
  CheckCircle2,
  Home,
  KeyRound,
  MessageSquare,
  Sparkles,
  FileCheck2,
  Briefcase,
  ChevronRight,
  Activity,
} from "lucide-react";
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

export default function BrokerDashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true);
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
        const headers = token ? { Authorization: `Bearer ${token}` } : {};

        const res = await fetch(`${backendUrl}/api/broker/dashboard-summary`, { headers });
        if (res.ok) {
          const json = await res.json();
          setSummary(json.data);
        } else {
          setSummary({
            profile: {
              agencyName: "Apex Gujarat Realty Advisors",
              reraNumber: "PR/GJ/AHMEDABAD/AA00123/2026",
              experienceYears: 12,
            },
            metrics: {
              totalProperties: 18,
              activeProperties: 11,
              soldProperties: 3,
              rentedProperties: 2,
              pendingApprovalProperties: 2,
              totalLeads: 24,
              newLeads: 6,
              upcomingVisits: 4,
              totalVisits: 12,
              dealsInProgress: 5,
              totalDeals: 5,
              totalDealVolume: 64500000,
              totalCommissionsEarned: 1290000,
            },
            recentActivities: [
              { id: "act-1", title: "New Inquiry Received", detail: "Aarav Shah enquired about 4 BHK Bodakdev Penthouse", time: "12 mins ago", type: "LEAD" },
              { id: "act-2", title: "Site Visit Confirmed", detail: "Neha Patel confirmed Saturday 11:00 AM walkthrough at Shela", time: "2 hours ago", type: "VISIT" },
              { id: "act-3", title: "Token Amount Received", detail: "₹5,00,000 token verified for GC-BOK-2026-0094", time: "Yesterday", type: "DEAL" },
              { id: "act-4", title: "Property Approved", detail: "Shivalik Skyview 3 BHK listed live on marketplace", time: "2 days ago", type: "PROPERTY" },
            ],
          });
        }
      } catch (err) {
        console.error("Failed to load broker CRM summary:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [backendUrl]);

  function formatPrice(val) {
    if (!val) return "₹0";
    const num = Number(val);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
    return `₹${num.toLocaleString("en-IN")}`;
  }

  const m = summary?.metrics || {};
  const p = summary?.profile || {};

  const primaryKPIs = [
    { label: "Total Listed Properties", value: m.totalProperties ?? 18, icon: Building2, href: "/dashboard/broker/properties" },
    { label: "Active Properties", value: m.activeProperties ?? 11, icon: CheckCircle2, href: "/dashboard/broker/properties" },
    { label: "Sold Properties", value: m.soldProperties ?? 3, icon: Home, href: "/dashboard/broker/properties" },
    { label: "Rented Properties", value: m.rentedProperties ?? 2, icon: KeyRound, href: "/dashboard/broker/properties" },
    { label: "Pending Approval", value: m.pendingApprovalProperties ?? 2, icon: Clock, href: "/dashboard/broker/properties" },
  ];

  const crmKPIs = [
    { label: "Total Leads Received", value: m.totalLeads ?? 24, icon: Users, accent: false, href: "/dashboard/broker/leads" },
    { label: "New Inquiries", value: m.newLeads ?? 6, icon: MessageSquare, accent: true, href: "/dashboard/broker/leads" },
    { label: "Upcoming Site Visits", value: m.upcomingVisits ?? 4, icon: CalendarCheck, accent: false, href: "/dashboard/broker/site-visits" },
    { label: "Deals in Progress", value: m.dealsInProgress ?? m.totalDeals ?? 5, icon: TrendingUp, accent: true, href: "/dashboard/broker/deals" },
    { label: "Total Commission Earned", value: formatPrice(m.totalCommissionsEarned ?? 1290000), icon: IndianRupee, accent: true, href: "/dashboard/broker/commissions" },
  ];

  const monthlyPerformance = [
    { month: "Jul", deals: 3, pct: 48, active: false },
    { month: "Aug", deals: 4, pct: 62, active: false },
    { month: "Sep", deals: 5, pct: 74, active: false },
    { month: "Oct", deals: 4, pct: 58, active: false },
    { month: "Nov", deals: 6, pct: 88, active: true },
  ];

  const quickActions = [
    { label: "Add New Property", href: "/dashboard/broker/post-property", icon: PlusSquare },
    { label: "Assign / Follow-up Leads", href: "/dashboard/broker/leads", icon: MessageSquare },
    { label: "Match Buyers & Properties", href: "/dashboard/broker/matching", icon: Sparkles },
    { label: "Schedule Site Visit", href: "/dashboard/broker/site-visits", icon: CalendarCheck },
    { label: "Share & QR Brochure", href: "/dashboard/broker/marketing", icon: Handshake },
    { label: "Upload KYC / RERA", href: "/dashboard/broker/documents", icon: FileCheck2 },
  ];

  return (
    <DashboardLayout
      role="BROKER"
      title="Broker CRM Dashboard"
      subtitle="Complete overview of properties, leads, site visits, deals pipeline, and commissions"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/broker/properties">All Properties</Link>
          </Button>
          <Button variant="default" size="sm" asChild>
            <Link href="/dashboard/broker/post-property">
              <PlusSquare className="w-3.5 h-3.5" />
              <span>Add Property</span>
            </Link>
          </Button>
        </div>
      }
    >
      {/* Top RERA Agency Strip */}
      <Card className="mb-6">
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-secondary border border-border flex items-center justify-center text-[#4F46E5] dark:text-[#A78BFA] shrink-0">
              <Handshake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-card-foreground text-base leading-snug">
                {p?.agencyName || "Apex Gujarat Realty Advisors"}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                RERA Reg:{" "}
                <span className="font-semibold text-card-foreground">
                  {p?.reraNumber || "PR/GJ/AHMEDABAD/AA00123/2026"}
                </span>{" "}
                &bull; Experience:{" "}
                <span className="font-semibold text-card-foreground">
                  {p?.experienceYears || 12} Years
                </span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="px-3 py-1 text-xs">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>Verified RERA Broker</span>
            </Badge>
            <Badge variant="outline" className="px-3 py-1 text-xs">
              <Briefcase className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
              <span>Pro Agency Plan</span>
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Row 1: Property Inventory KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
        {primaryKPIs.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} href={kpi.href}>
              <Card className="hover:border-[#A78BFA] transition-colors h-full">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      {kpi.label}
                    </span>
                    <div className="w-7 h-7 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold tabular-nums text-card-foreground">
                    {loading ? "—" : kpi.value}
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Row 2: CRM, Visits, Deals & Commissions KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        {crmKPIs.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} href={kpi.href}>
              <Card className="hover:border-[#A78BFA] transition-colors h-full">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      {kpi.label}
                    </span>
                    <div className="w-7 h-7 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div
                    className={`text-2xl font-bold tabular-nums truncate ${
                      kpi.accent
                        ? "text-[#4F46E5] dark:text-[#A78BFA]"
                        : "text-card-foreground"
                    }`}
                  >
                    {loading ? "—" : kpi.value}
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Monthly Performance Overview + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Monthly Performance Overview */}
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Monthly Performance Overview</CardTitle>
              <CardDescription>Closed deals & commission velocity (Last 5 months)</CardDescription>
            </div>
            <Link
              href="/dashboard/broker/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] dark:text-[#A78BFA] hover:underline"
            >
              <span>Reports</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-5 gap-3 items-end h-36 pt-2">
              {monthlyPerformance.map((item) => (
                <div key={item.month} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-semibold text-muted-foreground">
                    {item.deals} deals
                  </span>
                  <div
                    className={`w-full rounded-t-xl transition-all ${
                      item.active
                        ? "bg-primary"
                        : "bg-muted-foreground/30 dark:bg-secondary"
                    }`}
                    style={{ height: `${item.pct}%` }}
                  />
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {item.month}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-muted/60 border border-border">
                <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                  Lead Conversion
                </span>
                <span className="text-base font-bold text-card-foreground">24.8%</span>
              </div>
              <div className="p-3 rounded-xl bg-muted/60 border border-border">
                <span className="text-[10px] uppercase font-semibold text-muted-foreground block">
                  Deal Volume
                </span>
                <span className="text-base font-bold text-card-foreground">
                  {formatPrice(m.totalDealVolume ?? 64500000)}
                </span>
              </div>
            </div>

            <Button variant="default" className="w-full" asChild>
              <Link href="/dashboard/broker/reports">View Full Analytics Report</Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>Real-time log of inquiries, site visits, deals, and approvals</CardDescription>
            </div>
            <Link
              href="/notifications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] dark:text-[#A78BFA] hover:underline"
            >
              <span>All Alerts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {(summary?.recentActivities || [
              { id: "act-1", title: "New Inquiry Received", detail: "Aarav Shah enquired about 4 BHK Bodakdev Penthouse", time: "12 mins ago", type: "LEAD" },
              { id: "act-2", title: "Site Visit Confirmed", detail: "Neha Patel confirmed Saturday 11:00 AM walkthrough at Shela", time: "2 hours ago", type: "VISIT" },
              { id: "act-3", title: "Token Amount Received", detail: "₹5,00,000 token verified for GC-BOK-2026-0094", time: "Yesterday", type: "DEAL" },
              { id: "act-4", title: "Property Approved", detail: "Shivalik Skyview 3 BHK listed live on marketplace", time: "2 days ago", type: "PROPERTY" },
            ]).map((act) => (
              <div
                key={act.id}
                className="p-3.5 rounded-xl border border-border bg-muted/40 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center shrink-0 mt-0.5">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-card-foreground">{act.title}</h4>
                      <Badge variant="secondary" className="text-[10px]">
                        {act.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{act.detail}</p>
                  </div>
                </div>
                <span className="text-[11px] text-muted-foreground shrink-0">{act.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Jump directly to key broker workflows</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="p-3.5 rounded-xl border border-border bg-muted/30 hover:border-[#A78BFA] hover:bg-secondary/50 transition flex flex-col items-start gap-2.5 group"
                >
                  <div className="w-8 h-8 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-semibold text-card-foreground group-hover:text-[#4F46E5] dark:group-hover:text-[#A78BFA]">
                    {action.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
