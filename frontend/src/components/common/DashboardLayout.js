"use client";

import { useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { Menu, X } from "lucide-react";

export default function DashboardLayout({
  children,
  role = "BUYER",
  title,
  subtitle,
  actions,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans transition-colors">
      <Header />

      {/* Mobile Sidebar Bar */}
      <div className="md:hidden bg-card border-b border-border px-4 py-2.5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-foreground px-2.5 py-1.5 rounded-lg border border-border hover:bg-secondary hover:text-[#4F46E5] dark:hover:text-[#A78BFA] transition cursor-pointer"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
        </button>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4F46E5] dark:text-[#A78BFA]">
          {role.replace("_", " ")}
        </span>
      </div>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex">
            <Sidebar
              role={role}
              className="!top-0 !h-screen"
              onCloseMobile={() => setMobileOpen(false)}
            />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="ml-2 mt-3 h-8 w-8 rounded-full bg-card text-foreground border border-border flex items-center justify-center shadow-md cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex items-start">
        {/* Persistent Static & Collapsible Left Sidebar */}
        <Sidebar role={role} className="hidden md:flex shrink-0" />

        {/* Dashboard Main Workspace */}
        <main className="flex-1 min-w-0 bg-background p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-4rem)] transition-colors">
          {(title || actions) && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                {title && (
                  <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                    {title}
                  </h1>
                )}
                {subtitle && (
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    {subtitle}
                  </p>
                )}
              </div>
              {actions && <div className="flex items-center gap-2.5">{actions}</div>}
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
