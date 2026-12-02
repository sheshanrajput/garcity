"use client";

import { useState } from "react";
import {
  CreditCard,
  CheckCircle2,
  Sparkles,
  Download,
  RefreshCw,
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

const PLANS = [
  {
    id: "STARTER",
    name: "Starter Broker",
    price: "₹1,999 / mo",
    listingLimit: 10,
    featuredLimit: 2,
    leadLimit: 25,
    features: ["10 Active Listings", "2 Featured Slots", "25 Leads / month", "Standard CRM"],
  },
  {
    id: "PRO",
    name: "Pro Agency Plan",
    price: "₹4,999 / mo",
    listingLimit: 50,
    featuredLimit: 10,
    leadLimit: 150,
    features: ["50 Active Listings", "10 Featured Slots", "150 Leads / month", "Automated Matching & QR Brochures"],
  },
  {
    id: "ENTERPRISE",
    name: "Enterprise Brokerage",
    price: "₹9,999 / mo",
    listingLimit: 250,
    featuredLimit: 35,
    leadLimit: 1000,
    features: ["250 Active Listings", "35 Featured Slots", "Unlimited Lead Access", "Multi-Agent Team & API Export"],
  },
];

const PAYMENT_HISTORY = [
  { invoice: "INV-2026-1102", plan: "Pro Agency Plan", amount: "₹4,999", date: "01 Nov 2026", status: "PAID" },
  { invoice: "INV-2026-1002", plan: "Pro Agency Plan", amount: "₹4,999", date: "01 Oct 2026", status: "PAID" },
  { invoice: "INV-2026-0901", plan: "Starter Broker", amount: "₹1,999", date: "01 Sep 2026", status: "PAID" },
];

export default function BrokerSubscriptionPage() {
  const [currentPlanId, setCurrentPlanId] = useState("PRO");
  const [toastMsg, setToastMsg] = useState(null);

  const activePlan = PLANS.find((p) => p.id === currentPlanId) || PLANS[1];

  const handleSelectPlan = (plan) => {
    setCurrentPlanId(plan.id);
    setToastMsg(`Subscription updated to ${plan.name} (${plan.price}).`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <DashboardLayout
      role="BROKER"
      title="Subscription & Plans"
      subtitle="Manage your active plan, listing & lead quotas, renewals, payment history, and GST invoices"
      actions={
        <Button
          size="sm"
          onClick={() => {
            setToastMsg(`Renewed ${activePlan.name} for another 30 days.`);
            setTimeout(() => setToastMsg(null), 3000);
          }}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Renew Current Plan</span>
        </Button>
      }
    >
      {toastMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-secondary border border-[#A78BFA]/40 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Current Subscription & Usage Limits */}
      <Card className="mb-6">
        <CardHeader className="flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <CardTitle>Current Subscription: {activePlan.name}</CardTitle>
              <CardDescription>Next billing date: 01 Dec 2026 &bull; Auto-renewal enabled</CardDescription>
            </div>
          </div>
          <Badge variant="default">ACTIVE</Badge>
        </CardHeader>

        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>Property Listing Limit</span>
              <span>18 / {activePlan.listingLimit}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${Math.min(100, (18 / activePlan.listingLimit) * 100)}%` }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>Featured Listing Limit</span>
              <span>3 / {activePlan.featuredLimit}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${Math.min(100, (3 / activePlan.featuredLimit) * 100)}%` }}
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>Monthly Lead Access Limit</span>
              <span>24 / {activePlan.leadLimit}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: `${Math.min(100, (24 / activePlan.leadLimit) * 100)}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Plans */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === currentPlanId;
          return (
            <Card
              key={plan.id}
              className={isCurrent ? "border-[#4F46E5] dark:border-[#A78BFA]" : ""}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{plan.name}</CardTitle>
                  {isCurrent && (
                    <Badge variant="default">
                      <Sparkles className="w-3 h-3" />
                      <span>Current</span>
                    </Badge>
                  )}
                </div>
                <div className="text-2xl font-bold text-[#4F46E5] dark:text-[#A78BFA] pt-1">
                  {plan.price}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2 text-xs text-muted-foreground">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA] shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={isCurrent ? "outline" : "default"}
                  disabled={isCurrent}
                  onClick={() => handleSelectPlan(plan)}
                >
                  {isCurrent ? "Active Plan" : "Upgrade / Switch Plan"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Payment History & Invoices */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle>Subscription & Payment History</CardTitle>
          <CardDescription>Downloadable GST invoices for your brokerage billing</CardDescription>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice No.</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Billing Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Invoice</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PAYMENT_HISTORY.map((inv) => (
              <TableRow key={inv.invoice}>
                <TableCell className="font-bold text-[#4F46E5] dark:text-[#A78BFA]">
                  {inv.invoice}
                </TableCell>
                <TableCell className="font-semibold">{inv.plan}</TableCell>
                <TableCell className="font-semibold tabular-nums">{inv.amount}</TableCell>
                <TableCell className="text-muted-foreground">{inv.date}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{inv.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" onClick={() => window.print()}>
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </DashboardLayout>
  );
}
