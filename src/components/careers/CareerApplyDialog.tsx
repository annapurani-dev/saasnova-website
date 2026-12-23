"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Send, X } from "lucide-react";
import { submitForm } from "@/lib/submitForm";

interface CareerApplyDialogProps {
  open: boolean;
  roleValue: string;
  onClose: () => void;
  /** `sheet` stacks every field in one column and pins the dialog to the bottom on phones. */
  variant?: "modal" | "sheet";
}

export default function CareerApplyDialog({
  open,
  roleValue,
  onClose,
  variant = "modal",
}: CareerApplyDialogProps) {
  const isSheet = variant === "sheet";
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [location, setLocation] = useState("");
  const [whyRole, setWhyRole] = useState("");
  const [background, setBackground] = useState("");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setSubmitted(false);
      setError(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = formRef.current;
    if (form && !form.checkValidity()) {
      form
        .querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
          "[required]"
        )
        .forEach((el) => {
          if (!el.checkValidity()) el.setAttribute("aria-invalid", "true");
          else el.removeAttribute("aria-invalid");
        });
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    try {
      const failure = await submitForm("/api/careers/apply", {
          roleTitle: roleValue || "Open Application",
          firstName,
          lastName,
          email,
          linkedinUrl: linkedin,
          location,
          whyRole,
          background,
        });
      setError(failure);
      if (!failure) {
        setSubmitted(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoSubject = encodeURIComponent(
    `Application: ${roleValue || "Open Application"} — ${firstName} ${lastName}`.trim()
  );
  const mailtoBody = encodeURIComponent(
    `Name: ${firstName} ${lastName}\nEmail: ${email}\nLinkedIn: ${linkedin}\nLocation: ${location}\nRole: ${roleValue}\n\nWhy this role:\n${whyRole}\n\nRelevant background:\n${background || "N/A"}`
  );

  const inputClass = isSheet
    ? "w-full px-3.5 py-3 rounded-xl border border-slate-300 focus:outline-none focus:border-[#008BF8] text-[15px] text-slate-900 bg-white shadow-[inset_0_1px_2px_rgba(15,23,42,0.06),0_2px_0_#cbd5e1]"
    : "w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-[#008BF8] text-xs sm:text-sm text-slate-900 bg-white";
  const labelClass = isSheet
    ? "text-[12px] font-bold text-slate-700 block"
    : "text-[11px] font-bold text-slate-700 block";
  const pairClass = isSheet ? "grid grid-cols-1 gap-3" : "grid grid-cols-2 gap-3";

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className={
        isSheet
          ? "backdrop:bg-slate-950/70 backdrop:backdrop-blur-sm p-0 shadow-2xl w-full max-w-none max-h-[92dvh] mt-auto mb-0 mx-0 rounded-t-3xl border border-slate-200 bg-white overflow-y-auto"
          : "backdrop:bg-slate-950/70 backdrop:backdrop-blur-sm p-0 rounded-3xl shadow-2xl max-w-xl w-full m-auto border border-slate-200 bg-white overflow-hidden"
      }
    >
      <div className={isSheet ? "p-5 pb-8 space-y-4" : "p-5 sm:p-6 space-y-3.5"}>
        {isSheet ? <div className="mx-auto h-1.5 w-11 rounded-full bg-slate-200" aria-hidden="true" /> : null}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#008BF8] block">
              SaaSNOVA CAREER APPLICATION
            </span>
            <h3
              className={`text-base sm:text-lg font-bold text-slate-900 tracking-tight ${isSheet ? "" : "truncate"}`}
            >
              <span className="text-slate-500 font-semibold">Role:</span>{" "}
              <span className="font-black text-slate-900">{roleValue || "Open Application"}</span>
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          {submitted ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-emerald-900">Application Details Prepared!</h4>
                <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                  Click below to dispatch your dossier directly to Jen Dawson &amp; the SaaSNova team via email.
                </p>
              </div>
              <div className="pt-1 flex flex-row items-center justify-center gap-3">
                <a
                  href={`mailto:jen@saasnova.ai?subject=${mailtoSubject}&body=${mailtoBody}`}
                  className="btn-gradient btn-3d inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold text-white shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Dossier via Email</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-700 hover:bg-white transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form ref={formRef} onSubmit={handleSubmit} className={isSheet ? "space-y-3.5" : "space-y-2.5"}>
              <div className={pairClass}>
                <div className="space-y-1">
                  <label className={labelClass}>First Name *</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Enter your first name"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label className={labelClass}>Last Name *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Enter your last name"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className={pairClass}>
                <div className="space-y-1">
                  <label className={labelClass}>Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label className={labelClass}>LinkedIn Profile URL *</label>
                  <input
                    type="url"
                    required
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="Enter your LinkedIn profile URL"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className={labelClass}>Current Location / Timezone *</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter your city and timezone"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1">
                <label className={labelClass}>Why do you want to operate with SaaSNova? *</label>
                <textarea
                  rows={isSheet ? 3 : 2}
                  required
                  value={whyRole}
                  onChange={(e) => setWhyRole(e.target.value)}
                  placeholder="Tell us about your hyperscaler or GTM execution experience"
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="space-y-1">
                <label className={labelClass}>Relevant Deals, Quotas, or Program Milestones *</label>
                <input
                  type="text"
                  required
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  placeholder="Enter relevant deals, quotas or program milestones"
                  className={inputClass}
                />
              </div>

              {error && (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <div
                className={
                  isSheet
                    ? "pt-3 flex flex-col-reverse gap-2.5 border-t border-slate-100"
                    : "pt-2.5 flex items-center justify-end gap-2.5 border-t border-slate-100"
                }
              >
                <button
                  type="button"
                  onClick={onClose}
                  className={
                    isSheet
                      ? "h-[46px] rounded-full border border-slate-200 text-sm font-bold text-slate-700"
                      : "px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  }
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`group inline-flex items-center justify-center gap-1.5 rounded-full px-5 ${isSheet ? "h-[50px] text-sm" : "h-[42px] text-xs sm:text-sm"} font-extrabold text-white cursor-pointer bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] shadow-[0_4px_14px_rgba(250,15,156,0.32)] hover:shadow-[0_6px_20px_rgba(250,15,156,0.45)] hover:-translate-y-0.5 active:scale-[0.98] transition-all disabled:opacity-70`}
                >
                  <span>{submitting ? "Sending…" : "Review & Submit Application"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}
