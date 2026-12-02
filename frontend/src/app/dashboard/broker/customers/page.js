"use client";

import { useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Phone,
  Mail,
  MapPin,
  IndianRupee,
  Clock,
  CheckCircle2,
  Eye,
} from "lucide-react";
import DashboardLayout from "@/components/common/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const INITIAL_CUSTOMERS = [
  {
    id: "cust-1",
    name: "Aarav Shah",
    type: "BUYER",
    phone: "+91 98251 11223",
    email: "aarav.shah@garcity.com",
    budget: "₹1.80 Cr - ₹2.60 Cr",
    preferredLocations: ["Bodakdev", "Sindhu Bhavan Road"],
    requirements: "4 BHK Penthouse or Villa with 3 covered car parkings",
    previousInquiries: 3,
    interestedProperties: ["4 BHK Ultra Luxury Penthouse", "Suvas Ananta 4 BHK Villa"],
    interactions: [
      { date: "Today", note: "Called to confirm Saturday 11 AM site visit" },
      { date: "3 days ago", note: "Shared floor plans via WhatsApp" },
    ],
  },
  {
    id: "cust-2",
    name: "Rohan Desai",
    type: "TENANT",
    phone: "+91 98250 11003",
    email: "rohan.desai@garcity.com",
    budget: "₹1.00 L - ₹1.60 L / month",
    preferredLocations: ["GIFT City", "SG Highway"],
    requirements: "2,000+ sq.ft Furnished Commercial IT Office Space",
    previousInquiries: 2,
    interestedProperties: ["SG Highway Corporate Office Floor"],
    interactions: [
      { date: "Yesterday", note: "Requested 5-year lease lock-in terms" },
    ],
  },
  {
    id: "cust-3",
    name: "Vikram Patel",
    type: "OWNER",
    phone: "+91 98250 22001",
    email: "vikram.patel@garcity.com",
    budget: "Asking ₹2.45 Cr",
    preferredLocations: ["Bodakdev", "Bopal"],
    requirements: "Looking for verified NRI or HNI buyer for penthouse",
    previousInquiries: 5,
    interestedProperties: ["4 BHK Ultra Luxury Penthouse"],
    interactions: [
      { date: "2 days ago", note: "Signed exclusive brokerage mandate at 2.0%" },
    ],
  },
];

export default function BrokerCustomersPage() {
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [activeTab, setActiveTab] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const [newCustomer, setNewCustomer] = useState({
    name: "",
    type: "BUYER",
    phone: "",
    email: "",
    budget: "",
    preferredLocations: "",
    requirements: "",
  });

  const handleAddCustomer = (e) => {
    e.preventDefault();
    const created = {
      id: `cust-${Date.now()}`,
      name: newCustomer.name,
      type: newCustomer.type,
      phone: newCustomer.phone,
      email: newCustomer.email,
      budget: newCustomer.budget || "Flexible",
      preferredLocations: newCustomer.preferredLocations
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: newCustomer.requirements,
      previousInquiries: 0,
      interestedProperties: [],
      interactions: [{ date: "Just now", note: "Customer profile created in Broker CRM" }],
    };
    setCustomers((prev) => [created, ...prev]);
    setAddOpen(false);
    setNewCustomer({
      name: "",
      type: "BUYER",
      phone: "",
      email: "",
      budget: "",
      preferredLocations: "",
      requirements: "",
    });
    setToastMsg(`Added ${created.name} to ${created.type} Database.`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const filtered = customers.filter((c) => {
    const matchesTab = activeTab === "ALL" || c.type === activeTab;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.preferredLocations.join(" ").toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  return (
    <DashboardLayout
      role="BROKER"
      title="Customer Management"
      subtitle="Unified database of Buyers, Tenants, and Property Owners with budget, location & interaction history"
      actions={
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <UserPlus className="w-3.5 h-3.5" />
          <span>Add New Customer</span>
        </Button>
      }
    >
      {toastMsg && (
        <div className="mb-5 p-3.5 rounded-xl bg-secondary border border-[#A78BFA]/40 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA]" />
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="overflow-x-auto">
          <TabsList className="w-max">
            <TabsTrigger value="ALL">All Customers ({customers.length})</TabsTrigger>
            <TabsTrigger value="BUYER">
              Buyers ({customers.filter((c) => c.type === "BUYER").length})
            </TabsTrigger>
            <TabsTrigger value="TENANT">
              Tenants ({customers.filter((c) => c.type === "TENANT").length})
            </TabsTrigger>
            <TabsTrigger value="OWNER">
              Property Owners ({customers.filter((c) => c.type === "OWNER").length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="w-full sm:w-72 relative">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, email, location..."
            className="pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="w-8 h-8 mx-auto text-[#4F46E5] dark:text-[#A78BFA] mb-3" />
            <h3 className="text-base font-bold">No Customers Found</h3>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or database tab.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((cust) => (
            <Card key={cust.id} className="hover:border-[#A78BFA] transition-colors">
              <CardContent className="p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-card-foreground">{cust.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                      <span>{cust.phone}</span>
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                      <Mail className="w-3.5 h-3.5" />
                      <span className="truncate">{cust.email}</span>
                    </p>
                  </div>
                  <Badge variant={cust.type === "BUYER" ? "default" : "secondary"}>
                    {cust.type}
                  </Badge>
                </div>

                <div className="p-3 rounded-xl bg-muted/40 border border-border text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-card-foreground">
                    <IndianRupee className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA]" />
                    <span>{cust.budget}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{cust.preferredLocations.join(", ") || "Ahmedabad"}</span>
                  </div>
                  <p className="text-muted-foreground line-clamp-2 pt-1">{cust.requirements}</p>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                  <span>{cust.previousInquiries} Previous Inquiries</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedProfile(cust)}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Profile</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Customer Profile & Interaction History Dialog */}
      <Dialog open={!!selectedProfile} onOpenChange={(open) => !open && setSelectedProfile(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{selectedProfile?.name}</DialogTitle>
            <DialogDescription>
              {selectedProfile?.type} Profile &bull; {selectedProfile?.phone} &bull; {selectedProfile?.email}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-muted/50 border border-border">
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                  Budget Preference
                </span>
                <span className="font-bold text-card-foreground mt-0.5 block">
                  {selectedProfile?.budget}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-muted/50 border border-border">
                <span className="text-[10px] font-bold uppercase text-muted-foreground block">
                  Preferred Locations
                </span>
                <span className="font-bold text-card-foreground mt-0.5 block">
                  {selectedProfile?.preferredLocations?.join(", ")}
                </span>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1.5">
                Interested Properties
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(selectedProfile?.interestedProperties || []).length > 0 ? (
                  selectedProfile.interestedProperties.map((prop) => (
                    <Badge key={prop} variant="secondary">{prop}</Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground">No properties linked yet</span>
                )}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-muted-foreground block mb-1.5">
                Customer Interaction History
              </span>
              <div className="space-y-2">
                {(selectedProfile?.interactions || []).map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-muted/40 border border-border flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#A78BFA] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold text-card-foreground">{item.note}</div>
                      <div className="text-[11px] text-muted-foreground">{item.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedProfile(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Customer Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Customer</DialogTitle>
            <DialogDescription>Register a buyer, tenant, or property owner in your CRM</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddCustomer} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Full Name *</label>
                <Input
                  required
                  value={newCustomer.name}
                  onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  placeholder="e.g. Priya Mehta"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Database Type</label>
                <select
                  value={newCustomer.type}
                  onChange={(e) => setNewCustomer({ ...newCustomer, type: e.target.value })}
                  className="w-full h-9 rounded-xl border border-input bg-card dark:bg-muted px-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="BUYER">Buyer</option>
                  <option value="TENANT">Tenant</option>
                  <option value="OWNER">Property Owner</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Phone *</label>
                <Input
                  required
                  value={newCustomer.phone}
                  onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  placeholder="+91 98250 11002"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Email *</label>
                <Input
                  type="email"
                  required
                  value={newCustomer.email}
                  onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                  placeholder="priya@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Budget Preference</label>
                <Input
                  value={newCustomer.budget}
                  onChange={(e) => setNewCustomer({ ...newCustomer, budget: e.target.value })}
                  placeholder="e.g. ₹1.2 Cr - ₹1.5 Cr"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Preferred Locations</label>
                <Input
                  value={newCustomer.preferredLocations}
                  onChange={(e) => setNewCustomer({ ...newCustomer, preferredLocations: e.target.value })}
                  placeholder="Bodakdev, Bopal"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Property Requirements</label>
              <Textarea
                rows={3}
                value={newCustomer.requirements}
                onChange={(e) => setNewCustomer({ ...newCustomer, requirements: e.target.value })}
                placeholder="BHK, facing, furnishing, possession timeline..."
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit">Save Customer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
