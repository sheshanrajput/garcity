"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  MessageSquare,
  CalendarCheck,
  Scale,
  Receipt,
  ShieldCheck,
  UserCheck,
  ArrowRight,
  Clock,
  Users,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const NOTIF_META = {
  NEW_ENQUIRY: { icon: MessageSquare, label: "Enquiry" },
  LEAD_ASSIGNMENT: { icon: Users, label: "Lead Assigned" },
  SITE_VISIT: { icon: CalendarCheck, label: "Site Tour" },
  CONSULTATION: { icon: Scale, label: "Legal" },
  BOOKING_UPDATE: { icon: Receipt, label: "Booking" },
  PAYMENT: { icon: Receipt, label: "Payment" },
  PROPERTY_APPROVAL: { icon: ShieldCheck, label: "Approval" },
  ACCOUNT_STATUS: { icon: UserCheck, label: "Account" },
  SYSTEM: { icon: Bell, label: "System" },
};

const ROLE_DASHBOARD_MAP = {
  SUPER_ADMIN: "/dashboard/super-admin",
  BUYER: "/dashboard/buyer",
  SELLER: "/dashboard/seller",
  BROKER: "/dashboard/broker",
  DEVELOPER: "/dashboard/developer",
  LEGAL_CONSULTANT: "/dashboard/legal-consultant",
};

export default function NotificationCenterPage() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState("ALL");
  const [actionLoading, setActionLoading] = useState(false);
  const [userRole, setUserRole] = useState("BROKER");

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("garcity_user");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed?.role) setUserRole(parsed.role);
        } catch (e) {}
      }
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/engagement/notifications`, { headers });
      if (res.ok) {
        const json = await res.json();
        setNotifications(json.data?.notifications || []);
        setUnreadCount(json.data?.unreadCount || 0);
      } else {
        setNotifications([
          {
            id: "notif-1",
            title: "New Client Lead Assigned",
            message: 'You have been assigned an enquiry on "Luxury 3BHK Apartment in Bodakdev".',
            type: "LEAD_ASSIGNMENT",
            link: "/dashboard/broker/leads",
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: "notif-2",
            title: "Site Walkthrough Accepted",
            message: 'Your site visit for "Garcity Heights" is now confirmed for Saturday 11:00 AM.',
            type: "SITE_VISIT",
            link: "/dashboard/broker/site-visits",
            isRead: false,
            createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
          },
          {
            id: "notif-3",
            title: "Property Listing Approved",
            message: 'Your listing "4BHK Gated Villa in Bopal" has been approved by Super Admin.',
            type: "PROPERTY_APPROVAL",
            link: "/dashboard/seller/properties",
            isRead: true,
            createdAt: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            id: "notif-4",
            title: "Legal Consultation Confirmed",
            message: "Advocate Rajesh Kumar accepted your title clearance document verification request.",
            type: "CONSULTATION",
            link: "/dashboard/buyer/consultations",
            isRead: true,
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
        ]);
        setUnreadCount(2);
      }
    } catch (e) {
      console.warn("Could not fetch notifications live", e);
    } finally {
      setLoading(false);
    }
  }, [backendUrl]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      await fetch(`${backendUrl}/api/engagement/notifications/${id}/read`, {
        method: "PATCH",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error("Failed to mark read:", err);
    }
  };

  const handleMarkAllRead = async () => {
    setActionLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      await fetch(`${backendUrl}/api/engagement/notifications/read-all`, {
        method: "PATCH",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to mark all read:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = notifications.filter((item) => {
    if (filterTab === "UNREAD") return !item.isRead;
    if (filterTab === "LEADS") return ["NEW_ENQUIRY", "LEAD_ASSIGNMENT"].includes(item.type);
    if (filterTab === "VISITS") return item.type === "SITE_VISIT";
    if (filterTab === "SYSTEM") return ["SYSTEM", "PROPERTY_APPROVAL", "ACCOUNT_STATUS"].includes(item.type);
    return true;
  });

  const dashboardHref = ROLE_DASHBOARD_MAP[userRole] || "/dashboard/broker";

  return (
    <DashboardLayout
      role={userRole}
      title="Notification Center"
      subtitle="Real-time activity alerts, lead assignments, walkthrough confirmations, and platform updates"
      actions={
        <div className="flex items-center gap-2.5">
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllRead}
              disabled={actionLoading}
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>{actionLoading ? "Updating..." : "Mark All as Read"}</span>
            </Button>
          )}
          <Button variant="default" size="sm" asChild>
            <Link href={dashboardHref}>
              <span>Back to Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>
      }
    >
      {/* Status Strip + Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <Tabs value={filterTab} onValueChange={setFilterTab} className="overflow-x-auto">
          <TabsList className="w-max">
            <TabsTrigger value="ALL">All ({notifications.length})</TabsTrigger>
            <TabsTrigger value="UNREAD">Unread ({unreadCount})</TabsTrigger>
            <TabsTrigger value="LEADS">Leads & Enquiries</TabsTrigger>
            <TabsTrigger value="VISITS">Site Tours</TabsTrigger>
            <TabsTrigger value="SYSTEM">System & Approvals</TabsTrigger>
          </TabsList>
        </Tabs>

        {unreadCount > 0 && (
          <Badge variant="default" className="px-3 py-1">
            {unreadCount} unread alert{unreadCount === 1 ? "" : "s"}
          </Badge>
        )}
      </div>

      {/* Notifications List */}
      {loading ? (
        <Card>
          <CardContent className="p-12 text-center text-sm text-muted-foreground">
            Loading notifications...
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="h-12 w-12 rounded-2xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-card-foreground text-base">You are all caught up</h3>
            <p className="text-xs text-muted-foreground mt-1">
              No notifications matching your selected filter.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const meta = NOTIF_META[item.type] || NOTIF_META.SYSTEM;
            const Icon = meta.icon;
            return (
              <Card
                key={item.id}
                className={`transition-colors border-l-4 ${
                  !item.isRead
                    ? "border-l-[#4F46E5] dark:border-l-[#A78BFA]"
                    : "border-l-transparent opacity-85"
                }`}
              >
                <CardContent className="p-4 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <div className="h-9 w-9 rounded-xl bg-secondary text-[#4F46E5] dark:text-[#A78BFA] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-card-foreground">
                          {item.title}
                        </h4>
                        <Badge variant="secondary">{meta.label}</Badge>
                        {!item.isRead && (
                          <span className="h-2 w-2 rounded-full bg-[#4F46E5] dark:bg-[#A78BFA]" />
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                        {item.message}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 mt-3">
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {new Date(item.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>

                        {item.link && (
                          <Link
                            href={item.link}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] dark:text-[#A78BFA] hover:underline"
                          >
                            <span>View Details</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>

                  {!item.isRead && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleMarkAsRead(item.id)}
                      className="shrink-0 text-muted-foreground"
                    >
                      Mark read
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
