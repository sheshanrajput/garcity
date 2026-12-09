"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  BarChart3,
  Newspaper,
  BookOpen,
  Ruler,
  ArrowRight,
  MapPin,
  Sparkles,
  Building2,
} from "lucide-react";
import BuyerTopHeader from "@/components/common/BuyerTopHeader";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CITY_INSIGHTS = {
  Ahmedabad: {
    avgRate: 6950,
    yoyGrowth: "+11.4%",
    activeInventory: "14,280 Listings",
    rentalYield: "3.8%",
    history: [
      { year: "2022", rate: 5300 },
      { year: "2023", rate: 5750 },
      { year: "2024", rate: 6240 },
      { year: "2025", rate: 6600 },
      { year: "2026", rate: 6950 },
    ],
    localities: [
      { name: "Sindhu Bhavan Road", avg: 9400, range: "₹7,800 – ₹12,500", yoy: "+14.2%", inventory: 640 },
      { name: "Bodakdev", avg: 8900, range: "₹7,400 – ₹11,800", yoy: "+12.1%", inventory: 890 },
      { name: "Ambawadi", avg: 9250, range: "₹7,900 – ₹11,200", yoy: "+9.8%", inventory: 410 },
      { name: "South Bopal", avg: 6200, range: "₹5,100 – ₹7,600", yoy: "+13.5%", inventory: 1920 },
      { name: "Shela", avg: 5650, range: "₹4,700 – ₹6,800", yoy: "+15.0%", inventory: 1540 },
      { name: "Hathijan", avg: 4850, range: "₹4,100 – ₹5,900", yoy: "+10.4%", inventory: 720 },
    ],
  },
  Gandhinagar: {
    avgRate: 5850,
    yoyGrowth: "+14.8%",
    activeInventory: "4,610 Listings",
    rentalYield: "4.1%",
    history: [
      { year: "2022", rate: 4100 },
      { year: "2023", rate: 4550 },
      { year: "2024", rate: 5090 },
      { year: "2025", rate: 5480 },
      { year: "2026", rate: 5850 },
    ],
    localities: [
      { name: "GIFT City Corridor", avg: 7800, range: "₹6,500 – ₹9,600", yoy: "+18.6%", inventory: 820 },
      { name: "Kudasan", avg: 5900, range: "₹4,900 – ₹7,100", yoy: "+13.2%", inventory: 1140 },
      { name: "Sargasan", avg: 5600, range: "₹4,600 – ₹6,700", yoy: "+12.0%", inventory: 960 },
      { name: "Dahegam Highway", avg: 5400, range: "₹4,300 – ₹6,500", yoy: "+11.5%", inventory: 480 },
    ],
  },
  Surat: {
    avgRate: 6300,
    yoyGrowth: "+9.6%",
    activeInventory: "8,940 Listings",
    rentalYield: "3.9%",
    history: [
      { year: "2022", rate: 4950 },
      { year: "2023", rate: 5300 },
      { year: "2024", rate: 5750 },
      { year: "2025", rate: 6050 },
      { year: "2026", rate: 6300 },
    ],
    localities: [
      { name: "Vesu", avg: 7100, range: "₹5,900 – ₹9,200", yoy: "+11.4%", inventory: 1320 },
      { name: "Adajan", avg: 6100, range: "₹5,000 – ₹7,500", yoy: "+8.9%", inventory: 980 },
      { name: "Pal", avg: 5800, range: "₹4,800 – ₹6,900", yoy: "+9.5%", inventory: 1100 },
    ],
  },
};

const REAL_ESTATE_NEWS = [
  {
    id: "news-1",
    tag: "Infrastructure",
    date: "Dec 2026",
    title: "Ahmedabad-Gandhinagar Metro Phase-2 Spurs 14% Demand Along GIFT City & Kudasan",
    summary:
      "Improved rapid transit connectivity has accelerated end-user and NRI enquiries for 3 BHK apartments and plotted developments.",
  },
  {
    id: "news-2",
    tag: "Policy & Tax",
    date: "Nov 2026",
    title: "Gujarat Stamp Duty Rebate Guide for Women Co-Owners in 2026–27",
    summary:
      "Registering residential property in a woman's name or joint ownership continues to offer substantial registration fee relief across Gujarat.",
  },
  {
    id: "news-3",
    tag: "Market Research",
    date: "Nov 2026",
    title: "West Ahmedabad Leads Luxury Villa & Penthouse Absorption in Q4",
    summary:
      "Sindhu Bhavan Road, Bodakdev, and Shela recorded the highest quarterly absorption in the ₹1.5 Cr+ housing segment.",
  },
];

const BUYER_GUIDES = [
  {
    title: "Complete GujRERA Verification Checklist",
    points: [
      "Verify project RERA registration ID on gujrera.gujarat.gov.in",
      "Check approved RERA carpet area vs super built-up area",
      "Review quarterly construction progress & completion timeline",
    ],
  },
  {
    title: "Property Tax & Stamp Duty in Gujarat",
    points: [
      "Standard Gujarat Stamp Duty is 4.9% of consideration/Jantri value",
      "Registration fee is 1% for male buyers and 0% for female sole/first-listed owners",
      "AMC / GMC annual property tax depends on carpet area & zone factor",
    ],
  },
  {
    title: "30-Year Title & Index-II Due Diligence",
    points: [
      "Obtain 30-year Non-Encumbrance Certificate (NEC) & 7/12 extract",
      "Confirm NA (Non-Agricultural) & AUDA/GUDA plan sanction",
      "Verify Builder BU Permission & Occupancy Certificate for ready homes",
    ],
  },
];

const AREA_UNITS_IN_SQFT = {
  sqft: 1,
  sqyd: 9,
  sqm: 10.7639,
  vigha: 17424, // Gujarat standard (16 Guntha / ~1,936 sq.yd)
  acre: 43560,
  hectare: 107639,
};

export default function InsightsPage() {
  const [city, setCity] = useState("Ahmedabad");
  const [unitValue, setUnitValue] = useState(1000);
  const [fromUnit, setFromUnit] = useState("sqft");

  const data = CITY_INSIGHTS[city] || CITY_INSIGHTS.Ahmedabad;
  const maxTrendRate = Math.max(...data.history.map((h) => h.rate));

  const conversions = useMemo(() => {
    const sqftTotal = (Number(unitValue) || 0) * (AREA_UNITS_IN_SQFT[fromUnit] || 1);
    return {
      sqft: sqftTotal,
      sqyd: sqftTotal / AREA_UNITS_IN_SQFT.sqyd,
      sqm: sqftTotal / AREA_UNITS_IN_SQFT.sqm,
      vigha: sqftTotal / AREA_UNITS_IN_SQFT.vigha,
      acre: sqftTotal / AREA_UNITS_IN_SQFT.acre,
      hectare: sqftTotal / AREA_UNITS_IN_SQFT.hectare,
    };
  }, [unitValue, fromUnit]);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans overflow-x-clip">
      <BuyerTopHeader city={city} />

      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Badge variant="default" className="mb-2 gap-1">
              <Sparkles className="w-3 h-3" />
              <span>GarCity Insights • Market Intelligence</span>
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Gujarat Property Price Trends, News &amp; Guides
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Data-driven locality price/sq.ft benchmarks, 5-year YoY appreciation charts, buying guides, and land measurement tools.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="w-fit shrink-0">
            <Link href="/tools">
              <span>Loan &amp; Valuation Tools</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>

        {/* City Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {Object.keys(CITY_INSIGHTS).map((c) => (
            <Button
              key={c}
              type="button"
              size="sm"
              variant={city === c ? "default" : "outline"}
              onClick={() => setCity(c)}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{c}</span>
            </Button>
          ))}
        </div>

        {/* City KPI Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-[11px] text-muted-foreground">Avg. Price / sq.ft</div>
              <div className="text-xl font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums mt-1">
                ₹{data.avgRate.toLocaleString("en-IN")}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-[11px] text-muted-foreground">YoY Price Growth</div>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
                {data.yoyGrowth}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-[11px] text-muted-foreground">Active City Inventory</div>
              <div className="text-xl font-bold tabular-nums mt-1">{data.activeInventory}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-[11px] text-muted-foreground">Avg. Rental Yield</div>
              <div className="text-xl font-bold tabular-nums mt-1">{data.rentalYield}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="trends" className="space-y-6">
          <div className="w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1">
            <TabsList className="inline-flex w-max">
              <TabsTrigger value="trends">
                <TrendingUp className="w-3.5 h-3.5 mr-1.5" />
                Price Trends &amp; Rates
              </TabsTrigger>
              <TabsTrigger value="news">
                <Newspaper className="w-3.5 h-3.5 mr-1.5" />
                News &amp; Research
              </TabsTrigger>
              <TabsTrigger value="guides">
                <BookOpen className="w-3.5 h-3.5 mr-1.5" />
                Buying &amp; Tax Guides
              </TabsTrigger>
              <TabsTrigger value="converter">
                <Ruler className="w-3.5 h-3.5 mr-1.5" />
                Measurement Converter
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: PRICE TRENDS & LOCALITY RATES */}
          <TabsContent value="trends" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#4F46E5] dark:text-[#A78BFA]" />
                  <span>5-Year {city} Price Trend (₹ / sq.ft)</span>
                </CardTitle>
                <CardDescription>
                  Historical year-on-year weighted average residential rate appreciation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-3 items-end h-44 pt-4">
                  {data.history.map((item) => {
                    const pct = Math.round((item.rate / maxTrendRate) * 100);
                    return (
                      <div key={item.year} className="flex flex-col items-center gap-2 h-full justify-end">
                        <span className="text-[11px] font-bold tabular-nums">
                          ₹{item.rate.toLocaleString("en-IN")}
                        </span>
                        <div className="w-full max-w-[56px] bg-secondary rounded-t-xl overflow-hidden flex items-end h-28">
                          <div
                            className="w-full bg-[#4F46E5] dark:bg-[#A78BFA] rounded-t-xl transition-all duration-500"
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-muted-foreground">{item.year}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Locality Price Range &amp; Rate Comparison — {city}</CardTitle>
                <CardDescription>
                  Compare average price per sq.ft, price range, YoY growth, and available inventory
                </CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border text-muted-foreground">
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold">Locality</th>
                      <th className="py-2.5 px-4 font-semibold">Avg. Rate / sq.ft</th>
                      <th className="py-2.5 px-4 font-semibold">Price Range / sq.ft</th>
                      <th className="py-2.5 px-4 font-semibold">YoY Trend</th>
                      <th className="py-2.5 pl-4 font-semibold text-right">Inventory</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.localities.map((loc) => (
                      <tr key={loc.name} className="hover:bg-muted/40">
                        <td className="py-3 pr-4 font-bold">{loc.name}</td>
                        <td className="py-3 px-4 font-bold text-[#4F46E5] dark:text-[#A78BFA] tabular-nums">
                          ₹{loc.avg.toLocaleString("en-IN")}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground tabular-nums">{loc.range}</td>
                        <td className="py-3 px-4">
                          <Badge variant="secondary" className="text-emerald-600 dark:text-emerald-400">
                            {loc.yoy}
                          </Badge>
                        </td>
                        <td className="py-3 pl-4 text-right tabular-nums font-medium">
                          {loc.inventory.toLocaleString("en-IN")} units
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: NEWS & RESEARCH */}
          <TabsContent value="news" className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {REAL_ESTATE_NEWS.map((item) => (
              <Card key={item.id} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <Badge variant="secondary">{item.tag}</Badge>
                    <span className="text-[11px] text-muted-foreground">{item.date}</span>
                  </div>
                  <CardTitle className="text-base leading-snug">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.summary}</p>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* TAB 3: BUYING & TAX GUIDES */}
          <TabsContent value="guides" className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BUYER_GUIDES.map((g) => (
              <Card key={g.title}>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA] shrink-0" />
                    <span>{g.title}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-xs text-muted-foreground list-disc pl-4">
                    {g.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* TAB 4: MEASUREMENT CONVERTER */}
          <TabsContent value="converter">
            <Card>
              <CardHeader>
                <CardTitle>Gujarat Real Estate Area &amp; Land Measurement Converter</CardTitle>
                <CardDescription>
                  Convert between Square Feet, Var (Sq. Yards), Square Meters, Gujarat Vigha, Acres, and Hectares
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Enter Value</label>
                    <Input
                      type="number"
                      min={0}
                      value={unitValue}
                      onChange={(e) => setUnitValue(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1.5">Input Unit</label>
                    <select
                      value={fromUnit}
                      onChange={(e) => setFromUnit(e.target.value)}
                      className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none"
                    >
                      <option value="sqft">Square Feet (sq.ft)</option>
                      <option value="sqyd">Square Yards / Var (sq.yd)</option>
                      <option value="sqm">Square Meters (sq.m)</option>
                      <option value="vigha">Vigha (Gujarat Standard)</option>
                      <option value="acre">Acre</option>
                      <option value="hectare">Hectare</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    { label: "Sq. Feet", val: conversions.sqft.toFixed(2) },
                    { label: "Var / Sq. Yd", val: conversions.sqyd.toFixed(2) },
                    { label: "Sq. Meters", val: conversions.sqm.toFixed(2) },
                    { label: "Gujarat Vigha", val: conversions.vigha.toFixed(4) },
                    { label: "Acres", val: conversions.acre.toFixed(4) },
                    { label: "Hectares", val: conversions.hectare.toFixed(4) },
                  ].map((box) => (
                    <div key={box.label} className="p-3.5 rounded-xl bg-muted/40 border border-border">
                      <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                        {box.label}
                      </div>
                      <div className="text-sm font-bold tabular-nums mt-1">{box.val}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
