"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import Table from "@/components/common/Table";
import Modal from "@/components/common/Modal";
import { Input, Select, Textarea } from "@/components/common/FormElements";

const STATUS_VARIANTS = {
  SUCCESS: "success",
  INITIATED: "warning",
  FAILED: "danger",
  REFUNDED: "info",
};

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({ totalTransactions: 0, totalGrossVolume: 0, totalSuccessfulVolume: 0 });
  const [bookings, setBookings] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("TRANSACTIONS");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Record Manual Offline Modal
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualBuyerId, setManualBuyerId] = useState("");
  const [manualBookingId, setManualBookingId] = useState("");
  const [manualAmount, setManualAmount] = useState("");
  const [manualMethod, setManualMethod] = useState("CHEQUE");
  const [manualTxnRef, setManualTxnRef] = useState("");
  const [manualNotes, setManualNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState(null);

  // Receipt Modal
  const [receiptTxn, setReceiptTxn] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const fetchFinancialData = useCallback(async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [txnRes, bkRes, userRes] = await Promise.all([
        fetch(`${backendUrl}/api/transactions?limit=50`, { headers }),
        fetch(`${backendUrl}/api/bookings?limit=50`, { headers }),
        fetch(`${backendUrl}/api/admin/users?role=BUYER`, { headers }),
      ]);

      if (txnRes.ok) {
        const txnJson = await txnRes.json();
        setPayments(txnJson.data || []);
        if (txnJson.summary) {
          setSummary(txnJson.summary);
        }
      } else {
        // Fallback demo transactions
        setPayments([
          {
            id: "txn-1",
            orderId: "GC-ORD-882211-1024",
            transactionRef: "GC-TXN-882211-5532",
            amount: 200000,
            currency: "INR",
            status: "SUCCESS",
            paymentMethod: "NETBANKING",
            paymentGateway: "RAZORPAY",
            createdAt: new Date().toISOString(),
            user: {
              email: "amit.buyer@garcity.com",
              profile: { firstName: "Amit", lastName: "Sharma" },
            },
            booking: {
              bookingReference: "GC-BK-882211-4091",
              property: { title: "Luxury 3BHK Apartment in Bodakdev" },
            },
          },
          {
            id: "txn-2",
            orderId: "GC-ORD-771199-3011",
            transactionRef: "DD-SBI-99881122",
            amount: 150000,
            currency: "INR",
            status: "SUCCESS",
            paymentMethod: "DEMAND_DRAFT",
            paymentGateway: "MANUAL_OFFLINE",
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
            user: {
              email: "neha.investor@garcity.com",
              profile: { firstName: "Neha", lastName: "Mehta" },
            },
            booking: {
              bookingReference: "GC-BK-771199-2015",
              unit: { unitNumber: "A-402" },
            },
          },
        ]);
        setSummary({
          totalTransactions: 2,
          totalGrossVolume: 350000,
          totalSuccessfulVolume: 350000,
        });
      }

      if (bkRes.ok) {
        const bkJson = await bkRes.json();
        setBookings(bkJson.data || []);
      }

      if (userRes.ok) {
        const userJson = await userRes.json();
        setBuyers(userJson.data?.users || userJson.data || []);
      }
    } catch (e) {
      console.warn("Could not fetch transactions live", e);
    } finally {
      setLoading(false);
    }
  }, [backendUrl]);

  useEffect(() => {
    fetchFinancialData();
  }, [fetchFinancialData]);

  // Handle Manual Offline Transaction Record
  const handleRecordManual = async (e) => {
    e.preventDefault();
    if (!manualBuyerId || !manualAmount) return;
    setActionLoading(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(`${backendUrl}/api/transactions/manual`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          buyerId: manualBuyerId,
          bookingId: manualBookingId || null,
          amount: parseFloat(manualAmount),
          paymentMethod: manualMethod,
          transactionRef: manualTxnRef,
          notes: manualNotes,
        }),
      });

      if (res.ok) {
        setNotificationMsg({ type: "success", text: "Offline manual transaction successfully posted to ledger!" });
        setIsManualModalOpen(false);
        setManualAmount("");
        setManualTxnRef("");
        setManualNotes("");
        fetchFinancialData();
      } else {
        setNotificationMsg({ type: "error", text: "Failed to record manual transaction." });
      }
    } catch (err) {
      setNotificationMsg({ type: "error", text: "Error recording transaction." });
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered transactions
  const filteredPayments = payments.filter((item) => {
    if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const orderId = (item.orderId || "").toLowerCase();
    const txnRef = (item.transactionRef || "").toLowerCase();
    const userEmail = (item.user?.email || "").toLowerCase();
    const userName = `${item.user?.profile?.firstName || ""} ${item.user?.profile?.lastName || ""}`.toLowerCase();
    return orderId.includes(q) || txnRef.includes(q) || userEmail.includes(q) || userName.includes(q);
  });

  return (
    <DashboardLayout role="SUPER_ADMIN" title="Financial Transactions & Ledger Control">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-200 mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Financial Ledger & Transactions</h1>
          <p className="text-sm text-slate-500 mt-1">
            Reconcile platform payment settlements, monitor token bookings, and record manual offline remittances.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="border-indigo-600 text-indigo-600 hover:bg-indigo-50"
            onClick={() => setIsManualModalOpen(true)}
          >
            + Record Offline Payment
          </Button>
          <Button variant="primary" onClick={fetchFinancialData} loading={loading}>
            Refresh Ledger
          </Button>
        </div>
      </div>

      {notificationMsg && (
        <div
          className={`p-4 rounded-xl mb-6 text-sm flex items-center justify-between ${
            notificationMsg.type === "success"
              ? "bg-[#F5F3FF] text-[#334155] border border-[#A78BFA]/40"
              : "bg-[#FAF8FF] text-[#334155] border border-[#A78BFA]/40"
          }`}
        >
          <span>{notificationMsg.text}</span>
          <button
            onClick={() => setNotificationMsg(null)}
            className="text-xs font-semibold underline ml-4 hover:opacity-75"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="p-5 border-l-4 border-l-indigo-600">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Gross Platform Volume</div>
          <div className="text-3xl font-extrabold text-slate-800 mt-2">
            ₹{summary.totalGrossVolume.toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-indigo-600 mt-1 font-medium">All logged transactions</div>
        </Card>
        <Card className="p-5 border-l-4 border-l-emerald-600">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Successful Settlements</div>
          <div className="text-3xl font-extrabold text-[#4F46E5] mt-2">
            ₹{summary.totalSuccessfulVolume.toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-[#4F46E5] mt-1 font-medium">Cleared and confirmed</div>
        </Card>
        <Card className="p-5 border-l-4 border-l-purple-600">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Transactions</div>
          <div className="text-3xl font-extrabold text-purple-700 mt-2">{summary.totalTransactions}</div>
          <div className="text-xs text-slate-500 mt-1">Token advances & milestones</div>
        </Card>
        <Card className="p-5 border-l-4 border-l-blue-600">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Bookings</div>
          <div className="text-3xl font-extrabold text-[#4F46E5] mt-2">{bookings.length}</div>
          <div className="text-xs text-[#4F46E5] mt-1 font-medium">Reserved properties/units</div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-200 pb-3">
        {[
          { id: "TRANSACTIONS", label: `Payment Transactions (${payments.length})` },
          { id: "BOOKINGS", label: `Reservations & Bookings (${bookings.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "TRANSACTIONS" ? (
        <>
          {/* Filters and Search Bar */}
          <Card className="p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
              <div className="w-full md:w-80">
                <Input
                  placeholder="Search by Order ID, Txn Ref, or Buyer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-semibold text-slate-500 mr-1">Status:</span>
                {["ALL", "SUCCESS", "INITIATED", "FAILED", "REFUNDED"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 text-xs rounded-full font-medium transition ${
                      statusFilter === st
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Transactions Table */}
          <Card className="overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="font-semibold text-slate-800">
                Ledger Entries ({filteredPayments.length})
              </h2>
            </div>

            <Table
              columns={[
                {
                  header: "Order / Reference",
                  accessor: (row) => (
                    <div>
                      <div className="font-mono font-semibold text-slate-800 text-xs">{row.orderId}</div>
                      <div className="font-mono text-[11px] text-slate-400 mt-0.5">{row.transactionRef}</div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {new Date(row.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  ),
                },
                {
                  header: "Client / Remitter",
                  accessor: (row) => (
                    <div>
                      <div className="text-sm font-semibold text-slate-700">
                        {row.user?.profile?.firstName
                          ? `${row.user.profile.firstName} ${row.user.profile.lastName || ""}`
                          : "Client Remitter"}
                      </div>
                      <div className="text-xs text-slate-500">{row.user?.email}</div>
                    </div>
                  ),
                },
                {
                  header: "Linked Item",
                  accessor: (row) => (
                    <div className="max-w-xs">
                      {row.booking ? (
                        <div>
                          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded font-mono">
                            {row.booking.bookingReference}
                          </span>
                          <div className="text-xs text-slate-700 truncate mt-1">
                            {row.booking.property?.title ||
                              (row.booking.unit ? `Unit ${row.booking.unit.unitNumber}` : "Property Reservation")}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Direct Consultation / Other</span>
                      )}
                    </div>
                  ),
                },
                {
                  header: "Amount (₹)",
                  accessor: (row) => (
                    <div>
                      <div className="text-sm font-bold text-slate-800">
                        ₹{Number(row.amount).toLocaleString("en-IN")}
                      </div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">
                        {row.currency} &bull; {row.paymentMethod}
                      </div>
                    </div>
                  ),
                },
                {
                  header: "Gateway",
                  accessor: (row) => (
                    <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      {row.paymentGateway}
                    </span>
                  ),
                },
                {
                  header: "Status",
                  accessor: (row) => (
                    <Badge variant={STATUS_VARIANTS[row.status] || "neutral"}>
                      {row.status}
                    </Badge>
                  ),
                },
                {
                  header: "Receipt",
                  accessor: (row) => (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                      onClick={() => setReceiptTxn(row)}
                    >
                      View Receipt
                    </Button>
                  ),
                },
              ]}
              data={filteredPayments}
              loading={loading}
              emptyMessage="No financial transactions found matching the filter."
            />
          </Card>
        </>
      ) : (
        /* Bookings Dossier Tab */
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center">
            <h2 className="font-semibold text-slate-800">
              Active Reservations & Installments ({bookings.length})
            </h2>
          </div>

          <Table
            columns={[
              {
                header: "Booking Reference",
                accessor: (row) => (
                  <div>
                    <div className="font-mono font-bold text-indigo-600 text-xs">{row.bookingReference}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      {new Date(row.bookingDate || row.createdAt).toLocaleDateString("en-IN")}
                    </div>
                  </div>
                ),
              },
              {
                header: "Buyer",
                accessor: (row) => (
                  <div>
                    <div className="text-sm font-semibold text-slate-700">
                      {row.buyer?.profile?.firstName
                        ? `${row.buyer.profile.firstName} ${row.buyer.profile.lastName || ""}`
                        : "Prospective Buyer"}
                    </div>
                    <div className="text-xs text-slate-500">{row.buyer?.email}</div>
                  </div>
                ),
              },
              {
                header: "Property / Unit",
                accessor: (row) => (
                  <div className="max-w-xs">
                    {row.property ? (
                      <div className="text-xs font-medium text-slate-800 truncate">{row.property.title}</div>
                    ) : row.unit ? (
                      <div className="text-xs font-medium text-slate-800">
                        Unit {row.unit.unitNumber} ({row.unit.configuration})
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Inventory Reserved</span>
                    )}
                  </div>
                ),
              },
              {
                header: "Total Value / Paid",
                accessor: (row) => (
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      ₹{Number(row.totalAmount).toLocaleString("en-IN")}
                    </div>
                    <div className="text-[11px] font-semibold text-[#4F46E5]">
                      Paid: ₹{Number(row.tokenAmountPaid).toLocaleString("en-IN")}
                    </div>
                  </div>
                ),
              },
              {
                header: "Milestones",
                accessor: (row) => (
                  <div className="text-xs text-slate-600">
                    {row.installments?.filter((i) => i.status === "PAID").length || 0} /{" "}
                    {row.installments?.length || 0} Paid
                  </div>
                ),
              },
              {
                header: "Status",
                accessor: (row) => (
                  <Badge
                    variant={
                      row.status === "CONFIRMED"
                        ? "success"
                        : row.status === "PENDING"
                        ? "warning"
                        : "neutral"
                    }
                  >
                    {row.status}
                  </Badge>
                ),
              },
            ]}
            data={bookings}
            loading={loading}
            emptyMessage="No property reservations logged yet."
          />
        </Card>
      )}

      {/* Record Offline Payment Modal */}
      {isManualModalOpen && (
        <Modal
          isOpen={isManualModalOpen}
          onClose={() => setIsManualModalOpen(false)}
          title="Record Offline Manual Remittance"
        >
          <form onSubmit={handleRecordManual} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Remitter / Buyer *
              </label>
              <Select
                value={manualBuyerId}
                onChange={(e) => setManualBuyerId(e.target.value)}
                options={[
                  { value: "", label: "-- Choose a registered buyer --" },
                  ...buyers.map((b) => ({
                    value: b.id,
                    label: `${b.profile?.firstName ? `${b.profile.firstName} ${b.profile.lastName || ""}` : b.email} (${b.email})`,
                  })),
                ]}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Linked Booking Reservation (Optional)
              </label>
              <Select
                value={manualBookingId}
                onChange={(e) => setManualBookingId(e.target.value)}
                options={[
                  { value: "", label: "-- None / General Advance --" },
                  ...bookings.map((b) => ({
                    value: b.id,
                    label: `${b.bookingReference} - ${b.property?.title || (b.unit ? `Unit ${b.unit.unitNumber}` : 'Property')}`,
                  })),
                ]}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Amount Received (₹) *
                </label>
                <Input
                  type="number"
                  placeholder="e.g. 250000"
                  value={manualAmount}
                  onChange={(e) => setManualAmount(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payment Mode *
                </label>
                <Select
                  value={manualMethod}
                  onChange={(e) => setManualMethod(e.target.value)}
                  options={[
                    { value: "CHEQUE", label: "Bank Cheque" },
                    { value: "DEMAND_DRAFT", label: "Demand Draft (DD)" },
                    { value: "RTGS_NEFT", label: "RTGS / NEFT Direct" },
                    { value: "CASH_DEPOSIT", label: "Direct Branch Cash Deposit" },
                  ]}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Instrument / Cheque / UTR Reference Number
              </label>
              <Input
                placeholder="e.g. CHQ-SBI-998811 or UTR-HDFC-001928"
                value={manualTxnRef}
                onChange={(e) => setManualTxnRef(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Internal Reconciliation Remarks
              </label>
              <Textarea
                placeholder="e.g. Cheque cleared via State Bank of India Ellisbridge branch."
                value={manualNotes}
                onChange={(e) => setManualNotes(e.target.value)}
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsManualModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={actionLoading}
                disabled={!manualBuyerId || !manualAmount}
              >
                Post to Ledger
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* View Receipt Modal */}
      {receiptTxn && (
        <Modal
          isOpen={!!receiptTxn}
          onClose={() => setReceiptTxn(null)}
          title="Payment Acknowledgement Receipt"
        >
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4 font-sans text-xs">
            <div className="flex justify-between items-start border-b border-slate-200 pb-3">
              <div>
                <div className="text-base font-bold text-slate-800">GarCity Real Estate Ledger</div>
                <div className="text-[10px] text-slate-500">Official Payment Acknowledgement Voucher</div>
              </div>
              <Badge variant="success">PAYMENT CLEARED</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 block">Order ID</span>
                <span className="font-mono font-semibold text-slate-800">{receiptTxn.orderId}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Transaction Reference</span>
                <span className="font-mono font-semibold text-slate-800">{receiptTxn.transactionRef}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Remitter / Client</span>
                <span className="font-semibold text-slate-800">
                  {receiptTxn.user?.profile?.firstName} {receiptTxn.user?.profile?.lastName} ({receiptTxn.user?.email})
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Payment Date</span>
                <span className="font-semibold text-slate-800">
                  {new Date(receiptTxn.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200 flex justify-between items-center">
              <div>
                <div className="text-slate-500 font-medium">Amount Received</div>
                <div className="text-[10px] text-slate-400 uppercase">
                  {receiptTxn.paymentMethod} &bull; {receiptTxn.paymentGateway}
                </div>
              </div>
              <div className="text-xl font-extrabold text-indigo-700">
                ₹{Number(receiptTxn.amount).toLocaleString("en-IN")}
              </div>
            </div>

            {receiptTxn.booking && (
              <div className="pt-2 border-t border-slate-200">
                <span className="text-slate-400 block">Target Reservation</span>
                <span className="font-semibold text-slate-800">
                  {receiptTxn.booking.bookingReference} &bull;{" "}
                  {receiptTxn.booking.property?.title ||
                    (receiptTxn.booking.unit ? `Unit ${receiptTxn.booking.unit.unitNumber}` : "Reserved Unit")}
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-4">
            <Button variant="outline" onClick={() => setReceiptTxn(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (typeof window !== "undefined") window.print();
              }}
            >
              Print Receipt
            </Button>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
