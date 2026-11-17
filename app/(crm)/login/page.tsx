"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Eye, EyeOff, KeyRound, X, CheckCircle, AlertCircle } from "lucide-react";
import { resetAdminPasswordDirectly } from "@/lib/api";

export default function CRMLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginType, setLoginType] = useState<"admin" | "user">("admin");
  const [loading, setLoading] = useState(false);

  // Reset Password Modal State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      const baseUrl =
        process.env.NEXT_PUBLIC_BACKEND_URL ||
        "https://api.nrkinfotech.com/api";

      const endpoint =
        loginType === "admin"
          ? `${baseUrl}/crm/auth/login`
          : `${baseUrl}/crm/users/login`;

      console.log("API URL:", endpoint);

      const res = await axios.post(endpoint, {
        email,
        password,
      });

      const token = res.data.token;

      localStorage.setItem("crmToken", token);
      localStorage.setItem(
        "crmUser",
        JSON.stringify(res.data.admin || res.data.user)
      );

      router.push("/dashboard");
    } catch (error) {
      console.log(error);
      alert("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMessage(null);

    if (!resetEmail || !resetNewPassword || !resetConfirmPassword) {
      setResetMessage({
        type: "error",
        text: "Please fill in all fields",
      });
      return;
    }

    if (resetNewPassword.length < 6) {
      setResetMessage({
        type: "error",
        text: "New password must be at least 6 characters",
      });
      return;
    }

    if (resetNewPassword !== resetConfirmPassword) {
      setResetMessage({
        type: "error",
        text: "Passwords do not match",
      });
      return;
    }

    setResetLoading(true);
    try {
      const res = await resetAdminPasswordDirectly(resetEmail, resetNewPassword);
      setResetMessage({
        type: "success",
        text: res.message || "Password reset successfully! You can now log in.",
      });

      // Pre-fill email and clear inputs
      setEmail(resetEmail);
      setTimeout(() => {
        setShowResetModal(false);
        setResetEmail("");
        setResetNewPassword("");
        setResetConfirmPassword("");
        setResetMessage(null);
      }, 2000);
    } catch (err: any) {
      setResetMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to reset admin password",
      });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4">
      <form
        onSubmit={handleLogin}
        className="bg-white p-10 rounded-3xl shadow-2xl w-full max-w-md border border-gray-100"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold mb-2 text-center bg-gradient-to-r from-green-700 to-emerald-900 bg-clip-text text-transparent">
            NRK CRM
          </h1>
          <p className="text-gray-500 text-sm">
            {loginType === "admin" ? "Admin Login" : "User Login"}
          </p>
        </div>

        {/* Login Type Toggle */}
        <div className="flex gap-2 mb-8 p-1 bg-gray-100 rounded-xl">
          <button
            type="button"
            onClick={() => setLoginType("admin")}
            className={`flex-1 py-3 rounded-lg font-medium transition-all ${
              loginType === "admin"
                ? "bg-white text-green-700 shadow-md font-bold"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => setLoginType("user")}
            className={`flex-1 py-3 rounded-lg font-medium transition-all ${
              loginType === "user"
                ? "bg-white text-green-700 shadow-md font-bold"
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            User
          </button>
        </div>

        <div className="mb-5">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Email
          </label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white placeholder-gray-400 font-medium"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white placeholder-gray-400 font-medium"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Forgot / Reset Password link */}
        <div className="flex justify-end mb-6">
          <button
            type="button"
            onClick={() => {
              setResetEmail(email);
              setShowResetModal(true);
              setResetMessage(null);
            }}
            className="text-xs font-semibold text-green-700 hover:text-green-800 hover:underline transition-colors"
          >
            Forgot or reset admin password?
          </button>
        </div>

        <button
          disabled={loading}
          className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 rounded-xl font-semibold hover:from-green-700 hover:to-green-800 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-center text-gray-400 text-xs mt-6">
          Secure login powered by NRK Infotech
        </p>
      </form>

      {/* RESET ADMIN PASSWORD MODAL */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 md:p-8 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between border-b pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
                  <KeyRound size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Reset Admin Password
                  </h3>
                  <p className="text-xs text-gray-500">
                    Set a new password for your admin account
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Admin Email Address *
                </label>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="admin@nrkinfotech.com"
                  required
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white placeholder-gray-400 font-medium text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  New Password * (min 6 characters)
                </label>
                <div className="relative">
                  <input
                    type={showResetPassword ? "text" : "password"}
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    required
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white placeholder-gray-400 font-medium text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1"
                  >
                    {showResetPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Confirm New Password *
                </label>
                <input
                  type={showResetPassword ? "text" : "password"}
                  value={resetConfirmPassword}
                  onChange={(e) => setResetConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  required
                  className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-gray-900 bg-white placeholder-gray-400 font-medium text-sm"
                />
              </div>

              {resetMessage && (
                <div
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm ${
                    resetMessage.type === "success"
                      ? "bg-green-50 text-green-700 border-green-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {resetMessage.type === "success" ? (
                    <CheckCircle size={18} className="shrink-0" />
                  ) : (
                    <AlertCircle size={18} className="shrink-0" />
                  )}
                  <span>{resetMessage.text}</span>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold text-sm transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold text-sm shadow-md hover:from-green-700 hover:to-green-800 disabled:opacity-50 transition-all"
                >
                  {resetLoading ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}