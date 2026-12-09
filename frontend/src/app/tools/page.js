"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Landmark,
  Calculator,
  Home,
  Receipt,
  CreditCard,
  CheckCircle2,
  Printer,
  ArrowRight,
  BadgeCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import BuyerTopHeader from "@/components/common/BuyerTopHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const BANK_OFFERS = [
  {
    id: "sbi",
    bank: "State Bank of India (SBI)",
    rate: 8.4,
    processingFee: "0.35% (Max ₹10,000)",
    maxTenure: "30 Years",
    special: "Zero Prepayment Penalty",
  },
  {
    id: "hdfc",
    bank: "HDFC Bank Home Loans",
    rate: 8.5,
    processingFee: "₹3,000 Flat",
    maxTenure: "30 Years",
    special: "Instant Digital Sanction",
  },
  {
    id: "icici",
    bank: "ICICI Bank",
    rate: 8.6,
    processingFee: "0.50%",
    maxTenure: "30 Years",
    special: "NRI & Salaried Fast-Track",
  },
  {
    id: "kotak",
    bank: "Kotak Mahindra Bank",
    rate: 8.55,
    processingFee: "₹5,000",
    maxTenure: "25 Years",
    special: "Women Borrower -0.05%",
  },
];

const LOCALITY_RATES = {
  "Bodakdev, Ahmedabad": { salePerSqFt: 8900, rentPerSqFt: 36 },
  "Sindhu Bhavan, Ahmedabad": { salePerSqFt: 9400, rentPerSqFt: 38 },
  "South Bopal, Ahmedabad": { salePerSqFt: 6200, rentPerSqFt: 24 },
  "Hathijan, Ahmedabad": { salePerSqFt: 4850, rentPerSqFt: 18 },
  "Dahegam, Gandhinagar": { salePerSqFt: 5400, rentPerSqFt: 20 },
  "Vesu, Surat": { salePerSqFt: 7100, rentPerSqFt: 27 },
  "Alkapuri, Vadodara": { salePerSqFt: 6400, rentPerSqFt: 25 },
};

function formatINR(num) {
  if (!Number.isFinite(num)) return "₹0";
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export default function GarCityEdgeToolsPage() {
  const [activeTab, setActiveTab] = useState("eligibility");
  const [toastMsg, setToastMsg] = useState(null);

  // Loan Eligibility & Affordability State
  const [monthlyIncome, setMonthlyIncome] = useState(185000);
  const [existingEmi, setExistingEmi] = useState(15000);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);
  const [downPayment, setDownPayment] = useState(2500000);
  const [selectedBank, setSelectedBank] = useState(null);

  // Property Valuation & Rent Calculator State
  const [valLocality, setValLocality] = useState("South Bopal, Ahmedabad");
  const [valAreaSqFt, setValAreaSqFt] = useState(1650);
  const [valAgeYears, setValAgeYears] = useState(2);
  const [valFurnishing, setValFurnishing] = useState("SEMI");

  // Rent Receipt Generator State
  const [receiptTenant, setReceiptTenant] = useState("Sheshan Rajput");
  const [receiptLandlord, setReceiptLandlord] = useState("Vikram Patel");
  const [receiptPan, setReceiptPan] = useState("ABCPV1234K");
  const [receiptAddress, setReceiptAddress] = useState("B-402, Shivalik Shilp, Bodakdev, Ahmedabad");
  const [receiptRent, setReceiptRent] = useState(32000);
  const [receiptMonth, setReceiptMonth] = useState("December 2026");

  // Pay Rent by Credit Card State
  const [payLandlordName, setPayLandlordName] = useState("Vikram Patel");
  const [payUpiOrAcc, setPayUpiOrAcc] = useState("vikram.patel@okaxis");
  const [payAmount, setPayAmount] = useState(32000);
  const [cardLast4, setCardLast4] = useState("4821");
  const [rentPaidReceipt, setRentPaidReceipt] = useState(null);

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  // Eligibility Calculation (FOIR = 55% of net monthly income)
  const eligibility = useMemo(() => {
    const maxAffordableEmi = Math.max(0, monthlyIncome * 0.55 - existingEmi);
    const r = interestRate / 12 / 100;
    const n = tenureYears * 12;
    const maxLoan =
      r > 0
        ? (maxAffordableEmi * (Math.pow(1 + r, n) - 1)) / (r * Math.pow(1 + r, n))
        : maxAffordableEmi * n;
    const maxPropertyBudget = maxLoan + downPayment;
    return { maxAffordableEmi, maxLoan, maxPropertyBudget };
  }, [monthlyIncome, existingEmi, interestRate, tenureYears, downPayment]);

  // Valuation & Rent Estimate
  const valuation = useMemo(() => {
    const base = LOCALITY_RATES[valLocality] || { salePerSqFt: 6500, rentPerSqFt: 25 };
    const ageFactor = Math.max(0.75, 1 - valAgeYears * 0.015);
    const furnishBonus = valFurnishing === "FURNISHED" ? 1.18 : valFurnishing === "SEMI" ? 1.08 : 1.0;

    const estCapital = valAreaSqFt * base.salePerSqFt * ageFactor * (valFurnishing === "FURNISHED" ? 1.05 : 1);
    const estMonthlyRent = valAreaSqFt * base.rentPerSqFt * furnishBonus;
    const annualYield = estCapital > 0 ? ((estMonthlyRent * 12) / estCapital) * 100 : 0;

    return {
      estCapital,
      minCapital: estCapital * 0.94,
      maxCapital: estCapital * 1.06,
      estMonthlyRent,
      annualYield,
      ratePerSqFt: Math.round(base.salePerSqFt * ageFactor),
    };
  }, [valLocality, valAreaSqFt, valAgeYears, valFurnishing]);

  const convenienceFee = Math.round(payAmount * 0.012);
  const totalCardCharge = payAmount + convenienceFee;

  const handlePayRent = (e) => {
    e.preventDefault();
    setRentPaidReceipt({
      txnId: `GC-RENT-${Date.now().toString().slice(-6)}`,
      landlord: payLandlordName,
      upi: payUpiOrAcc,
      amount: payAmount,
      fee: convenienceFee,
      total: totalCardCharge,
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    });
    notify("Rent payment processed and receipt generated.");
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans overflow-x-clip">
      <BuyerTopHeader city="Ahmedabad" />

      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Hero Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Badge variant="default" className="mb-2 gap-1">
              <Sparkles className="w-3 h-3" />
              <span>GarCity Edge • Financial &amp; Property Services</span>
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Home Loans, Valuations &amp; Rent Services
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Compare bank home loans, calculate affordability, estimate property &amp; rent values, generate HRA rent receipts, or pay rent by credit card.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="shrink-0 w-fit">
            <Link href="/marketplace/compare">
              <span>Compare &amp; EMI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>

        {toastMsg && (
          <div className="p-3.5 rounded-xl bg-secondary border border-[#A78BFA]/40 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
            <span>{toastMsg}</span>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1">
            <TabsList className="inline-flex w-max">
              <TabsTrigger value="eligibility">
                <Calculator className="w-3.5 h-3.5 mr-1.5" />
                Loan Eligibility &amp; Offers
              </TabsTrigger>
              <TabsTrigger value="valuation">
                <Home className="w-3.5 h-3.5 mr-1.5" />
                Property &amp; Rent Valuation
              </TabsTrigger>
              <TabsTrigger value="receipt">
                <Receipt className="w-3.5 h-3.5 mr-1.5" />
                Rent Receipt Generator
              </TabsTrigger>
              <TabsTrigger value="payrent">
                <CreditCard className="w-3.5 h-3.5 mr-1.5" />
                Pay Rent by Credit Card
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: LOAN ELIGIBILITY, AFFORDABILITY & BANK OFFERS */}
          <TabsContent value="eligibility" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle>Home Loan Affordability &amp; Eligibility Calculator</CardTitle>
                  <CardDescription>
                    Calculates your maximum eligible loan and total home-buying budget based on 55% FOIR
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">
                        Net Monthly Income (₹)
                      </label>
                      <Input
                        type="number"
                        value={monthlyIncome}
                        onChange={(e) => setMonthlyIncome(Number(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">
                        Existing Monthly EMIs (₹)
                      </label>
                      <Input
                        type="number"
                        value={existingEmi}
                        onChange={(e) => setExistingEmi(Number(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">
                        Interest Rate (% p.a.)
                      </label>
                      <Input
                        type="number"
                        step="0.05"
                        value={interestRate}
                        onChange={(e) => setInterestRate(Number(e.target.value) || 8.5)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">
                        Loan Tenure (Years)
                      </label>
                      <Input
                        type="number"
                        min={5}
                        max={30}
                        value={tenureYears}
                        onChange={(e) => setTenureYears(Number(e.target.value) || 20)}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold block mb-1.5">
                        Available Down Payment (₹)
                      </label>
                      <Input
                        type="number"
                        value={downPayment}
                        onChange={(e) => setDownPayment(Number(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-5 bg-secondary/40">
                <CardHeader>
                  <CardTitle className="text-base">Your Instant Eligibility Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-xl bg-card border border-border">
                    <div className="text-xs text-muted-foreground">Maximum Eligible Loan</div>
                    <div className="text-2xl font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums mt-0.5">
                      {formatINR(eligibility.maxLoan)}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-card border border-border">
                    <div className="text-xs text-muted-foreground">Recommended Property Budget</div>
                    <div className="text-xl font-bold tabular-nums mt-0.5">
                      {formatINR(eligibility.maxPropertyBudget)}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-card border border-border flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Safe Monthly EMI</span>
                    <span className="text-sm font-bold tabular-nums">
                      {formatINR(eligibility.maxAffordableEmi)} / mo
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Bank Offer Comparisons */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <span>Home Loan Offer Comparisons</span>
                </CardTitle>
                <CardDescription>
                  Compare live partner bank interest rates for your eligible loan of {formatINR(eligibility.maxLoan)}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {BANK_OFFERS.map((offer) => {
                  const r = offer.rate / 12 / 100;
                  const n = tenureYears * 12;
                  const estEmi =
                    (eligibility.maxLoan * r * Math.pow(1 + r, n)) /
                    (Math.pow(1 + r, n) - 1);
                  const isPicked = selectedBank === offer.id;
                  return (
                    <div
                      key={offer.id}
                      className={`p-4 rounded-2xl border transition flex flex-col justify-between gap-3 ${
                        isPicked
                          ? "border-[#4F46E5] dark:border-[#A78BFA] bg-secondary/40"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold">{offer.bank}</div>
                          <div className="text-[11px] text-muted-foreground mt-0.5">
                            Processing Fee: {offer.processingFee} &bull; Max {offer.maxTenure}
                          </div>
                        </div>
                        <Badge variant="default" className="tabular-nums">
                          {offer.rate.toFixed(2)}% p.a.
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div>
                          <div className="text-[10px] text-muted-foreground">Estimated EMI</div>
                          <div className="text-sm font-bold tabular-nums">
                            {formatINR(estEmi)} / mo
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant={isPicked ? "default" : "outline"}
                          onClick={() => {
                            setSelectedBank(offer.id);
                            notify(`Callback requested for ${offer.bank} home loan.`);
                          }}
                        >
                          {isPicked ? "Requested ✓" : "Check Offer"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: PROPERTY VALUATION & RENT VALUE CALCULATOR */}
          <TabsContent value="valuation">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle>Property &amp; Rent Value Calculator</CardTitle>
                  <CardDescription>
                    Estimate fair capital market value and monthly rental yield across Gujarat localities
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold block mb-1.5">Gujarat Locality</label>
                      <select
                        value={valLocality}
                        onChange={(e) => setValLocality(e.target.value)}
                        className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none"
                      >
                        {Object.keys(LOCALITY_RATES).map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">
                        Super Built-up Area (sq.ft)
                      </label>
                      <Input
                        type="number"
                        value={valAreaSqFt}
                        onChange={(e) => setValAreaSqFt(Number(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">
                        Property Age (Years)
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={40}
                        value={valAgeYears}
                        onChange={(e) => setValAgeYears(Number(e.target.value) || 0)}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold block mb-1.5">Furnishing Level</label>
                      <select
                        value={valFurnishing}
                        onChange={(e) => setValFurnishing(e.target.value)}
                        className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none"
                      >
                        <option value="UNFURNISHED">Unfurnished</option>
                        <option value="SEMI">Semi-Furnished</option>
                        <option value="FURNISHED">Fully Furnished</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-5 bg-secondary/40">
                <CardHeader>
                  <CardTitle className="text-base">Estimated Market &amp; Rental Value</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-xl bg-card border border-border">
                    <div className="text-xs text-muted-foreground">Indicative Property Value</div>
                    <div className="text-2xl font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums mt-0.5">
                      {formatINR(valuation.estCapital)}
                    </div>
                    <div className="text-[11px] text-muted-foreground mt-1 tabular-nums">
                      Range: {formatINR(valuation.minCapital)} – {formatINR(valuation.maxCapital)} (₹
                      {valuation.ratePerSqFt.toLocaleString("en-IN")}/sq.ft)
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-card border border-border">
                    <div className="text-xs text-muted-foreground">Estimated Monthly Rent</div>
                    <div className="text-xl font-bold tabular-nums mt-0.5">
                      {formatINR(valuation.estMonthlyRent)} / month
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-card border border-border flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Gross Rental Yield</span>
                    <Badge variant="secondary" className="tabular-nums">
                      {valuation.annualYield.toFixed(2)}% p.a.
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 3: RENT RECEIPT GENERATOR */}
          <TabsContent value="receipt">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Card className="lg:col-span-6">
                <CardHeader>
                  <CardTitle>HRA Tax Rent Receipt Generator</CardTitle>
                  <CardDescription>
                    Generate instant monthly rent receipts for Income Tax HRA exemption claims
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold block mb-1">Tenant Name</label>
                      <Input value={receiptTenant} onChange={(e) => setReceiptTenant(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Landlord Name</label>
                      <Input value={receiptLandlord} onChange={(e) => setReceiptLandlord(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Landlord PAN</label>
                      <Input value={receiptPan} onChange={(e) => setReceiptPan(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1">Monthly Rent (₹)</label>
                      <Input
                        type="number"
                        value={receiptRent}
                        onChange={(e) => setReceiptRent(Number(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Receipt Period</label>
                    <Input value={receiptMonth} onChange={(e) => setReceiptMonth(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Rented Property Address</label>
                    <Input value={receiptAddress} onChange={(e) => setReceiptAddress(e.target.value)} />
                  </div>
                  <Button type="button" onClick={() => window.print()}>
                    <Printer className="w-4 h-4" />
                    <span>Print / Save PDF Receipt</span>
                  </Button>
                </CardContent>
              </Card>

              {/* Live Preview Card */}
              <Card className="lg:col-span-6 border-dashed">
                <CardHeader className="border-b border-border pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base">RENT RECEIPT ({receiptMonth})</CardTitle>
                      <CardDescription className="text-[11px]">Generated via GarCity Edge</CardDescription>
                    </div>
                    <Badge variant="outline">HRA Compliant</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-5 space-y-4 text-xs leading-relaxed">
                  <p>
                    Received with thanks from <strong>{receiptTenant}</strong> a sum of{" "}
                    <strong className="text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                      ₹{receiptRent.toLocaleString("en-IN")}
                    </strong>{" "}
                    towards monthly rent for the property located at{" "}
                    <strong>{receiptAddress}</strong> for the period <strong>{receiptMonth}</strong>.
                  </p>
                  <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-muted/40 border border-border">
                    <div>
                      <div className="text-[10px] text-muted-foreground uppercase">Landlord Name</div>
                      <div className="font-bold">{receiptLandlord}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted-foreground uppercase">Landlord PAN</div>
                      <div className="font-bold uppercase">{receiptPan}</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <BadgeCheck className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                      Revenue Stamp / Digital Record
                    </span>
                    <span>Authorised Signatory</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 4: PAY RENT BY CREDIT CARD */}
          <TabsContent value="payrent">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle>Pay Monthly Rent by Credit Card</CardTitle>
                  <CardDescription>
                    Earn card reward points while transferring rent directly to your landlord&apos;s bank or UPI
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePayRent} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold block mb-1.5">Landlord Name</label>
                        <Input
                          required
                          value={payLandlordName}
                          onChange={(e) => setPayLandlordName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold block mb-1.5">
                          Landlord UPI ID / Account
                        </label>
                        <Input
                          required
                          value={payUpiOrAcc}
                          onChange={(e) => setPayUpiOrAcc(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold block mb-1.5">Rent Amount (₹)</label>
                        <Input
                          required
                          type="number"
                          min={1000}
                          value={payAmount}
                          onChange={(e) => setPayAmount(Number(e.target.value) || 0)}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold block mb-1.5">
                          Credit Card (Last 4 Digits)
                        </label>
                        <Input
                          required
                          maxLength={4}
                          value={cardLast4}
                          onChange={(e) => setCardLast4(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Monthly Rent</span>
                        <span className="font-semibold tabular-nums">
                          ₹{payAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Convenience Fee (1.2%)</span>
                        <span className="font-semibold tabular-nums">
                          ₹{convenienceFee.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-border text-sm font-bold">
                        <span>Total Charge on Card •••• {cardLast4}</span>
                        <span className="text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                          ₹{totalCardCharge.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <Button type="submit" className="w-full sm:w-auto">
                      <CreditCard className="w-4 h-4" />
                      <span>Pay ₹{totalCardCharge.toLocaleString("en-IN")} Securely</span>
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="lg:col-span-5 bg-secondary/40">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Transfer Status &amp; Receipt</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {rentPaidReceipt ? (
                    <div className="p-4 rounded-xl bg-card border border-emerald-500/40 space-y-2.5 text-xs">
                      <div className="flex items-center gap-2 font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Rent Transferred Successfully</span>
                      </div>
                      <div className="text-muted-foreground">
                        Transaction ID: <strong className="text-foreground">{rentPaidReceipt.txnId}</strong>
                      </div>
                      <div className="text-muted-foreground">
                        Paid to: <strong className="text-foreground">{rentPaidReceipt.landlord}</strong> ({rentPaidReceipt.upi})
                      </div>
                      <div className="text-muted-foreground">
                        Total Charged: <strong className="text-foreground tabular-nums">₹{rentPaidReceipt.total.toLocaleString("en-IN")}</strong>
                      </div>
                      <div className="text-[11px] text-muted-foreground">Date: {rentPaidReceipt.date}</div>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground space-y-2">
                      <p>Instant NEFT/IMPS &amp; UPI settlement to landlord with 45-day interest-free credit window.</p>
                      <p>Auto-generates an HRA-ready digital rent receipt upon completion.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
