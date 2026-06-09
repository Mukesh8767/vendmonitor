"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Cpu,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Eye,
  EyeOff,
  Sparkles,
  Users,
  Monitor
} from "lucide-react";
import { getStoredSession, login, api } from "./lib/api";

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

  // Forgot Password flow states
  const [view, setView] = useState<"login" | "forgot_request" | "forgot_verify">("login");
  const [forgotEmail, setForgotEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsLoading(true);

    if (!forgotEmail.trim()) {
      setError("Please enter your email address.");
      setIsLoading(false);
      return;
    }

    try {
      await api.account.initiatePasswordReset(forgotEmail.trim());
      setSuccessMessage("An OTP has been sent to your email address.");
      setView("forgot_verify");
      setIsLoading(false);
    } catch (err: any) {
      setError(err?.message || "Failed to initiate password reset. Please try again.");
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsLoading(true);

    if (!otp.trim() || otp.trim().length !== 6) {
      setError("Please enter a valid 6-digit OTP.");
      setIsLoading(false);
      return;
    }

    if (!newPassword) {
      setError("Please enter a new password.");
      setIsLoading(false);
      return;
    }

    try {
      await api.account.resetPasswordWithOtp(forgotEmail.trim(), {
        proofType: 0, // ProofTypes.OTP
        proof: otp.trim(),
        newPassword: newPassword,
      });
      setSuccessMessage("Your password has been successfully reset. You can now login with your new password.");
      setView("login");
      setEmail(forgotEmail);
      setPassword("");
      setIsLoading(false);
    } catch (err: any) {
      setError(err?.message || "Failed to reset password. Please check the OTP and try again.");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const { role, token } = getStoredSession();
    if (!token) return;
    if (role === "manufacturer") router.push("/manufacturer");
    else if (role === "reseller") router.push("/reseller");
    else if (role === "client") router.push("/client");
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const session = await login(email.trim(), password);
      const redirect = session.role === "manufacturer" ? "/manufacturer" : `/${session.role}`;
      router.push(redirect);
    } catch (err: any) {
      setError(err?.message || "Invalid email or password. Please check your credentials.");
      setIsLoading(false);
    }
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
            VENDMONITOR
          </h1>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Vendor Monitor</p>
        </div>

        {/* Login Card */}
        <div className="w-full bg-white rounded-3xl p-8 shadow-2xl border-2 border-blue-100 relative overflow-hidden backdrop-blur-sm">
          {/* Top accent bar */}
          <div className="absolute top-0 inset-x-0 h-1.5 rounded-t-3xl" style={{ background: "linear-gradient(90deg, #f97316, #3b82f6)" }} />

          <div className="mb-6">
            <h2 className="text-2xl font-black text-slate-900">
              {view === "login" && "Welcome Back"}
              {view === "forgot_request" && "Reset Password"}
              {view === "forgot_verify" && "Enter OTP"}
            </h2>
            <p className="text-sm text-slate-500 mt-1 font-medium">
              {view === "login" && "Sign in to access your dashboard"}
              {view === "forgot_request" && "Enter your email to receive a 6-digit OTP"}
              {view === "forgot_verify" && `We've sent an OTP to ${forgotEmail}`}
            </p>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-3 flex items-start gap-2.5 text-sm text-emerald-700 mb-4">
              <div className="w-4 h-4 shrink-0 text-emerald-500 mt-0.5 rounded-full bg-emerald-100 flex items-center justify-center font-bold text-xs">✓</div>
              <span className="font-semibold">{successMessage}</span>
            </div>
          )}

          {view === "login" && (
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
                    placeholder="admin@vendmonitor.com"
                    className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-wider block">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setView("forgot_request");
                      setForgotEmail(email);
                      setError("");
                      setSuccessMessage("");
                    }}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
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
          )}

          {view === "forgot_request" && (
            <form onSubmit={handleRequestOtp} className="space-y-5">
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
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="admin@vendmonitor.com"
                    className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold"
                  />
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
                    <span>Send OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Back to Login */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setView("login");
                    setError("");
                    setSuccessMessage("");
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Sign In
                </button>
              </div>
            </form>
          )}

          {view === "forgot_verify" && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              {/* OTP */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider block">6-Digit OTP</label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 group-focus-within:text-orange-500 transition-colors">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-semibold tracking-widest text-center"
                  />
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-500 uppercase tracking-wider block">New Password</label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 group-focus-within:text-orange-500 transition-colors">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-blue-50 border-2 border-blue-100 rounded-xl py-3 pl-11 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-200 transition-all font-bold tracking-widest"
                  />
                  <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors">
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                    <span>Reset Password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Back options */}
              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => handleRequestOtp()}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                >
                  Resend OTP
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView("forgot_request");
                    setError("");
                    setSuccessMessage("");
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  Change Email
                </button>
              </div>
            </form>
          )}

          {/* Quick Demo Fill - Only show in login view */}
          {view === "login" && (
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
          )}
        </div>

        <div className="mt-6 text-center text-xs text-slate-400 font-semibold">
          Vendmonitor Vending Systems Inc. &copy; 2026 — All Rights Reserved.
        </div>
      </div>
    </div>
  );
}
