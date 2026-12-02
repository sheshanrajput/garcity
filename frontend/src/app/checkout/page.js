"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Badge from "@/components/common/Badge";
import Button from "@/components/common/Button";
import Card from "@/components/common/Card";
import { Input, Select } from "@/components/common/FormElements";

export default function CheckoutPage() {
  const router = useRouter();

  // Checkout State
  const [purpose, setPurpose] = useState("BOOKING_TOKEN");
  const [targetTitle, setTargetTitle] = useState("Luxury 3BHK Apartment in Bodakdev");
  const [amount, setAmount] = useState(200000);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("buyer@okhdfcbank");
  const [cardHolder, setCardHolder] = useState("Amit Sharma");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [statusStep, setStatusStep] = useState("INIT"); // INIT, PROCESSING, COMPLETED

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);
    setStatusStep("PROCESSING");

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("garcity_token") : null;
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      // 1. Create Gateway Order
      const orderRes = await fetch(`${backendUrl}/api/payments/create-order`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          purpose,
          targetId: "b-101",
          amount: parseFloat(amount),
          notes: {
            title: targetTitle,
            checkoutSource: "WEB_PORTAL",
          },
        }),
      });

      if (!orderRes.ok) {
        throw new Error("Could not initialize payment gateway order.");
      }

      const orderJson = await orderRes.json();
      const orderData = orderJson.data;

      // 2. Simulate payment settlement via backend verification
      const verifyRes = await fetch(`${backendUrl}/api/payments/mock-complete`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          orderId: orderData.order.id,
        }),
      });

      if (!verifyRes.ok) {
        throw new Error("Payment signature verification failed.");
      }

      const verifyJson = await verifyRes.json();
      const settledData = verifyJson.data;

      setStatusStep("COMPLETED");

      // Redirect to digital receipt voucher
      setTimeout(() => {
        router.push(settledData.receiptUrl);
      }, 1200);
    } catch (err) {
      console.error("Payment error:", err);
      setErrorMessage(err.message || "Failed to complete payment transaction.");
      setStatusStep("INIT");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/" className="hover:text-indigo-600 transition">
              Home
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-700">Razorpay Secure Checkout</span>
          </div>
          <Link href="/dashboard/buyer/bookings">
            <Button variant="outline" size="sm" className="text-xs">
              ← Back to Bookings
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Payment Method & Authorization (2 cols) */}
          <div className="md:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <div>
                  <h1 className="text-xl font-bold text-slate-800">Payment Gateway Authorization</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Powered by Razorpay 256-bit SSL encrypted settlement engine.
                  </p>
                </div>
                <div className="h-8 px-3 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center font-bold text-xs">
                  Razorpay Live
                </div>
              </div>

              {errorMessage && (
                <div className="p-4 rounded-xl mb-6 text-xs bg-[#FAF8FF] text-[#334155] border border-[#A78BFA]/40">
                  {errorMessage}
                </div>
              )}

              {statusStep === "COMPLETED" ? (
                <div className="p-8 text-center space-y-3">
                  <div className="h-14 w-14 rounded-full bg-[#EDE9FE] text-[#4F46E5] flex items-center justify-center mx-auto text-2xl font-bold">
                    ✓
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Payment Authorized Successfully!</h3>
                  <p className="text-xs text-slate-500">
                    Generating cryptographic receipt voucher...
                  </p>
                </div>
              ) : (
                <form onSubmit={handleProcessPayment} className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Payment Category / Purpose
                    </label>
                    <Select
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      options={[
                        { value: "BOOKING_TOKEN", label: "Property / Unit Token Advance" },
                        { value: "INSTALLMENT", label: "Milestone Construction Installment" },
                        { value: "CONSULTATION", label: "Legal Consultant Title Clearance Fee" },
                      ]}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Target Listing / Development
                    </label>
                    <Input
                      value={targetTitle}
                      onChange={(e) => setTargetTitle(e.target.value)}
                      placeholder="Property name or milestone title"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Choose Payment Instrument
                    </label>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      {[
                        { id: "UPI", label: "UPI & QR", icon: "⚡" },
                        { id: "NETBANKING", label: "Netbanking", icon: "🏦" },
                        { id: "CARDS", label: "Credit/Debit", icon: "💳" },
                      ].map((m) => (
                        <button
                          type="button"
                          key={m.id}
                          onClick={() => setPaymentMethod(m.id)}
                          className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 ${
                            paymentMethod === m.id
                              ? "border-indigo-600 bg-indigo-50/50 text-indigo-700 font-bold"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <span className="text-lg">{m.icon}</span>
                          <span className="text-xs">{m.label}</span>
                        </button>
                      ))}
                    </div>

                    {paymentMethod === "UPI" && (
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          Virtual Payment Address (VPA / UPI ID)
                        </label>
                        <Input
                          placeholder="e.g. mobile@upi"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          required
                        />
                        <p className="text-[11px] text-slate-400">
                          Supports GPay, PhonePe, Paytm, BHIM, and all bank UPI apps.
                        </p>
                      </div>
                    )}

                    {paymentMethod === "CARDS" && (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Cardholder Full Name
                          </label>
                          <Input
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value)}
                            placeholder="Full name as printed on card"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <div className="col-span-2">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Card Number
                            </label>
                            <Input placeholder="4532 &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; 8921" defaultValue="4532 9988 7766 8921" />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              CVV
                            </label>
                            <Input placeholder="123" defaultValue="882" type="password" />
                          </div>
                        </div>
                      </div>
                    )}

                    {paymentMethod === "NETBANKING" && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Select Banking Institution
                        </label>
                        <Select
                          options={[
                            { value: "HDFC", label: "HDFC Bank Retail & Corporate" },
                            { value: "SBI", label: "State Bank of India" },
                            { value: "ICICI", label: "ICICI Bank Internet Banking" },
                            { value: "AXIS", label: "Axis Bank" },
                            { value: "KOTAK", label: "Kotak Mahindra Bank" },
                          ]}
                        />
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>🔒 256-Bit SSL Encrypted</span>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={loading}
                      className="px-8 shadow-sm shadow-indigo-100"
                    >
                      {loading ? "Authorizing..." : `Authorize ₹${Number(amount).toLocaleString("en-IN")}`}
                    </Button>
                  </div>
                </form>
              )}
            </Card>
          </div>

          {/* Order Summary Sidebar (1 col) */}
          <div>
            <Card className="p-6 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">
                Order Summary
              </h3>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Consideration Amount</span>
                  <span className="font-medium text-slate-800">
                    ₹{Number(amount).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>GST & Stamp Duty Surcharge</span>
                  <span className="font-medium text-slate-800">₹0.00 (Exempt)</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Gateway Handling Fee</span>
                  <span className="font-medium text-[#4F46E5]">FREE</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-bold text-slate-800 text-xs uppercase">Payable Total</span>
                <span className="text-2xl font-extrabold text-indigo-700">
                  ₹{Number(amount).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 leading-relaxed space-y-1">
                <div className="font-semibold text-slate-700">GarCity Guarantee:</div>
                <div>All payments are held in an escrow clearing structure until milestone certification.</div>
              </div>

              <div className="pt-2 text-center">
                <Badge variant="purple" size="sm">
                  Official Razorpay Partner
                </Badge>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
