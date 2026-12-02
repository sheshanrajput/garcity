"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Heart,
  Receipt,
  CalendarCheck,
  MessageSquare,
  ShieldCheck,
  Lock,
  Bell,
  BadgeCheck,
  Save,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Trash2,
} from "lucide-react";
import BuyerTopHeader from "@/components/common/BuyerTopHeader";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

const CATALOG_LOOKUP = {
  "suvas-ananta-kasindra-ahmedabad": {
    title: "Suvas Ananta",
    locality: "Kasindra, Ahmedabad",
    price: "₹1.44 Cr - 2.07 Cr",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
  },
  "shyam-swastik-hathijan-ahmedabad": {
    title: "Shyam Swastik",
    locality: "Hathijan, Ahmedabad",
    price: "₹87.01 L - 1.12 Cr",
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
  },
  "parkview-h9-ambawadi-ahmedabad": {
    title: "Parkview H9",
    locality: "Ambawadi, Ahmedabad",
    price: "₹2.50 Cr - 3.40 Cr",
    image: "https://images.unsplash.com/photo-1567496898669-ee935f5f647a?auto=format&fit=crop&w=600&q=80",
  },
  "idlewoods-villas-dahegam-gandhinagar": {
    title: "Idlewoods Luxury Villas",
    locality: "Dahegam, Gandhinagar",
    price: "₹2.90 Cr - 4.30 Cr",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=600&q=80",
  },
};

export default function BuyerProfilePage() {
  const [activeTab, setActiveTab] = useState("personal");
  const [savedSlugs, setSavedSlugs] = useState(["suvas-ananta-kasindra-ahmedabad"]);
  const [toastMsg, setToastMsg] = useState(null);

  const [profile, setProfile] = useState({
    fullName: "Sheshan Rajput",
    email: "sheshanrajput8@gmail.com",
    phone: "+91-6351457958",
    city: "Ahmedabad",
    preferredLocalities: "Kasindra, Bodakdev, SG Highway, Ambawadi",
    budgetRange: "₹1.00 Cr - ₹2.50 Cr",
    preferredBhk: "3 & 4 BHK Villas / Apartments",
    occupation: "Business / Tech Executive",
  });

  const [notifications, setNotifications] = useState({
    priceDrops: true,
    siteVisitReminders: true,
    newGujaratLaunches: true,
    bookingMilestones: true,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("garcity_saved_props");
      if (saved) {
        try {
          setSavedSlugs(JSON.parse(saved));
        } catch {}
      }
      const storedProfile = localStorage.getItem("garcity_buyer_profile");
      if (storedProfile) {
        try {
          setProfile(JSON.parse(storedProfile));
        } catch {}
      }
    }
  }, []);

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      localStorage.setItem("garcity_buyer_profile", JSON.stringify(profile));
    }
    notify("Your buyer profile and preferences have been saved.");
  };

  const handleRemoveSaved = (slug) => {
    setSavedSlugs((prev) => {
      const next = prev.filter((s) => s !== slug);
      if (typeof window !== "undefined") {
        localStorage.setItem("garcity_saved_props", JSON.stringify(next));
      }
      return next;
    });
    notify("Removed property from shortlisted list.");
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans transition-colors overflow-x-clip">
      <BuyerTopHeader city={profile.city || "Ahmedabad"} />

      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        {toastMsg && (
          <div className="p-3.5 rounded-xl bg-secondary border border-[#A78BFA]/40 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Top Profile Identity Banner */}
        <Card>
          <CardContent className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center text-xl sm:text-2xl font-bold shadow-sm shrink-0">
                {profile.fullName?.charAt(0) || "S"}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-bold text-card-foreground truncate">{profile.fullName}</h1>
                  <Badge variant="secondary">
                    <BadgeCheck className="w-3 h-3" />
                    <span>Verified Buyer</span>
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                    {profile.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                    {profile.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                    {profile.city}, Gujarat
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full md:w-auto shrink-0">
              <div className="p-2.5 sm:p-3 rounded-xl bg-muted/50 border border-border text-center min-w-0 sm:min-w-[82px]">
                <div className="text-lg font-bold tabular-nums text-[#4F46E5] dark:text-[#A78BFA]">
                  {savedSlugs.length}
                </div>
                <div className="text-[10px] font-semibold uppercase text-muted-foreground">Saved</div>
              </div>
              <div className="p-2.5 sm:p-3 rounded-xl bg-muted/50 border border-border text-center min-w-0 sm:min-w-[82px]">
                <div className="text-lg font-bold tabular-nums text-card-foreground">1</div>
                <div className="text-[10px] font-semibold uppercase text-muted-foreground">Bookings</div>
              </div>
              <div className="p-2.5 sm:p-3 rounded-xl bg-muted/50 border border-border text-center min-w-0 sm:min-w-[82px]">
                <div className="text-lg font-bold tabular-nums text-card-foreground">2</div>
                <div className="text-[10px] font-semibold uppercase text-muted-foreground">Visits</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Profile Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5 sm:space-y-6">
          <div className="w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1">
            <TabsList className="inline-flex w-max">
              <TabsTrigger value="personal">
                <User className="w-3.5 h-3.5 mr-1.5" />
                Personal & Preferences
              </TabsTrigger>
              <TabsTrigger value="saved">
                <Heart className="w-3.5 h-3.5 mr-1.5" />
                Saved Properties ({savedSlugs.length})
              </TabsTrigger>
              <TabsTrigger value="activity">
                <CalendarCheck className="w-3.5 h-3.5 mr-1.5" />
                Enquiries & Visits
              </TabsTrigger>
              <TabsTrigger value="bookings">
                <Receipt className="w-3.5 h-3.5 mr-1.5" />
                Bookings & Legal
              </TabsTrigger>
              <TabsTrigger value="security">
                <Lock className="w-3.5 h-3.5 mr-1.5" />
                Security & Alerts
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: PERSONAL & PREFERENCES */}
          <TabsContent value="personal">
            <Card>
              <CardHeader>
                <CardTitle>Personal Details & Home Buying Preferences</CardTitle>
                <CardDescription>
                  Update your contact details and Gujarat property search preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Full Name</label>
                      <Input
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Email Address</label>
                      <Input
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Phone Number</label>
                      <Input
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Primary City</label>
                      <select
                        value={profile.city}
                        onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                        className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none"
                      >
                        <option value="Ahmedabad">Ahmedabad</option>
                        <option value="Gandhinagar">Gandhinagar</option>
                        <option value="Surat">Surat</option>
                        <option value="Vadodara">Vadodara</option>
                        <option value="Rajkot">Rajkot</option>
                      </select>
                    </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Preferred Budget</label>
                      <Input
                        value={profile.budgetRange}
                        onChange={(e) => setProfile({ ...profile, budgetRange: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Preferred BHK / Type</label>
                      <Input
                        value={profile.preferredBhk}
                        onChange={(e) => setProfile({ ...profile, preferredBhk: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold block mb-1.5">Preferred Localities</label>
                      <Input
                        value={profile.preferredLocalities}
                        onChange={(e) => setProfile({ ...profile, preferredLocalities: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button type="submit">
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Profile</span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: SAVED PROPERTIES */}
          <TabsContent value="saved">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle>Shortlisted Properties</CardTitle>
                  <CardDescription>Properties you saved for comparison and site visits</CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/marketplace/compare">Compare Side-by-Side</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {savedSlugs.length === 0 ? (
                  <div className="py-10 text-center text-xs text-muted-foreground">
                    No saved properties yet. Explore listings to save your favorites.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedSlugs.map((slug) => {
                      const info = CATALOG_LOOKUP[slug] || {
                        title: slug.replace(/-/g, " "),
                        locality: "Ahmedabad, Gujarat",
                        price: "Price on Request",
                        image: CATALOG_LOOKUP["suvas-ananta-kasindra-ahmedabad"].image,
                      };
                      return (
                        <div
                          key={slug}
                          className="p-3.5 rounded-xl border border-border bg-muted/30 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={info.image}
                              alt={info.title}
                              className="h-14 w-14 rounded-xl object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <Link
                                href={`/marketplace/property/${slug}`}
                                className="text-sm font-bold text-card-foreground hover:underline truncate block"
                              >
                                {info.title}
                              </Link>
                              <div className="text-xs text-muted-foreground truncate">{info.locality}</div>
                              <div className="text-xs font-bold text-[#4F46E5] dark:text-[#A78BFA] mt-0.5">
                                {info.price}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <Button variant="outline" size="icon" asChild title="Open Property">
                              <Link href={`/marketplace/property/${slug}`}>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </Link>
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveSaved(slug)}
                              title="Remove"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: ENQUIRIES & SITE VISITS */}
          <TabsContent value="activity">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MessageSquare className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Recent Enquiries</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
                    <div className="flex justify-between font-bold text-card-foreground">
                      <span>Suvas Ananta (4 BHK Villa)</span>
                      <Badge variant="secondary">CALLBACK SCHEDULED</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">
                      Requested brochure and weekend site tour with Suvas Brickton Projects LLP.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
                    <div className="flex justify-between font-bold text-card-foreground">
                      <span>Shyam Swastik (Hathijan)</span>
                      <Badge variant="default">RESPONDED</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">
                      Developer shared payment plan and sample flat availability.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CalendarCheck className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Scheduled Site Visits</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
                    <div className="flex justify-between font-bold text-card-foreground">
                      <span>Suvas Ananta, Kasindra</span>
                      <Badge variant="default">CONFIRMED</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">
                      Saturday, 11:00 AM - 12:00 PM &bull; Hosted by Apex Gujarat Realty
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-muted/40 border border-border">
                    <div className="flex justify-between font-bold text-card-foreground">
                      <span>Parkview H9, Ambawadi</span>
                      <Badge variant="secondary">COMPLETED</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">
                      Completed walkthrough &bull; Feedback logged
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 4: BOOKINGS & LEGAL */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <CardTitle>Bookings, Milestones & Legal Desk</CardTitle>
                <CardDescription>Access your active bookings, payment receipts, and dispute tickets</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link
                  href="/dashboard/buyer/bookings"
                  className="p-4 rounded-xl border border-border bg-muted/30 hover:border-[#A78BFA] transition flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-sm text-card-foreground flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                      <span>My Bookings & Milestones</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      View token advances, installment schedule, and download receipts.
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </Link>

                <Link
                  href="/dashboard/buyer/complaints"
                  className="p-4 rounded-xl border border-border bg-muted/30 hover:border-[#A78BFA] transition flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-sm text-card-foreground flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                      <span>Dispute & Grievance Desk</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Track open grievance tickets or file a new dispute with Super Admin.
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground" />
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 5: SECURITY & ALERTS */}
          <TabsContent value="security">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Change Password</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold block mb-1">Current Password</label>
                    <Input type="password" placeholder="••••••••" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">New Password</label>
                    <Input type="password" placeholder="Minimum 8 characters" />
                  </div>
                  <Button onClick={() => notify("Password updated successfully.")}>
                    Update Password
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Notification Preferences</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {[
                    { key: "priceDrops", label: "Price Drop Alerts on Saved Properties" },
                    { key: "siteVisitReminders", label: "Site Visit & Tour Reminders" },
                    { key: "newGujaratLaunches", label: "New GujRERA Launches in Ahmedabad" },
                    { key: "bookingMilestones", label: "Booking & Milestone Payment Receipts" },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border cursor-pointer text-xs font-semibold"
                    >
                      <span>{item.label}</span>
                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={(e) =>
                          setNotifications({ ...notifications, [item.key]: e.target.checked })
                        }
                        className="accent-[#4F46E5] h-4 w-4"
                      />
                    </label>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => notify("Alert preferences saved.")}
                    className="mt-2"
                  >
                    Save Alert Settings
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
