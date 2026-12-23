"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Send, Cloud } from "lucide-react";
import { submitForm } from "@/lib/submitForm";

type InquiryType = "service" | "partnership";

const TARGET_CLOUDS = ["AWS", "Azure", "GCP", "Multiple"] as const;

const MARKETPLACE_STATUSES = [
  "Listed on Multiple Clouds",
  "Listing in Progress",
  "Not Yet Listed",
] as const;

const SERVICE_INTERESTS = [
  "PDMaaS (Partner Development)",
  "PMMaaS (Partner Marketing)",
  "PALaaS (Alliance Leadership)",
  "Ignite (1-Month Sprint)",
  "SuperNova (4-Month Sprint)",
  "NovaX (6-Month Sprint)",
  "Not Sure / Need Guidance",
] as const;

const PARTNER_ORG_TYPES = [
  "Cloud Alliance / Hyperscaler Team",
  "System Integrator (SI / GSI)",
  "ISV / SaaS Technology Partner",
  "Channel / Reseller Partner",
  "Other Strategic Partner",
] as const;

const PARTNER_ECOSYSTEMS = [
  "AWS Ecosystem",
  "Azure Ecosystem",
  "Google Cloud Ecosystem",
  "Multi-Cloud Ecosystem",
] as const;

const PARTNER_FOCUS_AREAS = [
  "Joint Co-Sell Collaboration",
  "Marketplace / Tech Integration",
  "Referral & Co-Marketing",
  "Strategic Alliance",
  "General Partnership Inquiry",
] as const;

export default function ContactInquiryForm() {
  const searchParams = useSearchParams();

  const [inquiryType, setInquiryType] = useState<InquiryType>("service");
  const [isHyperscalerMode, setIsHyperscalerMode] = useState(false);
  const [selectedClouds, setSelectedClouds] = useState<string[]>(["AWS"]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    targetCloud: "",
    marketplaceStatus: "",
    serviceInterest: "",
    partnerOrgType: "",
    partnerEcosystem: "",
    partnerFocus: "",
    jobTitle: "",
    division: "",
    officeLocation: "",
    message: "",
  });

  useEffect(() => {
    const typeParam = searchParams.get("type");
    const modeParam = searchParams.get("mode");
    const cloudParam = searchParams.get("cloud");

    if (typeParam === "partnership") {
      setInquiryType("partnership");
    }

    if (modeParam === "hyperscaler") {
      setIsHyperscalerMode(true);
      setFormData((prev) => ({
        ...prev,
        partnerOrgType: "Cloud Alliance / Hyperscaler Team",
        partnerFocus: "Joint Co-Sell Collaboration",
      }));

      if (cloudParam) {
        const normalized =
          cloudParam.toLowerCase() === "azure"
            ? "Azure"
            : cloudParam.toLowerCase() === "gcp"
              ? "Google Cloud"
              : "AWS";
        setSelectedClouds([normalized]);
        setFormData((prev) => ({
          ...prev,
          partnerEcosystem: `${normalized} Ecosystem`,
        }));
      }
    }
  }, [searchParams]);

  const toggleHyperscalerCloud = (cloud: string) => {
    setSelectedClouds((prev) => {
      const next = prev.includes(cloud)
        ? prev.filter((c) => c !== cloud)
        : [...prev, cloud];
      return next.length > 0 ? next : [cloud];
    });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "partnerOrgType") {
      setIsHyperscalerMode(value === "Cloud Alliance / Hyperscaler Team");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const failure = await submitForm("/api/leads", {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          company: formData.company,
          inquiryType: inquiryType === "partnership" ? "partnership" : "lead",
          targetCloud:
            inquiryType === "service"
              ? formData.targetCloud || "AWS"
              : isHyperscalerMode
              ? selectedClouds.join(", ")
              : formData.partnerEcosystem || "AWS",
          marketplaceStatus: formData.marketplaceStatus,
          serviceInterest: formData.serviceInterest,
          partnerOrgType: formData.partnerOrgType,
          partnerEcosystem: formData.partnerEcosystem,
          partnerFocus: formData.partnerFocus,
          jobTitle: formData.jobTitle,
          division: formData.division,
          officeLocation: formData.officeLocation,
          message: formData.message,
          pageUri: typeof window !== "undefined" ? window.location.href : undefined,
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
              Message sent successfully.
            </h3>
            <p className="text-[14px] text-slate-600 max-w-md mx-auto leading-relaxed">
              Thank you for reaching out. Jen Dawson and our cloud execution team will review your details and respond within 24 hours.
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
                  targetCloud: "",
                  marketplaceStatus: "",
                  serviceInterest: "",
                  partnerOrgType: "",
                  partnerEcosystem: "",
                  partnerFocus: "",
                  jobTitle: "",
                  division: "",
                  officeLocation: "",
                  message: "",
                });
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Send Another Message
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center">
              Nature of Inquiry <span className="text-[#FA0F9C] ml-1">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80">
              <button
                type="button"
                onClick={() => {
                  setInquiryType("service");
                  setIsHyperscalerMode(false);
                }}
                className={`py-2.5 px-3 rounded-xl font-bold text-xs sm:text-[13px] transition-all cursor-pointer ${
                  inquiryType === "service"
                    ? "bg-white text-[#008BF8] shadow-[0_2px_8px_rgba(0,139,248,0.18),0_1px_0_#cbd5e1]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Service Inquiry
              </button>
              <button
                type="button"
                onClick={() => setInquiryType("partnership")}
                className={`py-2.5 px-3 rounded-xl font-bold text-xs sm:text-[13px] transition-all cursor-pointer ${
                  inquiryType === "partnership"
                    ? "bg-white text-[#008BF8] shadow-[0_2px_8px_rgba(0,139,248,0.18),0_1px_0_#cbd5e1]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Partnership Inquiry
              </button>
            </div>
          </div>

          {isHyperscalerMode && inquiryType === "partnership" && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-sky-50 to-blue-50/70 border border-sky-200 text-xs text-sky-900 font-semibold animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-[#008BF8]" />
                <span>Hyperscaler Field Co-Sell Registration Mode</span>
              </div>
              <span className="text-[10px] font-mono uppercase bg-white px-2 py-0.5 rounded-md border border-sky-200 text-[#008BF8] font-bold">
                {selectedClouds.join(" · ") || "AWS"}
              </span>
            </div>
          )}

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
                Corporate Work Email <span className="text-[#FA0F9C] ml-1">*</span>
              </label>
              <input
                type="email"
                required
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder={
                  isHyperscalerMode
                    ? "Enter your corporate email address"
                    : "Enter your work email address"
                }
                style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center">
                {isHyperscalerMode ? "Cloud Organization" : "Company Name"}{" "}
                <span className="text-[#FA0F9C] ml-1">*</span>
              </label>
              <input
                type="text"
                required
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder={
                  isHyperscalerMode
                    ? "Enter your cloud organization"
                    : "Enter your company name"
                }
                style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all"
              />
            </div>
          </div>

          {inquiryType === "service" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center">
                    Target Cloud Marketplace <span className="text-[#FA0F9C] ml-1">*</span>
                  </label>
                  <select
                    required
                    name="targetCloud"
                    value={formData.targetCloud}
                    onChange={handleChange}
                    style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all cursor-pointer"
                  >
                    <option value="" disabled>Select target cloud marketplace...</option>
                    {TARGET_CLOUDS.map((cloud) => (
                      <option key={cloud} value={cloud}>
                        {cloud}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center">
                    Current Marketplace Status <span className="text-[#FA0F9C] ml-1">*</span>
                  </label>
                  <select
                    required
                    name="marketplaceStatus"
                    value={formData.marketplaceStatus}
                    onChange={handleChange}
                    style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all cursor-pointer"
                  >
                    <option value="" disabled>Select current status...</option>
                    {MARKETPLACE_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center">
                  Primary Service of Interest <span className="text-[#FA0F9C] ml-1">*</span>
                </label>
                <select
                  required
                  name="serviceInterest"
                  value={formData.serviceInterest}
                  onChange={handleChange}
                  style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all cursor-pointer"
                >
                  <option value="" disabled>Select service or sprint program...</option>
                  {SERVICE_INTERESTS.map((service) => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : isHyperscalerMode ? (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>Cloud Hyperscaler Alignment <span className="text-[#FA0F9C]">*</span></span>
                  <span className="text-[10px] font-mono font-bold text-[#008BF8] bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
                    Multi-Cloud Selectable
                  </span>
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {["AWS", "Azure", "Google Cloud"].map((c) => {
                    const active = selectedClouds.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleHyperscalerCloud(c)}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          active
                            ? "bg-sky-50 border-[#008BF8] text-[#008BF8] shadow-xs"
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 ${
                            active ? "text-[#008BF8]" : "text-slate-300"
                          }`}
                        />
                        <span>{c}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center">
                    Job Title <span className="text-[#FA0F9C] ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    name="jobTitle"
                    value={formData.jobTitle}
                    onChange={handleChange}
                    placeholder="Enter your job title"
                    style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center">
                    Division / Office Location <span className="text-[#FA0F9C] ml-1">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    name="division"
                    value={formData.division}
                    onChange={handleChange}
                    placeholder="Enter your division and office location"
                    style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all"
                  />
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center">
                    Partner Organization Type <span className="text-[#FA0F9C] ml-1">*</span>
                  </label>
                  <select
                    required
                    name="partnerOrgType"
                    value={formData.partnerOrgType}
                    onChange={handleChange}
                    style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all cursor-pointer"
                  >
                    <option value="" disabled>Select partner organization type...</option>
                    {PARTNER_ORG_TYPES.map((org) => (
                      <option key={org} value={org}>
                        {org}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center">
                    Target Ecosystem <span className="text-[#FA0F9C] ml-1">*</span>
                  </label>
                  <select
                    required
                    name="partnerEcosystem"
                    value={formData.partnerEcosystem}
                    onChange={handleChange}
                    style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all cursor-pointer"
                  >
                    <option value="" disabled>Select target cloud ecosystem...</option>
                    {PARTNER_ECOSYSTEMS.map((eco) => (
                      <option key={eco} value={eco}>
                        {eco}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center">
                  Partnership Focus Area <span className="text-[#FA0F9C] ml-1">*</span>
                </label>
                <select
                  required
                  name="partnerFocus"
                  value={formData.partnerFocus}
                  onChange={handleChange}
                  style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all cursor-pointer"
                >
                  <option value="" disabled>Select partnership focus...</option>
                  {PARTNER_FOCUS_AREAS.map((focus) => (
                    <option key={focus} value={focus}>
                      {focus}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center">
              {isHyperscalerMode
                ? "Target Opportunity or Account Details"
                : "Message Details"}{" "}
              <span className="text-[#FA0F9C] ml-1">*</span>
            </label>
            <textarea
              rows={3}
              required
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder={
                isHyperscalerMode
                  ? "Share details about active ISV accounts, target workload, or co-sell alignment goals..."
                  : inquiryType === "service"
                    ? "Describe your cloud marketplace status, co-sell blockers, or goals..."
                    : "Describe your platform, partnership proposal, or co-sell alignment ideas..."
              }
              style={{ boxShadow: "inset 0 1px 2px rgba(15, 23, 42, 0.06), 0 2px 0 #cbd5e1" }}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50/60 hover:bg-white focus:bg-white text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-[#008BF8] focus:ring-2 focus:ring-[#008BF8]/15 transition-all resize-none"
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
                  <span>
                    {isHyperscalerMode
                      ? "Register Hyperscaler Co-Sell Alignment"
                      : "Send Message"}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </>
  );
}
