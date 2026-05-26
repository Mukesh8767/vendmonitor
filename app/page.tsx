"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Cpu,
  Lock,
  Mail,
  ArrowRight,
  ShieldAlert,
  Eye,
  EyeOff,
  Sparkles,
  Users,
  Monitor
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const CREDENTIALS = {
    manufacturer: { email: "managesigma@gmail.com", password: "Test@123", redirect: "/manufacturer" },
    reseller: { email: "siddharthmishra7867@gmail.com", password: "Test@123", redirect: "/reseller" },
    client: { email: "siddharthasatish16@gmail.com", password: "Test@123", redirect: "/client" }
  };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  useEffect(() => {
    const userRole = localStorage.getItem("vendor_monitor_role");
    if (userRole === "manufacturer") router.push("/manufacturer");
    else if (userRole === "reseller") router.push("/reseller");
    else if (userRole === "client") router.push("/client");
  }, [router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    setTimeout(() => {
      if (email === CREDENTIALS.manufacturer.email && password === CREDENTIALS.manufacturer.password) {
        localStorage.setItem("vendor_monitor_role", "manufacturer");
        localStorage.setItem("vendor_monitor_email", email);
        router.push(CREDENTIALS.manufacturer.redirect);
      } else if (email === CREDENTIALS.reseller.email && password === CREDENTIALS.reseller.password) {
        localStorage.setItem("vendor_monitor_role", "reseller");
        localStorage.setItem("vendor_monitor_email", email);
        router.push(CREDENTIALS.reseller.redirect);
      } else if (email === CREDENTIALS.client.email && password === CREDENTIALS.client.password) {
        localStorage.setItem("vendor_monitor_role", "client");
        localStorage.setItem("vendor_monitor_email", email);
        router.push(CREDENTIALS.client.redirect);
      } else {
        setError("Invalid email or password. Please check your credentials.");
        setIsLoading(false);
      }
    }, 1200);
  };

  const applyPreset = (role: "manufacturer" | "reseller" | "client") => {
    setActivePreset(role);
    setEmail(CREDENTIALS[role].email);
    setPassword(CREDENTIALS[role].password);
    setError("");
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden px-4" style={{ background: "linear-gradient(135deg, #fafafa 0%, #fcf5ed 100%)" }}>

      {/* Subtle Background */}
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-8 blur-3xl pointer-events-none" style={{ background: "radial-gradient(circle, #f97316, transparent)" }} />


      <div className="relative z-10 w-full max-w-[460px] flex flex-col items-center">

        {/* Brand Header */}
        <div className="flex flex-col items-center gap-2 mb-8 select-none">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-blue-600 shadow">
            <Cpu className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">
            SIGMATRONICS
          </h1>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Vendor Monitor</p>
        </div>

        {/* Login Card */}
        <div className="w-full bg-white rounded-3xl p-8 shadow-2xl border-2 border-blue-100 relative overflow-hidden backdrop-blur-sm">
          {/* Top accent bar */}
          <div className="absolute top-0 inset-x-0 h-1.5 rounded-t-3xl" style={{ background: "linear-gradient(90deg, #f97316, #3b82f6)" }} />

          <div className="mb-6">
            <h2 className="text-2xl font-black text-slate-900">Welcome Back</h2>
            <p className="text-sm text-slate-500 mt-1 font-medium">Sign in to access your dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block">Email Address</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 group-focus-within:text-orange-500 transition-colors">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setActivePreset(null); }}
                  placeholder="admin@sigmatronics.com"
                  className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-500 uppercase tracking-wider block">Password</label>
              <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 group-focus-within:text-orange-500 transition-colors">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setActivePreset(null); }}
                  placeholder="••••••••"
                  className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 pl-11 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-bold tracking-widest"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-3 flex items-start gap-2.5 text-sm text-red-700">
                <ShieldAlert className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                <span className="font-semibold">{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl font-black text-sm text-white tracking-wide shadow-lg active:scale-[0.98] transition-all disabled:opacity-60 disabled:scale-100 disabled:pointer-events-none cursor-pointer mt-2 flex items-center justify-center gap-2"
              style={{ background: isLoading ? "#f97316" : "linear-gradient(135deg, #3b82f6 0%, #f97316 100%)" }}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Fill */}
          <div className="mt-8 pt-6 border-t-2 border-blue-100">
            <div className="flex items-center gap-1.5 mb-3 select-none">
              <Sparkles className="w-3.5 h-3.5 text-orange-500" />
              <span className="text-xs font-black text-slate-500 uppercase tracking-wider">Quick Demo Login</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => applyPreset("manufacturer")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 text-center transition-all cursor-pointer ${
                  activePreset === "manufacturer"
                    ? "border-orange-400 bg-orange-50 text-orange-700"
                    : "border-blue-200 bg-blue-50 text-slate-500 hover:border-orange-300 hover:bg-orange-50/50"
                }`}
              >
                <Cpu className="w-4 h-4 mb-1" />
                <span className="text-[10px] font-black block">Manufacturer</span>
              </button>
              <button
                type="button"
                onClick={() => applyPreset("reseller")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 text-center transition-all cursor-pointer ${
                  activePreset === "reseller"
                    ? "border-blue-400 bg-blue-100 text-blue-700"
                    : "border-blue-200 bg-blue-50 text-slate-500 hover:border-blue-300 hover:bg-blue-100/50"
                }`}
              >
                <Users className="w-4 h-4 mb-1" />
                <span className="text-[10px] font-black block">Reseller</span>
              </button>
              <button
                type="button"
                onClick={() => applyPreset("client")}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 text-center transition-all cursor-pointer ${
                  activePreset === "client"
                    ? "border-orange-400 bg-orange-50 text-orange-700"
                    : "border-blue-200 bg-blue-50 text-slate-500 hover:border-orange-300 hover:bg-orange-50/50"
                }`}
              >
                <Monitor className="w-4 h-4 mb-1" />
                <span className="text-[10px] font-black block">Client</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-slate-400 font-semibold">
          SigmaTronics Vending Systems Inc. &copy; 2026 — All Rights Reserved.
        </div>
      </div>
    </div>
  );
}
