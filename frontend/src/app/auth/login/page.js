"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const ROLE_ROUTES = {
  SUPER_ADMIN: "/dashboard/super-admin",
  BUYER: "/dashboard/buyer",
  SELLER: "/dashboard/seller",
  BROKER: "/dashboard/broker",
  DEVELOPER: "/dashboard/developer",
  LEGAL_CONSULTANT: "/dashboard/legal-consultant",
};

const PRESET_ACCOUNTS = [
  { role: "SUPER_ADMIN", label: "Super Admin", email: "admin@garcity.com", pass: "admin123" },
  { role: "BUYER", label: "Buyer", email: "amit.buyer@garcity.com", pass: "password123" },
  { role: "SELLER", label: "Seller", email: "vikram.patel@garcity.com", pass: "password123" },
  { role: "BROKER", label: "Broker", email: "rajesh.broker@garcity.com", pass: "password123" },
  { role: "DEVELOPER", label: "Developer", email: "vikram.developer@garcity.com", pass: "password123" },
  { role: "LEGAL_CONSULTANT", label: "Legal", email: "rajesh.legal@garcity.com", pass: "password123" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorData, setErrorData] = useState(null);
  const [successData, setSuccessData] = useState(null);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

  const executeLogin = async (loginEmail, loginPass) => {
    setErrorData(null);
    setSuccessData(null);
    setLoading(true);

    try {
      const res = await fetch(`${backendUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });

      const data = await res.json();

      if (res.ok) {
        // Save token to localStorage for authenticated requests
        if (typeof window !== "undefined" && data.token) {
          localStorage.setItem("garcity_token", data.token);
          localStorage.setItem("garcity_user", JSON.stringify(data.data));
        }

        setSuccessData(data);

        // Auto-redirect to the specific role dashboard
        const targetRoute = ROLE_ROUTES[data.data?.role] || "/dashboard/buyer";
        setTimeout(() => {
          router.push(targetRoute);
        }, 600);
      } else {
        setErrorData(data);
      }
    } catch (err) {
      setErrorData({
        message: "Failed to connect to the backend server. Please verify backend is running on port 5000.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    executeLogin(email, password);
  };

  const handleQuickLogin = (presetEmail, presetPass) => {
    setEmail(presetEmail);
    setPassword(presetPass);
    executeLogin(presetEmail, presetPass);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#334155] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-md w-full mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <div className="h-12 w-12 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center font-bold text-xl shadow-md mx-auto mb-4">
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3L2 12h3v8h6v-5h2v5h6v-8h3L12 3zm0 4.5l4 3.6V18h-2v-5H10v5H8v-6.9l4-3.6z"/>
              </svg>
            </div>
          </Link>
          <h1 className="text-2xl font-extrabold text-[#334155] tracking-tight">
            Sign In to GarCity
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            Enter your credentials or choose a quick 1-click test role below
          </p>
        </div>

        {/* Status Alerts */}
        {errorData && (
          <div className="mb-6 p-4 rounded-xl bg-[#FAF8FF] border border-[#A78BFA]/40 text-[#334155] text-xs leading-relaxed">
            <div className="font-bold text-sm mb-1">{errorData.error || "Authentication Error"}</div>
            <p>{errorData.message}</p>
          </div>
        )}

        {successData && (
          <div className="mb-6 p-4 rounded-xl bg-[#F5F3FF] border border-[#A78BFA]/40 text-[#334155] text-xs leading-relaxed">
            <div className="font-bold text-sm mb-1">
              Welcome, {successData.data?.profile?.firstName || "User"}!
            </div>
            <p>Authentication successful. Redirecting to your {successData.data?.role} portal...</p>
          </div>
        )}

        {/* Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
                placeholder="name@example.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#4F46E5] focus:ring-1 focus:ring-[#4F46E5]"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold text-sm transition duration-150 shadow-md shadow-indigo-100 disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Signing In..." : "Sign In & Enter Dashboard"}
            </button>
          </form>

          {/* Quick 1-Click Role Presets */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 text-center">
              1-Click Fast Login by Role
            </span>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_ACCOUNTS.map((preset) => (
                <button
                  type="button"
                  key={preset.role}
                  onClick={() => handleQuickLogin(preset.email, preset.pass)}
                  className="p-2 text-center rounded-lg border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 transition cursor-pointer text-xs font-medium text-slate-700"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Don&apos;t have an account?{" "}
              <Link href="/auth/register" className="text-[#4F46E5] font-semibold hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
