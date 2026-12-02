"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/common/DashboardLayout";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import Modal from "@/components/common/Modal";
import { Select, Input } from "@/components/common/FormElements";

const MILESTONE_VARIANTS = {
  PAID: "success",
  PENDING: "warning",
  OVERDUE: "danger",
  CANCELLED: "neutral",
};

export default function BuyerBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pay Milestone Modal
  const [payModal, setPayModal] = useState(null); // { booking, installment }
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [upiVpa, setUpiVpa] = useState("buyer@okhdfcbank");
  const [actionLoading, setActionLoading] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState(null);

  // Receipt Modal
  const [receiptData, setReceiptData] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const res = await fetch(`${backendUrl}/api/bookings`, { headers });
      if (res.ok) {
        const json = await res.json();
        setBookings(json.data || []);
      } else {
        // Fallback demo booking
        setBookings([
          {
            id: "b-101",
            bookingReference: "GC-BK-882211-4091",
            bookingDate: new Date().toISOString(),
            totalAmount: 13500000,
            tokenAmountPaid: 200000,
            status: "CONFIRMED",
            property: {
              id: "prop-1",
              title: "Luxury 3BHK Apartment in Bodakdev",
              price: 13500000,
              location: { areaLocality: "Bodakdev", city: "Ahmedabad" },
            },
            installments: [
              {
                id: "inst-1",
                installmentNumber: 1,
                title: "Token Advance & Booking Registration",
                amount: 200000,
                dueDate: new Date().toISOString(),
                status: "PAID",
                paidDate: new Date().toISOString(),
                paymentReference: "GC-TXN-882211-5532",
              },
              {
                id: "inst-2",
                installmentNumber: 2,
                title: "Foundation & Plinth Level Clearance",
                amount: 4655000,
                dueDate: new Date(Date.now() + 86400000 * 45).toISOString(),
                status: "PENDING",
              },
              {
                id: "inst-3",
                installmentNumber: 3,
                title: "Superstructure & RCC Slab Casting",
                amount: 4655000,
                dueDate: new Date(Date.now() + 86400000 * 90).toISOString(),
                status: "PENDING",
              },
              {
                id: "inst-4",
                installmentNumber: 4,
                title: "Finishing, Flooring & Possession Handover",
                amount: 3990000,
                dueDate: new Date(Date.now() + 86400000 * 150).toISOString(),
                status: "PENDING",
              },
            ],
            payments: [
              {
                id: "p-1",
                amount: 200000,
                paymentMethod: "NETBANKING",
                status: "SUCCESS",
                createdAt: new Date().toISOString(),
                transactionRef: "GC-TXN-882211-5532",
              },
            ],
          },
        ]);
      }
    } catch (e) {
      console.warn("Could not fetch buyer bookings live", e);
    } finally {
      setLoading(false);
    }
  }, [backendUrl]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Handle Milestone Payment
  const handlePayMilestone = async (e) => {
    e.preventDefault();
    if (!payModal) return;
    setActionLoading(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const res = await fetch(
        `${backendUrl}/api/bookings/${payModal.booking.id}/installments/${payModal.installment.id}/pay`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: payModal.installment.amount,
            paymentMethod,
            transactionRef: `UPI-REF-${Date.now().toString().slice(-6)}`,
          }),
        }
      );

      if (res.ok) {
        const json = await res.json();
        setNotificationMsg({
          type: "success",
          text: `Payment of ₹${Number(payModal.installment.amount).toLocaleString("en-IN")} cleared successfully!`,
        });
        setPayModal(null);
        fetchBookings();
      } else {
        setNotificationMsg({ type: "error", text: "Payment transaction failed. Please retry." });
      }
    } catch (err) {
      setNotificationMsg({ type: "error", text: "Network error processing payment." });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardLayout role="BUYER" title="My Bookings & Payment Milestones">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Property Reservations & Installments</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track token advances, review construction milestone schedules, and submit online installment payments.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/marketplace">
            <Button variant="outline" className="border-indigo-600 text-indigo-600 hover:bg-indigo-50">
              Explore Properties →
            </Button>
          </Link>
          <Button variant="primary" onClick={fetchBookings} loading={loading}>
            Refresh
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

      {loading ? (
        <div className="p-12 text-center text-sm text-slate-400">Loading your reservations...</div>
      ) : bookings.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3 font-bold text-2xl">
            🏷️
          </div>
          <h3 className="text-base font-semibold text-slate-800">No Active Property Reservations</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            You haven&apos;t reserved any properties yet. Browse our verified marketplace to discover homes and gated communities.
          </p>
          <div className="mt-4">
            <Link href="/marketplace">
              <Button variant="primary">Browse Listings</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-8">
          {bookings.map((booking) => {
            const total = Number(booking.totalAmount) || 1;
            const paid = Number(booking.tokenAmountPaid) || 0;
            const remaining = Math.max(0, total - paid);
            const percentPaid = Math.min(100, Math.round((paid / total) * 100));

            const targetTitle =
              booking.property?.title ||
              (booking.unit
                ? `Unit ${booking.unit.unitNumber} (${booking.unit.configuration}) in ${booking.unit.floor?.tower?.project?.name || "Project"}`
                : "Reserved Property");

            return (
              <Card key={booking.id} className="p-6 overflow-hidden">
                {/* Booking Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-100 gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                        {booking.bookingReference}
                      </span>
                      <Badge
                        variant={
                          booking.status === "CONFIRMED"
                            ? "success"
                            : booking.status === "PENDING"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {booking.status}
                      </Badge>
                    </div>
                    <h2 className="text-lg font-bold text-slate-800 mt-2">{targetTitle}</h2>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Reserved on {new Date(booking.bookingDate || booking.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-slate-400 uppercase font-semibold">Total Consideration</div>
                    <div className="text-2xl font-extrabold text-slate-900">
                      ₹{total.toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>

                {/* Financial Progress Bar */}
                <div className="py-5 border-b border-slate-100">
                  <div className="flex justify-between items-center text-xs mb-2">
                    <span className="font-semibold text-slate-700">Payment Milestones Progress</span>
                    <span className="font-bold text-indigo-600">{percentPaid}% Cleared</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${percentPaid}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-xs mt-3 pt-2">
                    <div className="text-[#4F46E5] font-semibold">
                      Total Paid: ₹{paid.toLocaleString("en-IN")}
                    </div>
                    <div className="text-slate-500 font-semibold">
                      Remaining Balance: ₹{remaining.toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>

                {/* Milestone Installments Schedule */}
                <div className="pt-5">
                  <h3 className="text-sm font-bold text-slate-800 mb-3">Installment Schedule</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 font-semibold">
                          <th className="pb-2">Milestone / Stage</th>
                          <th className="pb-2">Amount (₹)</th>
                          <th className="pb-2">Due Date</th>
                          <th className="pb-2">Status</th>
                          <th className="pb-2 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {booking.installments?.map((inst) => (
                          <tr key={inst.id} className="hover:bg-slate-50 transition">
                            <td className="py-3 font-medium text-slate-800">
                              <span className="inline-block h-5 w-5 rounded-full bg-slate-100 text-slate-600 text-center leading-5 font-bold text-[10px] mr-2">
                                {inst.installmentNumber}
                              </span>
                              {inst.title}
                              {inst.paymentReference && (
                                <div className="text-[10px] text-slate-400 font-mono mt-0.5 ml-7">
                                  Ref: {inst.paymentReference}
                                </div>
                              )}
                            </td>
                            <td className="py-3 font-bold text-slate-800">
                              ₹{Number(inst.amount).toLocaleString("en-IN")}
                            </td>
                            <td className="py-3 text-slate-500">
                              {new Date(inst.dueDate).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </td>
                            <td className="py-3">
                              <Badge variant={MILESTONE_VARIANTS[inst.status] || "neutral"}>
                                {inst.status}
                              </Badge>
                            </td>
                            <td className="py-3 text-right">
                              {inst.status === "PAID" ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs"
                                  onClick={() =>
                                    setReceiptData({
                                      booking,
                                      installment: inst,
                                    })
                                  }
                                >
                                  Receipt
                                </Button>
                              ) : (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="text-xs"
                                  onClick={() =>
                                    setPayModal({
                                      booking,
                                      installment: inst,
                                    })
                                  }
                                >
                                  Pay Now →
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pay Milestone Modal */}
      {payModal && (
        <Modal
          isOpen={!!payModal}
          onClose={() => setPayModal(null)}
          title="Clear Milestone Installment Payment"
        >
          <form onSubmit={handlePayMilestone} className="space-y-4 font-sans text-xs">
            <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-100">
              <div className="text-slate-500">Milestone Stage</div>
              <div className="font-bold text-slate-800 text-sm mt-0.5">{payModal.installment.title}</div>
              <div className="text-xl font-extrabold text-indigo-700 mt-2">
                ₹{Number(payModal.installment.amount).toLocaleString("en-IN")}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Payment Mode
              </label>
              <Select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                options={[
                  { value: "UPI", label: "Instant UPI (GPay / PhonePe / Paytm)" },
                  { value: "NETBANKING", label: "Netbanking (HDFC / SBI / ICICI / Axis)" },
                  { value: "CREDIT_CARD", label: "Credit / Debit Card (Visa / Mastercard / RuPay)" },
                  { value: "RTGS_NEFT", label: "RTGS / NEFT Virtual Account" },
                ]}
              />
            </div>

            {paymentMethod === "UPI" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  UPI ID (VPA)
                </label>
                <Input
                  value={upiVpa}
                  onChange={(e) => setUpiVpa(e.target.value)}
                  placeholder="e.g. mobile@upi"
                  required
                />
              </div>
            )}

            <div className="p-3 bg-slate-50 rounded-lg text-slate-500 leading-relaxed">
              🔒 256-Bit SSL Encrypted Sandbox Gateway. Simulated real-time installment settlement.
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button type="button" variant="outline" onClick={() => setPayModal(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={actionLoading}>
                Authorize & Pay ₹{Number(payModal.installment.amount).toLocaleString("en-IN")}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* View Milestone Receipt Modal */}
      {receiptData && (
        <Modal
          isOpen={!!receiptData}
          onClose={() => setReceiptData(null)}
          title="Payment Acknowledgement Voucher"
        >
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 font-sans text-xs">
            <div className="flex justify-between items-start border-b border-slate-200 pb-3">
              <div>
                <div className="text-base font-bold text-slate-800">GarCity Real Estate</div>
                <div className="text-[10px] text-slate-500">Official Payment Clearance Receipt</div>
              </div>
              <Badge variant="success">PAID</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 block">Booking Reference</span>
                <span className="font-mono font-semibold text-slate-800">
                  {receiptData.booking.bookingReference}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Milestone Title</span>
                <span className="font-semibold text-slate-800">{receiptData.installment.title}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Payment Instrument Ref</span>
                <span className="font-mono font-semibold text-slate-800">
                  {receiptData.installment.paymentReference || "GC-TXN-ONLINE"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Cleared Date</span>
                <span className="font-semibold text-slate-800">
                  {new Date(receiptData.installment.paidDate || Date.now()).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200 flex justify-between items-center mt-2">
              <div className="text-slate-500">Amount Paid</div>
              <div className="text-xl font-extrabold text-indigo-700">
                ₹{Number(receiptData.installment.amount).toLocaleString("en-IN")}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-4">
            <Button variant="outline" onClick={() => setReceiptData(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (typeof window !== "undefined") window.print();
              }}
            >
              Print Voucher
            </Button>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
