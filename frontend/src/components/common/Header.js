"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  Home,
  Bell,
  ArrowRight,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTheme } from "./ThemeProvider";
import GarCityLogo from "./GarCityLogo";

export default function Header({ user: propUser }) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [currentUser, setCurrentUser] = useState(propUser || null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    if (!propUser && typeof window !== "undefined") {
      const stored = localStorage.getItem("garcity_user");
      if (stored) {
        try {
          setCurrentUser(JSON.parse(stored));
        } catch (e) {}
      }
    }
  }, [propUser]);

  useEffect(() => {
    async function loadNotifications() {
      if (typeof window === "undefined") return;
      const token = localStorage.getItem("garcity_token");
      if (!token) return;

      try {
        const res = await fetch(`${backendUrl}/api/notifications?limit=5`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          setNotifications(json.data?.notifications || []);
          setUnreadCount(json.data?.unreadCount || 0);
        }
      } catch (e) {}
    }

    if (currentUser) {
      loadNotifications();
    }
  }, [currentUser, backendUrl]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("garcity_token");
      localStorage.removeItem("garcity_user");
    }
    router.push("/auth/login");
  };

  const handleMarkAllRead = async () => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("garcity_token");
    if (!token) return;

    try {
      await fetch(`${backendUrl}/api/notifications/read-all`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (e) {}
  };

  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border transition-colors">
      <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo - GarCity */}
        <Link href="/">
          <GarCityLogo showTagline />
        </Link>

        {/* Right Menu / Theme Toggle & User Auth */}
        <div className="flex items-center gap-2.5">
          {/* Dark / Light Mode Toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-[#A78BFA]" />
            ) : (
              <Moon className="w-4 h-4 text-[#334155]" />
            )}
          </Button>

          {currentUser ? (
            <div className="flex items-center gap-2.5">
              {/* Notification Bell Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="relative"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 h-4 min-w-4 px-1 rounded-full bg-[#4F46E5] text-[10px] font-bold text-white flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-popover text-popover-foreground rounded-2xl shadow-xl border border-border z-50 overflow-hidden">
                    <div className="p-3 border-b border-border flex items-center justify-between bg-muted/50">
                      <div className="text-xs font-bold text-foreground">
                        Notifications {unreadCount > 0 && `(${unreadCount})`}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] text-[#4F46E5] dark:text-[#A78BFA] font-semibold hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-border">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-muted-foreground">
                          No notifications received yet.
                        </div>
                      ) : (
                        notifications.map((item) => (
                          <Link
                            key={item.id}
                            href={item.link || "/notifications"}
                            onClick={() => setIsDropdownOpen(false)}
                            className={`block p-3 text-left hover:bg-secondary/60 transition ${
                              !item.isRead ? "bg-secondary/30" : ""
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-foreground truncate">
                                {item.title}
                              </span>
                              {!item.isRead && (
                                <span className="h-2 w-2 rounded-full bg-[#4F46E5]"></span>
                              )}
                            </div>
                            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                              {item.message}
                            </p>
                          </Link>
                        ))
                      )}
                    </div>

                    <div className="p-2.5 border-t border-border bg-muted/50 text-center">
                      <Link
                        href="/notifications"
                        onClick={() => setIsDropdownOpen(false)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] dark:text-[#A78BFA] hover:underline"
                      >
                        <span>Open Notification Center</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Badge variant="secondary">{currentUser.role}</Badge>
              <span className="hidden md:inline-block text-xs font-semibold text-foreground">
                {currentUser.profile?.firstName || currentUser.email}
              </span>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground">
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/auth/login">Sign In</Link>
              </Button>
              <Button variant="default" size="sm" asChild>
                <Link href="/marketplace">
                  <span>Explore Properties</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
