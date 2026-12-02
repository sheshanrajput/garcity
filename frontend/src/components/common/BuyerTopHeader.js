"use client";

import Link from "next/link";
import {
  Home,
  ArrowLeft,
  Sun,
  Moon,
  MapPin,
  Layers,
  Receipt,
  ShieldCheck,
  User,
} from "lucide-react";
import { useTheme } from "@/components/common/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import GarCityLogo from "./GarCityLogo";

export default function BuyerTopHeader({ city = "Ahmedabad", backHref = "/dashboard/buyer", backLabel = "Back to Listings" }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border shadow-xs transition-colors">
      <div className="max-w-auto mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/dashboard/buyer">
            <GarCityLogo />
          </Link>

          <Badge variant="secondary" className="hidden sm:inline-flex gap-1">
            <MapPin className="w-3 h-3 text-[#4F46E5] dark:text-[#A78BFA]" />
            <span>{city}</span>
          </Badge>
        </div>

        <nav className="hidden md:flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/marketplace/compare">
              <Layers className="w-3.5 h-3.5" />
              <span>Compare & EMI</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/buyer/bookings">
              <Receipt className="w-3.5 h-3.5" />
              <span>Bookings</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/buyer/complaints">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Dispute Desk</span>
            </Link>
          </Button>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-[#A78BFA]" />
            ) : (
              <Moon className="w-4 h-4 text-[#334155]" />
            )}
          </Button>

          <Button variant="ghost" size="sm" asChild>
            <Link href={backHref}>
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{backLabel}</span>
            </Link>
          </Button>

          <Button variant="outline" size="sm" className="hidden sm:inline-flex" asChild>
            <Link href="/dashboard/seller/properties/create">
              <span>Post property</span>
              <Badge variant="default" className="text-[9px] px-1.5 py-0">
                FREE
              </Badge>
            </Link>
          </Button>

          <Button variant="secondary" size="icon" asChild title="My Profile">
            <Link href="/dashboard/buyer/profile">
              <User className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
