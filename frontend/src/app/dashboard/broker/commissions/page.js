"use client";

import { useEffect, useState } from "react";
import { Download, IndianRupee, Calculator } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

export default function BrokerCommissionsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Interactive Commission Calculator
  const [calcMode, setCalcMode] = useState("PERCENTAGE"); // PERCENTAGE | FIXED
  const [calcDealValue, setCalcDealValue] = useState("15000000");
  const [calcPct, setCalcPct] = useState("2.0");
  const [calcFixed, setCalcFixed] = useState("250000");

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    fetchCommissions();
  }, [backendUrl]);

  async function fetchCommissions() {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/broker/commissions`, { headers });
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      } else {
        setData({
          summary: {
            totalEarned: 860000,
            pendingClearance: 196000,
            totalDeals: 3,
            standardRate: "2.0%",
          },
          ledger: [
            {
              bookingId: "b-1",
              bookingReference: "GC-BOK-2026-0081",
              dealDate: new Date(Date.now() - 86400000 * 5).toISOString(),
              propertyTitle: "4 BHK Ultra Luxury Penthouse",
              dealAmount: 24500000,
              commissionAmount: 490000,
              commissionType: "2.0%",
              payoutStatus: "CLEARED",
              buyerName: "Aarav Shah",
            },
            {
              bookingId: "b-2",
              bookingReference: "GC-BOK-2026-0094",
              dealDate: new Date().toISOString(),
              propertyTitle: "Modern 3 BHK High-Rise Apartment",
              dealAmount: 9800000,
              commissionAmount: 196000,
              commissionType: "2.0%",
              payoutStatus: "PENDING",
              buyerName: "Neha Patel",
            },
            {
              bookingId: "b-3",
              bookingReference: "GC-BOK-2026-0062",
              dealDate: new Date(Date.now() - 86400000 * 14).toISOString(),
              propertyTitle: "Suvas Ananta 4 BHK Villa",
              dealAmount: 18500000,
              commissionAmount: 370000,
              commissionType: "2.0%",
              payoutStatus: "CLEARED",
              buyerName: "Rohan Desai",
            },
          ],
        });
      }
    } catch (err) {
      console.error("Failed to load commissions:", err);
    } finally {
      setLoading(false);
    }
  }

  function formatPrice(val) {
    if (!val) return "₹0";
    const num = Number(val);
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
    return `₹${num.toLocaleString("en-IN")}`;
  }

  const s = data?.summary;
  const ledger = data?.ledger || [];
  const totalCommission = (s?.totalEarned || 0) + (s?.pendingClearance || 0);

  const calculatedFee =
    calcMode === "PERCENTAGE"
      ? Math.round((Number(calcDealValue) || 0) * ((Number(calcPct) || 0) / 100))
      : Number(calcFixed) || 0;

  const handleDownloadCSV = () => {
    const header = "Booking Ref,Property,Client,Deal Value,Commission,Status,Date\n";
    const rows = ledger
      .map(
        (r) =>
          `"${r.bookingReference}","${r.propertyTitle}","${r.buyerName}",${r.dealAmount},${r.commissionAmount},"${r.payoutStatus}","${r.dealDate}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `broker_commission_statement_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout
      role="BROKER"
      title="Commission Management"
      subtitle="Track total, pending, and received commissions, calculate percentage or fixed fees, and download statements"
    >
      {/* Commission Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="border-l-4 border-l-[#4F46E5]">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
              Total Commission
            </span>
            <span className="text-2xl font-bold text-card-foreground tabular-nums">
              {formatPrice(totalCommission)}
            </span>
            <span className="text-xs text-muted-foreground block mt-1">Across {s?.totalDeals ?? ledger.length} closed deals</span>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-[#A78BFA]">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
              Received Commission
            </span>
            <span className="text-2xl font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
              {formatPrice(s?.totalEarned)}
            </span>
            <span className="text-xs text-muted-foreground block mt-1">Credited to bank</span>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-[#334155] dark:border-l-[#A78BFA]">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
              Pending Commission
            </span>
            <span className="text-2xl font-bold text-card-foreground tabular-nums">
              {formatPrice(s?.pendingClearance)}
            </span>
            <span className="text-xs text-muted-foreground block mt-1">Awaiting deed registration</span>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-[#4F46E5]">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
              Standard Rate
            </span>
            <span className="text-2xl font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
              {s?.standardRate || "2.0%"}
            </span>
            <span className="text-xs text-muted-foreground block mt-1">GujRERA Verified Slab</span>
          </CardContent>
        </Card>
      </div>

      {/* Commission Calculator */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <CardTitle>Commission Calculator (Percentage & Fixed)</CardTitle>
              <CardDescription>Estimate brokerage payout before finalizing a deal</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <label className="text-xs font-semibold block mb-1.5">Commission Type</label>
              <select
                value={calcMode}
                onChange={(e) => setCalcMode(e.target.value)}
                className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Commission (INR)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1.5">Deal Amount (INR)</label>
              <Input
                type="number"
                value={calcDealValue}
                onChange={(e) => setCalcDealValue(e.target.value)}
              />
            </div>

            {calcMode === "PERCENTAGE" ? (
              <div>
                <label className="text-xs font-semibold block mb-1.5">Commission %</label>
                <Input
                  type="number"
                  step="0.1"
                  value={calcPct}
                  onChange={(e) => setCalcPct(e.target.value)}
                />
              </div>
            ) : (
              <div>
                <label className="text-xs font-semibold block mb-1.5">Fixed Fee (INR)</label>
                <Input
                  type="number"
                  value={calcFixed}
                  onChange={(e) => setCalcFixed(e.target.value)}
                />
              </div>
            )}

            <div className="p-3 rounded-xl bg-secondary/60 border border-[#A78BFA]/40">
              <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                Calculated Payout
              </span>
              <span className="text-lg font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                {formatPrice(calculatedFee)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ledger Table */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
          <div>
            <CardTitle>Deal-wise Commission History & Statements</CardTitle>
            <CardDescription>
              Verified payout records compliant with GujRERA norms
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button type="button" variant="outline" size="sm" onClick={handleDownloadCSV}>
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </Button>
            <Button type="button" variant="default" size="sm" onClick={() => window.print()}>
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </Button>
          </div>
        </CardHeader>

        {loading ? (
          <CardContent className="p-10 text-center text-muted-foreground text-sm">
            Loading commission ledger...
          </CardContent>
        ) : ledger.length === 0 ? (
          <CardContent className="p-12 text-center text-muted-foreground text-sm flex flex-col items-center gap-2">
            <IndianRupee className="w-6 h-6 text-[#4F46E5] dark:text-[#A78BFA]" />
            <span>No commission transactions recorded yet.</span>
          </CardContent>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking Ref</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Deal Value</TableHead>
                <TableHead>Brokerage</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Payment Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ledger.map((item, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-bold text-[#4F46E5] dark:text-[#A78BFA]">
                    {item.bookingReference}
                  </TableCell>
                  <TableCell className="font-semibold max-w-xs truncate">
                    {item.propertyTitle}
                  </TableCell>
                  <TableCell className="font-medium">{item.buyerName}</TableCell>
                  <TableCell className="font-semibold tabular-nums">
                    {formatPrice(item.dealAmount)}
                  </TableCell>
                  <TableCell className="font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                    {formatPrice(item.commissionAmount)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(item.dealDate).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.payoutStatus === "CLEARED" ? "default" : "secondary"}>
                      {item.payoutStatus}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </DashboardLayout>
  );
}
