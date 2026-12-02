"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const BUYER_FAQS = [
  {
    q: "How does GarCity verify properties and GujRERA details?",
    a: "Every verified listing on GarCity undergoes document checks against GujRERA registration numbers, Index-II / title deed records, and developer/owner identity verification before receiving the Verified badge.",
  },
  {
    q: "Are there any brokerage charges on Zero Brokerage properties?",
    a: "No. Properties marked with the Zero Brokerage badge connect you directly with the builder or verified property owner, so you pay zero commission on site visits or final booking.",
  },
  {
    q: "How can I schedule a site visit or contact the seller?",
    a: "Click the Contact button on any property card or inside the property detail page, enter your preferred message, and submit. Your visit request is tracked in My Bookings & Milestones.",
  },
  {
    q: "Can I compare multiple properties and calculate Gujarat stamp duty?",
    a: "Yes. Open Compare & EMI from the filter bar or Buyer Tools to compare up to 3 properties side-by-side along with Gujarat stamp duty, registration charges, and monthly EMI estimates.",
  },
  {
    q: "What if I face an issue with a listing or booking milestone?",
    a: "You can raise a formal ticket anytime through the Dispute & Grievance Desk in your Buyer Tools or Profile drawer. GarCity's resolution team tracks every case with status updates.",
  },
];

export default function BuyerFaqSection() {
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  return (
    <section aria-labelledby="buyer-faq-heading">
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 mb-3.5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="buyer-faq-heading"
                className="text-base sm:text-lg font-bold text-card-foreground"
              >
                Frequently Asked Questions
              </h2>
              <p className="text-xs text-muted-foreground">
                Everything you need to know about buying or renting on GarCity
              </p>
            </div>
          </div>
          <Badge variant="outline" className="w-fit text-[10px]">
            Gujarat Buyer Guide
          </Badge>
        </div>

        <div className="divide-y divide-border">
          {BUYER_FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={item.q} className="py-2.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left py-1.5 cursor-pointer group"
                >
                  <span className="text-xs sm:text-sm font-semibold text-card-foreground group-hover:text-[#4F46E5] dark:group-hover:text-[#A78BFA] transition-colors">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#4F46E5] dark:text-[#A78BFA]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-xs text-muted-foreground leading-relaxed pt-1 pb-1 pr-6">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
