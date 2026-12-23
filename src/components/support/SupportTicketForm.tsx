"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { submitForm } from "@/lib/submitForm";

const SUPPORT_CATEGORIES = [
  "Partner Development (PDM) & Co-Sell",
  "Partner Marketing (PMM) & Content",
  "Alliance Leadership (PAL) & Strategy",
  "Billing & Account Management",
  "General Support & Inquiries",
] as const;

export default function SupportTicketForm() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    category: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const failure = await submitForm("/api/support", {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          company: formData.company,
          category: formData.category,
          priority: "medium",
          message: formData.message,
          pageUri:
            typeof window !== "undefined"
              ? window.location.href
              : "https://www.saasnova.ai/support",
        });
      setError(failure);

      if (!failure) {
        setSubmitted(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {submitted ? (
        <div className="py-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Ticket submitted successfully.
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              Your request has been logged. Our cloud GTM support team will reach out to you within our guaranteed 24-hour SLA.
            </p>
          </div>
          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setFormData({
                  firstName: "",
                  lastName: "",
                  email: "",
                  company: "",
                  category: "",
                  message: "",
                });
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Submit Another Ticket
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center">
                First Name <span className="text-[#FA0F9C] ml-1">*</span>
              </label>
              <input
                type="text"
                required
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Enter your first name"
                style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center">
                Last Name <span className="text-[#FA0F9C] ml-1">*</span>
              </label>
              <input
                type="text"
                required
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Enter your last name"
                style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center">
                Work Email <span className="text-[#FA0F9C] ml-1">*</span>
              </label>
              <input
                type="email"
                required
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your work email address"
                style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center">
                Company Name <span className="text-[#FA0F9C] ml-1">*</span>
              </label>
              <input
                type="text"
                required
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="Enter your company name"
                style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center">
              Category <span className="text-[#FA0F9C] ml-1">*</span>
            </label>
            <select
              required
              name="category"
              value={formData.category}
              onChange={handleChange}
              style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all cursor-pointer"
            >
              <option value="" disabled>Select your issue category...</option>
              {SUPPORT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center">
              Issue Description <span className="text-[#FA0F9C] ml-1">*</span>
            </label>
            <textarea
              rows={4}
              required
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Enter detailed description of your issue, partner motion, or support needed..."
              style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
              {error}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl h-[52px] text-sm sm:text-base font-extrabold text-white cursor-pointer transition-all disabled:opacity-70 bg-gradient-to-r from-[#FA0F9C] via-[#E60085] to-[#C8008A] hover:from-[#FF26A8] hover:to-[#D90094] shadow-[0_1px_0_#9d006c,0_2px_0_#85005b,0_3px_0_#6e004a,0_10px_25px_rgba(250,15,156,0.38)] hover:shadow-[0_14px_30px_rgba(250,15,156,0.5)] hover:-translate-y-0.5 active:translate-y-1 active:shadow-xs"
            >
              {loading ? (
                <span>Sending…</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Ticket</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
