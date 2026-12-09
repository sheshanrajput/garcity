"use client";

import { useState } from "react";
import {
  User,
  Building2,
  Lock,
  Bell,
  Shield,
  CheckCircle2,
  Save,
  AlertTriangle,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

export default function BrokerSettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [toastMsg, setToastMsg] = useState(null);

  const [profile, setProfile] = useState({
    fullName: "Rajesh Vora",
    agencyName: "Apex Gujarat Realty Advisors",
    logoUrl: "",
    phone: "+91 98250 33001",
    email: "rajesh.realty@garcity.com",
    officeAddress: "402, Shivalik Shilp, SG Highway, Bodakdev, Ahmedabad 380054",
    serviceAreas: "Bodakdev, Bopal, SG Highway, Kasindra, GIFT City",
    specialization: "Luxury Penthouses, Villas & Commercial Offices",
  });

  const [prefs, setPrefs] = useState({
    emailAlerts: true,
    smsAlerts: true,
    newLeadAlerts: true,
    siteVisitReminders: true,
    commissionUpdates: true,
    subscriptionExpiry: true,
    showPhonePublicly: true,
    allowDirectWhatsApp: true,
  });

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <DashboardLayout
      role="BROKER"
      title="Profile & Settings"
      subtitle="Manage broker profile, business info, security, notification preferences, privacy, and account controls"
    >
      {toastMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-secondary border border-[#A78BFA]/40 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
          <span>{toastMsg}</span>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="w-max overflow-x-auto">
          <TabsTrigger value="profile">
            <User className="w-3.5 h-3.5 mr-1.5" />
            Profile & Business
          </TabsTrigger>
          <TabsTrigger value="security">
            <Lock className="w-3.5 h-3.5 mr-1.5" />
            Login & Security
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-3.5 h-3.5 mr-1.5" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="privacy">
            <Shield className="w-3.5 h-3.5 mr-1.5" />
            Privacy & Account
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PROFILE & BUSINESS INFO */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                <span>Broker Profile & Business Information</span>
              </CardTitle>
              <CardDescription>
                Public agency identity, service areas, specialization, and office address
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Broker Full Name</label>
                  <Input
                    value={profile.fullName}
                    onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Company / Agency Name</label>
                  <Input
                    value={profile.agencyName}
                    onChange={(e) => setProfile({ ...profile, agencyName: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Contact Phone</label>
                  <Input
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Business Email</label>
                  <Input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1.5">Office Address</label>
                <Input
                  value={profile.officeAddress}
                  onChange={(e) => setProfile({ ...profile, officeAddress: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Service Areas (Gujarat)</label>
                  <Input
                    value={profile.serviceAreas}
                    onChange={(e) => setProfile({ ...profile, serviceAreas: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1.5">Specialization</label>
                  <Input
                    value={profile.specialization}
                    onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1.5">Profile Picture / Company Logo</label>
                <Input type="file" accept="image/*" />
              </div>

              <div className="pt-2">
                <Button onClick={() => notify("Broker profile and business details saved.")}>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Profile Changes</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: LOGIN & SECURITY */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Change Password & Login Security</CardTitle>
              <CardDescription>Keep your GarCity Broker account protected</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-md">
              <div>
                <label className="text-xs font-semibold block mb-1.5">Current Password</label>
                <Input type="password" placeholder="••••••••" />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1.5">New Password</label>
                <Input type="password" placeholder="Minimum 8 characters" />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1.5">Confirm New Password</label>
                <Input type="password" placeholder="Re-enter new password" />
              </div>
              <Button onClick={() => notify("Password updated successfully.")}>
                Update Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: SMART ALERTS & NOTIFICATION PREFERENCES */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Smart Alerts (Email, SMS &amp; In-App)</CardTitle>
              <CardDescription>
                Receive timely email and SMS notifications about enquiries, leads, site visits, and subscription updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                <label className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/40 border border-[#A78BFA]/30 cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-card-foreground">Email Smart Alerts</div>
                    <div className="text-[11px] text-muted-foreground">{profile.email}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.emailAlerts}
                    onChange={(e) => setPrefs({ ...prefs, emailAlerts: e.target.checked })}
                    className="accent-[#4F46E5] h-4 w-4"
                  />
                </label>
                <label className="flex items-center justify-between p-3.5 rounded-xl bg-secondary/40 border border-[#A78BFA]/30 cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-card-foreground">SMS Smart Alerts</div>
                    <div className="text-[11px] text-muted-foreground">{profile.phone}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.smsAlerts}
                    onChange={(e) => setPrefs({ ...prefs, smsAlerts: e.target.checked })}
                    className="accent-[#4F46E5] h-4 w-4"
                  />
                </label>
              </div>
              {[
                { key: "newLeadAlerts", label: "New Lead & Property Inquiry Alerts" },
                { key: "siteVisitReminders", label: "Site Visit & Follow-up Reminders" },
                { key: "commissionUpdates", label: "Deal & Commission Payout Updates" },
                { key: "subscriptionExpiry", label: "Subscription Expiry & Renewal Alerts" },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-muted/40 border border-border cursor-pointer"
                >
                  <span className="text-xs font-semibold text-card-foreground">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={prefs[item.key]}
                    onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
                    className="accent-[#4F46E5] h-4 w-4"
                  />
                </label>
              ))}
              <div className="pt-2">
                <Button onClick={() => notify("Smart Alerts (Email & SMS) preferences saved.")}>
                  Save Smart Alerts
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: PRIVACY & ACCOUNT DEACTIVATION */}
        <TabsContent value="privacy">
          <Card>
            <CardHeader>
              <CardTitle>Privacy Settings & Account Control</CardTitle>
              <CardDescription>Manage public visibility and account status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-muted/40 border border-border cursor-pointer">
                <span className="text-xs font-semibold">Show Direct Phone Number on Public Listings</span>
                <input
                  type="checkbox"
                  checked={prefs.showPhonePublicly}
                  onChange={(e) => setPrefs({ ...prefs, showPhonePublicly: e.target.checked })}
                  className="accent-[#4F46E5] h-4 w-4"
                />
              </label>
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-muted/40 border border-border cursor-pointer">
                <span className="text-xs font-semibold">Allow Direct WhatsApp Enquiries</span>
                <input
                  type="checkbox"
                  checked={prefs.allowDirectWhatsApp}
                  onChange={(e) => setPrefs({ ...prefs, allowDirectWhatsApp: e.target.checked })}
                  className="accent-[#4F46E5] h-4 w-4"
                />
              </label>

              <Separator />

              <div className="p-4 rounded-xl border border-border bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold text-card-foreground flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>Account Deactivation</span>
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Temporarily pause your broker profile and hide all active property listings.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => notify("Account deactivation request logged with Super Admin.")}
                >
                  Request Deactivation
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
