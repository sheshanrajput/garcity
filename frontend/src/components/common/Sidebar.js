"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Users,
  CheckCircle2,
  Building2,
  Layers,
  MapPin,
  MessageSquare,
  CalendarCheck,
  Receipt,
  BellRing,
  ShieldAlert,
  BarChart3,
  FileSearch,
  Search,
  Scale,
  Heart,
  Calendar,
  Briefcase,
  PlusCircle,
  Home,
  Handshake,
  Wallet,
  Hammer,
  FolderKanban,
  FileCheck2,
  Bell,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  ChevronRight,
  Radio,
  Sparkles,
  Megaphone,
  Crown,
  Settings,
  Contact,
} from "lucide-react";

const BROKER_GROUPS = [
  {
    id: "OVERVIEW",
    label: "OVERVIEW",
    items: [
      { label: "Dashboard", href: "/dashboard/broker", icon: LayoutGrid },
    ],
  },
  {
    id: "PROPERTY",
    label: "PROPERTY",
    items: [
      { label: "My Properties", href: "/dashboard/broker/properties", icon: Home },
      { label: "Add Property", href: "/dashboard/broker/post-property", icon: PlusCircle },
      { label: "Property Matching", href: "/dashboard/broker/matching", icon: Sparkles },
    ],
  },
  {
    id: "CRM",
    label: "CRM",
    items: [
      { label: "Leads", href: "/dashboard/broker/leads", icon: Users },
      { label: "Customers", href: "/dashboard/broker/customers", icon: Contact },
      { label: "Site Visits", href: "/dashboard/broker/site-visits", icon: Calendar },
    ],
  },
  {
    id: "BUSINESS",
    label: "BUSINESS",
    items: [
      { label: "Deals & Negotiations", href: "/dashboard/broker/deals", icon: Handshake },
      { label: "Commission Management", href: "/dashboard/broker/commissions", icon: Wallet },
    ],
  },
  {
    id: "GROWTH",
    label: "GROWTH",
    items: [
      { label: "Marketing & Sharing", href: "/dashboard/broker/marketing", icon: Megaphone },
      { label: "Subscription & Plans", href: "/dashboard/broker/subscription", icon: Crown },
      { label: "Reports & Analytics", href: "/dashboard/broker/reports", icon: BarChart3 },
    ],
  },
  {
    id: "ACCOUNT",
    label: "ACCOUNT",
    items: [
      { label: "Notifications", href: "/notifications", icon: Bell },
      { label: "Documents & Verification", href: "/dashboard/broker/documents", icon: FileCheck2 },
      { label: "Profile & Settings", href: "/dashboard/broker/settings", icon: Settings },
    ],
  },
];

const ROLE_NAV_ITEMS = {
  SUPER_ADMIN: [
    { label: "Overview", href: "/dashboard/super-admin", icon: LayoutGrid },
    { label: "User Management", href: "/dashboard/super-admin/users", icon: Users },
    { label: "Approvals", href: "/dashboard/super-admin/approvals", icon: CheckCircle2 },
    { label: "Properties", href: "/dashboard/super-admin/properties", icon: Home },
    { label: "Projects", href: "/dashboard/super-admin/projects", icon: Building2 },
    { label: "Categories & Locations", href: "/dashboard/super-admin/categories", icon: MapPin },
    { label: "Enquiries & Leads", href: "/dashboard/super-admin/enquiries", icon: MessageSquare },
    { label: "Site Visits", href: "/dashboard/super-admin/site-visits", icon: CalendarCheck },
    { label: "Transactions", href: "/dashboard/super-admin/transactions", icon: Receipt },
    { label: "Alerts & Reminders", href: "/dashboard/super-admin/reminders", icon: BellRing },
    { label: "Grievances & Disputes", href: "/dashboard/super-admin/complaints", icon: ShieldAlert },
    { label: "Analytics & Reports", href: "/dashboard/super-admin/analytics", icon: BarChart3 },
    { label: "Audit Logs", href: "/dashboard/super-admin/audit-logs", icon: FileSearch },
  ],
  BUYER: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutGrid },
    { label: "Search Properties", href: "/marketplace", icon: Search },
    { label: "Compare & Calculators", href: "/marketplace/compare", icon: Layers },
    { label: "Shortlisted", href: "/dashboard/buyer/shortlists", icon: Heart },
    { label: "Enquiries", href: "/dashboard/buyer/enquiries", icon: MessageSquare },
    { label: "Site Visits", href: "/dashboard/buyer/site-visits", icon: CalendarCheck },
    { label: "Legal Consultations", href: "/dashboard/buyer/consultations", icon: Scale },
    { label: "Bookings", href: "/dashboard/buyer/bookings", icon: Receipt },
    { label: "Disputes & Grievances", href: "/dashboard/buyer/complaints", icon: ShieldAlert },
  ],
  SELLER: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutGrid },
    { label: "My Listings", href: "/dashboard/seller/properties", icon: Home },
    { label: "Add Property", href: "/dashboard/seller/properties/create", icon: PlusCircle },
    { label: "Enquiries", href: "/dashboard/seller/enquiries", icon: MessageSquare },
    { label: "Site Visit Requests", href: "/dashboard/seller/site-visits", icon: CalendarCheck },
  ],
  DEVELOPER: [
    { label: "Projects Overview", href: "/dashboard/developer", icon: LayoutGrid },
    { label: "Projects & Towers", href: "/dashboard/developer/projects", icon: Building2 },
    { label: "Inventory & Units", href: "/dashboard/developer/inventory", icon: FolderKanban },
    { label: "Construction Updates", href: "/dashboard/developer/updates", icon: Hammer },
    { label: "Project Enquiries", href: "/dashboard/developer/enquiries", icon: MessageSquare },
  ],
  LEGAL_CONSULTANT: [
    { label: "Consultations", href: "/dashboard/legal-consultant", icon: Scale },
    { label: "Appointment Calendar", href: "/dashboard/legal-consultant/appointments", icon: CalendarCheck },
    { label: "Document Reviews", href: "/dashboard/legal-consultant/documents", icon: FileCheck2 },
    { label: "Fee Records", href: "/dashboard/legal-consultant/fees", icon: Wallet },
  ],
};

export default function Sidebar({ role = "BUYER", className = "", onCloseMobile }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    OVERVIEW: true,
    PROPERTY: true,
    CRM: true,
    BUSINESS: true,
    GROWTH: true,
    ACCOUNT: true,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("garcity_sidebar_collapsed");
      if (saved === "true") setCollapsed(true);
    }
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("garcity_sidebar_collapsed", String(next));
      }
      return next;
    });
  };

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const isBroker = role === "BROKER";
  const navItems = ROLE_NAV_ITEMS[role] || ROLE_NAV_ITEMS.BUYER;

  return (
    <aside
      className={`sticky top-16 h-[calc(100vh-4rem)] bg-card border-r border-border flex flex-col justify-between transition-all duration-200 ease-in-out select-none ${
        collapsed ? "w-[74px] px-2.5 py-4" : "w-64 p-4"
      } ${className}`}
    >
      {/* Top Section: Role Identity + Collapse Toggle */}
      <div className="flex flex-col min-h-0 flex-1">
        <div
          className={`mb-4 rounded-xl bg-[#FAF8FF] dark:bg-muted border border-[#A78BFA]/30 dark:border-border flex items-center transition-all ${
            collapsed ? "justify-center p-2" : "justify-between px-3 py-2.5"
          }`}
        >
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Active Portal
              </div>
              <div className="text-xs font-bold text-[#4F46E5] dark:text-[#A78BFA] truncate flex items-center gap-1.5 mt-0.5">
                <Briefcase className="w-3.5 h-3.5 shrink-0" />
                <span>{role.replace("_", " ")}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={toggleCollapse}
            title={collapsed ? "Expand sidebar" : "Compress sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Compress sidebar"}
            className="h-7 w-7 rounded-lg bg-card border border-border text-foreground hover:text-[#4F46E5] dark:hover:text-[#A78BFA] hover:border-[#A78BFA] flex items-center justify-center transition cursor-pointer shrink-0"
          >
            {collapsed ? (
              <ChevronsRight className="w-4 h-4" />
            ) : (
              <ChevronsLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation Items */}
        {isBroker ? (
          <nav className="space-y-3 overflow-y-auto pr-0.5 flex-1">
            {BROKER_GROUPS.map((group) => {
              const isOpen = !!openGroups[group.id];
              return (
                <div key={group.id} className="space-y-1">
                  {!collapsed && (
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className="w-full flex items-center justify-between px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition cursor-pointer"
                    >
                      <span>{group.label}</span>
                      {isOpen ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}

                  {(collapsed || isOpen) && (
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={onCloseMobile}
                            title={collapsed ? item.label : undefined}
                            className={`group flex items-center rounded-xl text-[13px] font-medium transition-colors duration-150 ${
                              collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2"
                            } ${
                              isActive
                                ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                                : "text-foreground hover:bg-secondary hover:text-[#4F46E5] dark:hover:text-white"
                            }`}
                          >
                            <Icon
                              className={`w-[17px] h-[17px] shrink-0 ${
                                isActive
                                  ? "text-primary-foreground"
                                  : "text-muted-foreground group-hover:text-[#4F46E5] dark:group-hover:text-white"
                              }`}
                            />
                            {!collapsed && <span className="truncate">{item.label}</span>}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        ) : (
          <nav className="space-y-1 overflow-y-auto pr-0.5 flex-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  title={collapsed ? item.label : undefined}
                  className={`group flex items-center rounded-xl text-[13px] font-medium transition-colors duration-150 ${
                    collapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5"
                  } ${
                    isActive
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-foreground hover:bg-secondary hover:text-[#4F46E5] dark:hover:text-white"
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive
                        ? "text-primary-foreground"
                        : "text-muted-foreground group-hover:text-[#4F46E5] dark:group-hover:text-white"
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}

            <div className="pt-2.5 border-t border-border mt-2.5">
              <Link
                href="/notifications"
                onClick={onCloseMobile}
                title={collapsed ? "Notifications" : undefined}
                className={`group flex items-center rounded-xl text-[13px] font-medium transition-colors duration-150 ${
                  collapsed ? "justify-center px-2 py-2.5" : "justify-between px-3 py-2.5"
                } ${
                  pathname === "/notifications"
                    ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                    : "text-foreground hover:bg-secondary hover:text-[#4F46E5] dark:hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Bell
                    className={`w-[18px] h-[18px] shrink-0 ${
                      pathname === "/notifications"
                        ? "text-primary-foreground"
                        : "text-muted-foreground group-hover:text-[#4F46E5] dark:group-hover:text-white"
                    }`}
                  />
                  {!collapsed && <span>Notifications</span>}
                </div>
                {!collapsed && <span className="h-2 w-2 rounded-full bg-[#A78BFA]"></span>}
              </Link>
            </div>
          </nav>
        )}
      </div>

      {/* Footer Branding */}
      <div
        className={`pt-3 border-t border-border text-[11px] text-muted-foreground flex items-center ${
          collapsed ? "justify-center" : "justify-between px-1"
        }`}
      >
        {collapsed ? (
          <Radio className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" title="GarCity Live" />
        ) : (
          <>
            <span>GarCity CRM</span>
            <span className="text-[10px] font-semibold text-[#4F46E5] dark:text-[#A78BFA] bg-secondary px-1.5 py-0.5 rounded">
              v1.0
            </span>
          </>
        )}
      </div>
    </aside>
  );
}
