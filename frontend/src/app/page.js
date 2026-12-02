"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";

export default function Home() {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("garcity_user");
      if (stored) {
        try {
          setCurrentUser(JSON.parse(stored));
        } catch (e) {}
      }
    }
  }, []);

  const portals = [
    {
      role: "Super Admin",
      title: "Control Panel & Master Registry",
      desc: "Full system authority, approvals, users, audit logs, financials & reminder crons.",
      href: "/dashboard/super-admin",
      badge: "Full Access",
      badgeVariant: "royal",
      icon: "⚡",
      loginEmail: "admin@garcity.com",
    },
    {
      role: "Buyer",
      title: "Marketplace & Property Dossier",
      desc: "Browse listings, compare properties, shortlist, schedule walkthroughs & pay installments.",
      href: "/dashboard/buyer",
      badge: "Client Portal",
      badgeVariant: "default",
      icon: "🏡",
      loginEmail: "amit.buyer@garcity.com",
    },
    {
      role: "Seller",
      title: "Listing Management & Lead Hub",
      desc: "Create listings, track approval status, respond to inquiries & manage walkthrough slots.",
      href: "/dashboard/seller",
      badge: "Owner Portal",
      badgeVariant: "default",
      icon: "📑",
      loginEmail: "vikram.patel@garcity.com",
    },
    {
      role: "Broker",
      title: "Broker CRM & Deal Pipeline",
      desc: "Manage assigned leads, coordinate client site visits, track deals & commissions.",
      href: "/dashboard/broker",
      badge: "CRM Portal",
      badgeVariant: "default",
      icon: "💼",
      loginEmail: "rajesh.broker@garcity.com",
    },
    {
      role: "Developer",
      title: "Projects, Towers & Inventory",
      desc: "Register township developments, manage tower unit inventories & post construction updates.",
      href: "/dashboard/developer",
      badge: "Builder Portal",
      badgeVariant: "default",
      icon: "🏗️",
      loginEmail: "vikram.developer@garcity.com",
    },
    {
      role: "Legal Consultant",
      title: "Legal Advice & Title Clearance",
      desc: "Schedule legal consultations, review property deed titles & manage advisory retainers.",
      href: "/dashboard/legal-consultant",
      badge: "Legal Portal",
      badgeVariant: "neutral",
      icon: "⚖️",
      loginEmail: "rajesh.legal@garcity.com",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#334155] flex flex-col justify-between font-sans selection:bg-[#4F46E5] selection:text-white">
      {/* Universal Header with Navigation, Notifications & Sign In */}
      <Header />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Hero Section matching GarCity Brand Guide */}
        <div className="relative rounded-3xl bg-gradient-to-br from-[#F5F3FF] via-[#FAF8FF] to-white border border-[#A78BFA]/30 p-8 sm:p-12 mb-12 overflow-hidden shadow-sm">
          {/* Subtle decorative purple blob */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#A78BFA]/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

          <div className="relative z-10 max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-[#4F46E5] border border-[#A78BFA]/40 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[#4F46E5]"></span>
              <span>15. Royal Purple + White &bull; Elegant &bull; Distinctive &bull; Modern</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-[#334155] tracking-tight leading-tight">
              Find Your Place. <br />
              <span className="text-[#4F46E5]">Build Your Future.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#334155]/80 font-normal leading-relaxed max-w-2xl">
              Connecting buyers, sellers, brokers, developers, and legal consultants through one centralized, verified real estate platform.
            </p>

            {/* Action Buttons matching User's Button Style */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link href="/dashboard/buyer">
                <button
                  type="button"
                  className="rounded-full px-7 py-3.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold text-sm shadow-md shadow-[#4F46E5]/20 transition-all duration-200 cursor-pointer flex items-center gap-2"
                >
                  <span>Explore Properties</span>
                  <span className="text-base">→</span>
                </button>
              </Link>

              <Link href="/dashboard/super-admin">
                <button
                  type="button"
                  className="rounded-full px-7 py-3.5 bg-white hover:bg-[#F5F3FF] text-[#4F46E5] border border-[#4F46E5] font-semibold text-sm transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-xs"
                >
                  <span>⚡ Super Admin Panel</span>
                  <span className="text-base">→</span>
                </button>
              </Link>

              <Link href="/marketplace">
                <button
                  type="button"
                  className="rounded-full px-6 py-3.5 bg-transparent hover:bg-slate-100 text-[#334155] font-semibold text-sm transition-all duration-200 cursor-pointer"
                >
                  Search Gujarat Properties
                </button>
              </Link>
            </div>
          </div>

          {/* Banner Tagline Box matching Card */}
          <div className="mt-8 pt-6 border-t border-[#A78BFA]/20 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#334155]/70 gap-2">
            <div>
              <strong className="text-[#334155]">Your Dream Home.</strong>{" "}
              <span className="text-[#4F46E5] font-bold">Our Priority.</span>
            </div>
            <div className="font-medium text-slate-500">
              Verified Properties &bull; Suvas Ananta &bull; Kasindra, Ahmedabad &bull; Zero Brokerage
            </div>
          </div>
        </div>

        {/* 6 Role Dashboards Gateway */}
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-2">
            <div>
              <h2 className="text-2xl font-bold text-[#334155]">Role Dashboards &amp; Panels</h2>
              <p className="text-xs text-slate-500 mt-1">
                Click any card below to jump directly into that user panel.
              </p>
            </div>
            {currentUser && (
              <span className="text-xs text-[#334155] bg-[#F5F3FF] px-3 py-1.5 rounded-xl border border-[#A78BFA]/30 font-medium">
                Active Session: <strong className="text-[#4F46E5]">{currentUser.email}</strong> ({currentUser.role})
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {portals.map((item, idx) => (
              <Link key={idx} href={item.href} className="group block">
                <div className="p-6 h-full bg-white rounded-2xl border border-slate-200 hover:border-[#4F46E5] hover:shadow-lg hover:shadow-[#4F46E5]/5 transition duration-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-10 w-10 rounded-xl bg-[#F5F3FF] text-[#4F46E5] flex items-center justify-center font-bold text-lg group-hover:bg-[#4F46E5] group-hover:text-white transition">
                        {item.icon}
                      </div>
                      <Badge variant={item.badgeVariant} size="sm">
                        {item.badge}
                      </Badge>
                    </div>

                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
                      Role 0{idx + 1} &bull; {item.role}
                    </div>
                    <h3 className="font-bold text-base text-[#334155] mt-1 group-hover:text-[#4F46E5] transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed mt-2">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#4F46E5] group-hover:translate-x-1 transition duration-150 inline-flex items-center gap-1">
                      Enter {item.role} Portal →
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Seed: {item.loginEmail}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Access & Credentials Guide */}
        <div className="bg-[#FAF8FF] rounded-2xl border border-[#A78BFA]/30 p-6 shadow-xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-[#A78BFA]/20 gap-4 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#334155] uppercase tracking-wider flex items-center gap-2">
                <span>🔐</span> Pre-Seeded Accounts (Password: <code className="bg-white px-2 py-0.5 rounded border border-[#A78BFA]/30 font-mono text-xs text-[#4F46E5]">password123</code> or <code className="bg-white px-2 py-0.5 rounded border border-[#A78BFA]/30 font-mono text-xs text-[#4F46E5]">admin123</code>)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                You can authenticate with any of these pre-seeded roles via the Login page, or click any card above for instant portal navigation.
              </p>
            </div>
            <Link href="/auth/login">
              <button
                type="button"
                className="px-4 py-2 rounded-xl bg-white border border-[#4F46E5] text-[#4F46E5] hover:bg-[#F5F3FF] text-xs font-semibold transition cursor-pointer"
              >
                Go to Sign In →
              </button>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div className="p-3 bg-white rounded-xl border border-slate-200">
              <span className="font-bold text-[#4F46E5] block">Super Admin</span>
              <span className="text-[11px] text-[#334155] block mt-1 truncate">admin@garcity.com</span>
              <span className="text-[10px] text-slate-400 font-mono">admin123</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200">
              <span className="font-bold text-[#4F46E5] block">Buyer</span>
              <span className="text-[11px] text-[#334155] block mt-1 truncate">amit.buyer@garcity.com</span>
              <span className="text-[10px] text-slate-400 font-mono">password123</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200">
              <span className="font-bold text-[#4F46E5] block">Seller</span>
              <span className="text-[11px] text-[#334155] block mt-1 truncate">vikram.patel@garcity.com</span>
              <span className="text-[10px] text-slate-400 font-mono">password123</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200">
              <span className="font-bold text-[#4F46E5] block">Broker</span>
              <span className="text-[11px] text-[#334155] block mt-1 truncate">rajesh.broker@garcity.com</span>
              <span className="text-[10px] text-slate-400 font-mono">password123</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200">
              <span className="font-bold text-[#4F46E5] block">Developer</span>
              <span className="text-[11px] text-[#334155] block mt-1 truncate">vikram.developer@garcity.com</span>
              <span className="text-[10px] text-slate-400 font-mono">password123</span>
            </div>
            <div className="p-3 bg-white rounded-xl border border-slate-200">
              <span className="font-bold text-[#334155] block">Legal Consultant</span>
              <span className="text-[11px] text-[#334155] block mt-1 truncate">rajesh.legal@garcity.com</span>
              <span className="text-[10px] text-slate-400 font-mono">password123</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer strictly adhering to Royal Purple + Slate */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#334155]">GarCity</span>
            <span>&bull;</span>
            <span>GarCity Platform</span>
            <span>&bull;</span>
            <span className="text-[#4F46E5] font-semibold">Royal Purple + White Palette</span>
          </div>
          <div className="flex gap-4 font-semibold text-[#334155]">
            <Link href="/dashboard/buyer" className="hover:text-[#4F46E5]">Buyer Portal</Link>
            <Link href="/marketplace" className="hover:text-[#4F46E5]">Marketplace</Link>
            <Link href="/dashboard/super-admin" className="hover:text-[#4F46E5]">Admin Control</Link>
            <Link href="/auth/login" className="hover:text-[#4F46E5]">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
