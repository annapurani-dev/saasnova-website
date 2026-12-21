"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Save } from "lucide-react";

interface AdminFloatingSaveBarProps {
  pageTitle: string;
  dirty: boolean;
  saving: boolean;
  onSave: () => Promise<boolean>;
  onDiscard: () => void;
}

export default function AdminFloatingSaveBar({
  pageTitle,
  dirty,
  saving,
  onSave,
  onDiscard,
}: AdminFloatingSaveBarProps) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (!dirty && !saving) setOpen(false);
  }, [dirty, saving]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!dirty && !saving) return null;

  const handleSave = async () => {
    const ok = await onSave();
    if (ok) setOpen(false);
  };

  const handleDiscard = () => {
    onDiscard();
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 sm:bottom-6 sm:right-6 inline-flex items-center gap-2.5 rounded-full border border-amber-300 bg-[#070D1E] hover:bg-[#0F1923] px-4 py-2.5 text-xs font-bold text-white shadow-[0_14px_34px_rgba(7,13,30,0.28)] transition cursor-pointer"
      >
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-amber-400" />
        </span>
        <span>{saving ? "Saving…" : "Unsaved changes"}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="floating-save-dialog-title"
        onClose={() => {
          if (dialogRef.current) {
            dialogRef.current.returnValue = "";
          }
          if (!saving) setOpen(false);
        }}
        className="sn-modal m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-0 text-[#0F1923] shadow-2xl"
      >
        <div className="p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h1
                id="floating-save-dialog-title"
                className="text-base font-bold text-[#0F1923]"
              >
                Unsaved changes
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Save your edits on <span className="font-semibold text-[#0F1923]">{pageTitle}</span> to publish them live, or discard to revert to the last saved version.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              autoFocus
              disabled={saving}
              onClick={() => setOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-[#F5F7FB] text-xs font-semibold text-slate-700 transition cursor-pointer whitespace-nowrap disabled:opacity-50 sm:mr-auto"
            >
              Keep editing
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleDiscard}
              className="h-9 px-3.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 transition cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              Discard
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[#008BF8] hover:bg-[#0077D6] text-white text-xs font-bold transition cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5 shrink-0" />
              <span>{saving ? "Saving…" : "Save changes"}</span>
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
