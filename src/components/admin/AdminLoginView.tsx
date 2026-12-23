"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ChevronRight,
} from "lucide-react";
import SiteBackdrop from "@/components/SiteBackdrop";

/** Reset codes are sent by email, so the links stay hidden until email sending is set up. */
const SHOW_PASSWORD_RESET: boolean = false;

type AuthMode = "login" | "forgot" | "reset" | "change";

interface AdminLoginViewProps {
  onLoginSuccess: (username: string, rememberMe?: boolean) => void;
}

export default function AdminLoginView({ onLoginSuccess }: AdminLoginViewProps) {
  const [mode, setMode] = useState<AuthMode>("login");

  // Form Fields
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  // Password Visibility Toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Forgot Password Fields
  const [forgotEmail, setForgotEmail] = useState("");

  // Reset Password Fields
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Feedback & Loading States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Clear messages when switching modes
  useEffect(() => {
    setErrorMessage(null);
    setSuccessMessage(null);
  }, [mode]);

  // Handle Login Submit
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim() || !password.trim()) {
      setErrorMessage("Please enter both your email and password.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: username.trim(),
          password,
          rememberMe,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(data.error || "Invalid email or password.");
        return;
      }

      if (data.mustChangePassword) {
        setNewPassword("");
        setConfirmPassword("");
        setMode("change");
        return;
      }

      setSuccessMessage("Signed in successfully. Opening dashboard...");
      setTimeout(() => {
        onLoginSuccess(data.user?.email || username.trim(), rememberMe);
      }, 250);
    } catch {
      setErrorMessage("Network error while signing in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const passwordPolicyError = (value: string) =>
    value.length < 12 || !/[a-z]/.test(value) || !/[A-Z]/.test(value) || !/[0-9]/.test(value)
      ? "Password must be at least 12 characters and include upper and lower case letters and a number."
      : null;

  // Handle First Sign-in Password Change
  const handleChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const policyError = passwordPolicyError(newPassword);
    if (policyError) {
      setErrorMessage(policyError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please re-enter.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: password, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMessage(data.error || "Unable to update your password.");
        return;
      }
      setPassword("");
      setSuccessMessage("Password updated. Opening dashboard...");
      setTimeout(() => {
        onLoginSuccess(data.user?.email || username.trim(), rememberMe);
      }, 250);
    } catch {
      setErrorMessage("Network error while updating your password.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Forgot Password Submit
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!forgotEmail.trim()) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(data.error || "Unable to send reset request.");
        return;
      }

      const devHint = data.devResetCode ? ` (Dev code: ${data.devResetCode})` : "";
      setSuccessMessage(
        `${data.message || `Password reset instructions sent to ${forgotEmail}.`}${devHint}`
      );
    } catch {
      setErrorMessage("Network error while requesting password reset.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Reset Password Submit
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!resetToken.trim()) {
      setErrorMessage("Please enter your reset code.");
      return;
    }

    const policyError = passwordPolicyError(newPassword);
    if (policyError) {
      setErrorMessage(policyError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please re-enter.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: resetToken.trim(),
          newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(data.error || "Invalid or expired reset code.");
        return;
      }

      setPassword(newPassword);
      setSuccessMessage("Password reset successfully! Returning to sign in...");
      setTimeout(() => {
        setMode("login");
        setNewPassword("");
        setConfirmPassword("");
        setResetToken("");
        setSuccessMessage("Your password has been updated. You can now sign in.");
      }, 900);
    } catch {
      setErrorMessage("Network error while resetting password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between relative overflow-hidden font-sans antialiased text-[#0F1923]">
      {/* SaaSNova Brand Backdrop (Crisp white + blue & pink subtle ambient glows + architectural grid) */}
      <SiteBackdrop />

      {/* Main Authentication Container */}
      <main className="relative z-10 w-full max-w-[450px] mx-auto px-4 py-8 sm:py-12 flex-1 flex flex-col justify-center">
        
        {/* Modal / Card */}
        <div className="relative bg-white/95 backdrop-blur-xl rounded-[32px] border border-slate-200/80 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.12),0_4px_24px_rgba(15,23,42,0.04)] p-7 sm:p-10 space-y-6">

          {/* ── LOGO INSIDE LOGIN BOX IN VISIBLE SIZE ── */}
          <div className="flex flex-col items-center pt-1">
            <Link href="/" className="inline-block transition-transform hover:scale-[1.02]">
              <Image
                src="/logo-color.png"
                alt="SaaSNova"
                width={260}
                height={82}
                priority
                className="h-11 sm:h-12 w-auto object-contain drop-shadow-2xs"
              />
            </Link>
          </div>

          {/* Heading and Subtitle */}
          <div className="text-center space-y-1.5 -mt-1">
            <h1 className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight">
              {mode === "login" && "Welcome Back"}
              {mode === "forgot" && "Reset Password"}
              {mode === "reset" && "Set New Password"}
              {mode === "change" && "Choose Your Password"}
            </h1>

            <p className="text-xs sm:text-sm text-slate-500">
              {mode === "login" && "Access your SaaSNova Admin Dashboard"}
              {mode === "forgot" && "Enter your email to receive password reset instructions"}
              {mode === "reset" && "Enter your verification code and set a new password"}
              {mode === "change" &&
                "You signed in with a temporary password. Set your own password to continue."}
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2.5 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2.5 animate-in fade-in duration-150">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#10B981]" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════════
              MODE 1: SIGN IN / LOGIN FORM
              ════════════════════════════════════════════════════════════ */}
          {mode === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4 pt-1">
              {/* Email / Username Input */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-500">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full pl-10 pr-3.5 py-3 text-sm rounded-2xl border border-slate-200/90 bg-slate-50/40 hover:bg-white focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-500">
                    Password
                  </label>
                  {SHOW_PASSWORD_RESET && (
                    <button
                      type="button"
                      onClick={() => setMode("forgot")}
                      className="text-[11px] font-bold tracking-wider uppercase text-[#008BF8] hover:text-[#0077D6] hover:underline cursor-pointer"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-3 text-sm rounded-2xl border border-slate-200/90 bg-slate-50/40 hover:bg-white focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 p-1 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#008BF8] focus:ring-[#008BF8] cursor-pointer"
                  />
                  <span className="text-xs text-slate-600 font-medium">Remember me</span>
                </label>

                {SHOW_PASSWORD_RESET && (
                  <button
                    type="button"
                    onClick={() => setMode("reset")}
                    className="text-xs text-slate-500 hover:text-[#008BF8] hover:underline transition-colors cursor-pointer"
                  >
                    Reset password
                  </button>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 rounded-2xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-sm sm:text-base font-bold shadow-[0_6px_20px_rgba(0,139,248,0.32)] hover:shadow-[0_8px_25px_rgba(0,139,248,0.42)] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed group"
                >
                  {isLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Signing in...</span>
                    </span>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* ════════════════════════════════════════════════════════════
              MODE 2: FORGOT PASSWORD FORM
              ════════════════════════════════════════════════════════════ */}
          {mode === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="space-y-4 pt-1">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-500">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your registered email address"
                    className="w-full pl-10 pr-3.5 py-3 text-sm rounded-2xl border border-slate-200/90 bg-slate-50/40 hover:bg-white focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 rounded-2xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-sm sm:text-base font-bold shadow-[0_6px_20px_rgba(0,139,248,0.32)] hover:shadow-[0_8px_25px_rgba(0,139,248,0.42)] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Sending link...</span>
                    </span>
                  ) : (
                    <>
                      <span>Send Reset Link</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <div className="pt-3 text-center">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              </div>
            </form>
          )}

          {/* ════════════════════════════════════════════════════════════
              MODE 3: RESET PASSWORD FORM
              ════════════════════════════════════════════════════════════ */}
          {mode === "reset" && (
            <form onSubmit={handleResetSubmit} className="space-y-4 pt-1">
              {/* Reset Code */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-500">
                  Reset Code
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Enter the code sent to your email"
                    className="w-full pl-10 pr-3.5 py-3 text-sm rounded-2xl border border-slate-200/90 bg-slate-50/40 hover:bg-white focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-500">
                  New Password
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter a new password"
                    className="w-full pl-10 pr-11 py-3 text-sm rounded-2xl border border-slate-200/90 bg-slate-50/40 hover:bg-white focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 p-1 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  At least 12 characters, with upper and lower case letters and a number.
                </p>
              </div>

              {/* Confirm New Password */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-500">
                  Confirm Password
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full pl-10 pr-11 py-3 text-sm rounded-2xl border border-slate-200/90 bg-slate-50/40 hover:bg-white focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 p-1 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 rounded-2xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-sm sm:text-base font-bold shadow-[0_6px_20px_rgba(0,139,248,0.32)] hover:shadow-[0_8px_25px_rgba(0,139,248,0.42)] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Updating password...</span>
                    </span>
                  ) : (
                    <>
                      <span>Update Password</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <div className="pt-3 text-center">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              </div>
            </form>
          )}

          {mode === "change" && (
            <form onSubmit={handleChangeSubmit} className="space-y-4 pt-1">
              {(
                [
                  ["New Password", newPassword, setNewPassword, showNewPassword, setShowNewPassword, "12+ characters, upper & lower case, a number"],
                  ["Confirm Password", confirmPassword, setConfirmPassword, showConfirmPassword, setShowConfirmPassword, "Re-enter your new password"],
                ] as const
              ).map(([label, value, setValue, visible, setVisible, placeholder]) => (
                <div key={label} className="space-y-1.5">
                  <label className="block text-[11px] font-bold tracking-wider uppercase text-slate-500">
                    {label}
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={visible ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      placeholder={placeholder}
                      className="w-full pl-10 pr-11 py-3 text-sm rounded-2xl border border-slate-200/90 bg-slate-50/40 hover:bg-white focus:bg-white focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 focus:outline-hidden transition-all text-slate-900 placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setVisible(!visible)}
                      aria-label={visible ? "Hide password" : "Show password"}
                      className="absolute right-3.5 p-1 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 rounded-2xl bg-[#008BF8] hover:bg-[#0077D6] text-white text-sm sm:text-base font-bold shadow-[0_6px_20px_rgba(0,139,248,0.32)] hover:shadow-[0_8px_25px_rgba(0,139,248,0.42)] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isLoading ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving password...</span>
                    </span>
                  ) : (
                    <>
                      <span>Save Password &amp; Continue</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              <div className="pt-3 text-center">
                <button
                  type="button"
                  onClick={() => {
                    void fetch("/api/auth/logout", { method: "POST" });
                    setPassword("");
                    setMode("login");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              </div>
            </form>
          )}

        </div>
      </main>

      {/* Footer copyright */}
      <footer className="relative z-10 w-full py-6 text-center text-xs text-slate-400">
        <p>© 2026 SaaSNova Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}
