"use client";

import { useEffect } from "react";
import { KEY_EVENTS, type KeyEventName } from "@/lib/analyticsEvents";
import { trackEvent } from "@/lib/trackEvent";

const BOOK_CALL_TEXT =
  /\b(book|schedule|reserve)\b.*\b(call|demo|session|meeting|consult\w*|strategy|briefing|discovery)\b/i;

function labelOf(el: Element): string {
  return (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
}

function formName(form: HTMLFormElement): string {
  return (
    form.dataset.gaForm ||
    form.id ||
    form.getAttribute("name") ||
    form.getAttribute("aria-label") ||
    form.querySelector("h1,h2,h3,h4")?.textContent?.trim().slice(0, 60) ||
    "form"
  );
}

export default function AnalyticsEvents() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target || target.closest("[data-ga-ignore]")) return;

      const tagged = target.closest<HTMLElement>("[data-ga-event]");
      const taggedName = tagged?.dataset.gaEvent;
      if (taggedName && taggedName in KEY_EVENTS) {
        trackEvent(taggedName as KeyEventName, { cta_text: labelOf(tagged) });
        return;
      }

      const clickable = target.closest<HTMLElement>("a[href], button");
      if (!clickable) return;
      const href = clickable instanceof HTMLAnchorElement ? clickable.href : "";

      if (href.includes("calendly.com") || BOOK_CALL_TEXT.test(labelOf(clickable))) {
        trackEvent("book_call_click", { cta_text: labelOf(clickable), link_url: href || undefined });
        return;
      }
      if (href.startsWith("mailto:")) {
        trackEvent("email_click", { link_url: href.replace(/\?.*$/, "") });
        return;
      }
      if (href.startsWith("http")) {
        const url = new URL(href);
        if (url.host !== window.location.host) {
          trackEvent("outbound_click", { link_domain: url.host, link_url: href.slice(0, 200) });
        }
      }
    };

    const onSubmit = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.closest("[data-ga-ignore], [data-ga-ignore-forms]")) return;
      trackEvent("form_submit", { form_name: formName(form) });
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);

  return null;
}
