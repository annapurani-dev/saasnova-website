import Link from "next/link";
import { ArrowRight, CalendarDays, Mail, ShieldCheck } from "lucide-react";
import LegalToc from "@/components/legal/LegalToc";
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_DOCUMENTS,
  type LegalBlock,
  type LegalDocument,
  type LegalListItem,
} from "@/lib/legalContent";

function withEmailLinks(text: string) {
  const parts = text.split(LEGAL_CONTACT_EMAIL);
  if (parts.length === 1) return text;
  return parts.flatMap((part, index) =>
    index === 0
      ? [part]
      : [
          <a
            key={index}
            href={`mailto:${LEGAL_CONTACT_EMAIL}`}
            className="font-semibold text-[#008BF8] underline-offset-2 hover:underline"
          >
            {LEGAL_CONTACT_EMAIL}
          </a>,
          part,
        ],
  );
}

function ListItem({ item }: { item: LegalListItem }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-br from-[#008BF8] to-[#FA0F9C]" />
      <span>
        {typeof item === "string" ? (
          item
        ) : (
          <>
            <strong className="font-semibold text-slate-900">{item.term}</strong>, {item.text}
          </>
        )}
      </span>
    </li>
  );
}

function Block({ block }: { block: LegalBlock }) {
  if (block.type === "p") {
    return <p>{withEmailLinks(block.text)}</p>;
  }
  if (block.type === "note") {
    return (
      <p className="flex items-start gap-2.5 rounded-xl border border-[#008BF8]/15 bg-[#008BF8]/[0.05] px-4 py-3 text-[14px] font-medium text-slate-800">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#008BF8]" />
        <span>{block.text}</span>
      </p>
    );
  }
  return (
    <div>
      {block.label && <p className="mb-2.5 font-semibold text-slate-900">{block.label}:</p>}
      <ul className="space-y-2">
        {block.items.map((item) => (
          <ListItem key={typeof item === "string" ? item : item.term} item={item} />
        ))}
      </ul>
    </div>
  );
}

export default function LegalPage({ doc }: { doc: LegalDocument }) {
  const otherDoc = LEGAL_DOCUMENTS.find((d) => d.slug !== doc.slug)!;

  return (
    <div className="relative isolate overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-[420px] w-full max-w-5xl -translate-x-1/2 bg-gradient-to-b from-[#008BF8]/[0.12] via-[#FA0F9C]/[0.06] to-transparent blur-3xl"
      />

      <header className="mx-auto max-w-6xl px-4 pb-8 pt-12 text-center sm:px-6 sm:pb-10 sm:pt-16 lg:px-8">
        <nav
          aria-label="Legal documents"
          className="inline-flex rounded-full border border-slate-200/80 bg-white/80 p-1 shadow-sm backdrop-blur"
        >
          {LEGAL_DOCUMENTS.map((d) => {
            const active = d.slug === doc.slug;
            return (
              <Link
                key={d.slug}
                href={d.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-4 py-1.5 text-[12px] font-bold transition-all sm:text-[13px] ${
                  active
                    ? "bg-gradient-to-r from-[#008BF8] to-[#0070D1] text-white shadow-[0_2px_10px_rgba(0,139,248,0.3)]"
                    : "text-slate-500 hover:text-[#008BF8]"
                }`}
              >
                {d.title}
              </Link>
            );
          })}
        </nav>

        <h1 className="mt-6 text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-[48px]">
          {doc.title}
        </h1>
        <p className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500">
          <CalendarDays className="h-3.5 w-3.5" />
          Last updated {doc.lastUpdated}
        </p>
        <p className="mx-auto mt-5 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base lg:text-[17px]">
          {doc.intro}
        </p>

        <ul className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
          {doc.highlights.map((highlight) => (
            <li
              key={highlight}
              className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 text-[13px] font-medium leading-snug text-slate-700 shadow-[0_2px_12px_rgba(15,23,42,0.04)] backdrop-blur"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#008BF8]/12 to-[#FA0F9C]/10 text-[#008BF8]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              {highlight}
            </li>
          ))}
        </ul>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-16 sm:px-6 sm:pb-20 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-10 lg:px-8">
        <aside className="sticky top-24 z-20 self-start lg:top-32 lg:z-auto">
          <LegalToc
            items={[
              ...doc.sections.map(({ id, title }) => ({ id, title })),
              { id: "contact", title: "Contact Us" },
            ]}
          />
        </aside>

        <article className="rounded-3xl border border-slate-200/80 bg-white/95 shadow-[0_4px_24px_rgba(15,23,42,0.05)]">
          {doc.sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-44 lg:scroll-mt-32 border-b border-slate-100 px-5 py-7 sm:px-8 sm:py-8 lg:px-10"
            >
              <h2 className="flex items-center gap-3 text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#008BF8] to-[#6C4BF4] font-mono text-[12px] font-bold text-white shadow-[0_2px_8px_rgba(0,139,248,0.25)]">
                  {index + 1}
                </span>
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-slate-600">
                {section.blocks.map((block, blockIndex) => (
                  <Block key={blockIndex} block={block} />
                ))}
              </div>
            </section>
          ))}

          <section id="contact" className="scroll-mt-44 lg:scroll-mt-32 p-5 sm:p-8 lg:p-10">
            <div className="relative overflow-hidden rounded-2xl bg-[#0F1923] p-6 text-white sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#FA0F9C]/25 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-[#008BF8]/25 blur-3xl"
              />
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="flex items-center gap-3 text-lg font-extrabold sm:text-xl">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FA0F9C] to-[#C8008A] font-mono text-[12px] font-bold text-white">
                      {doc.sections.length + 1}
                    </span>
                    Contact Us
                  </h2>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-300">{doc.contactPrompt}</p>
                  <p className="mt-3 text-[13px] text-slate-400">
                    SaaSNova ·{" "}
                    <Link href="/" className="text-slate-200 hover:text-white">
                      saasnova.ai
                    </Link>
                  </p>
                </div>
                <a
                  href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                  className="inline-flex h-[46px] shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FA0F9C] to-[#C8008A] px-5 text-sm font-extrabold text-white shadow-[0_4px_18px_rgba(250,15,156,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_26px_rgba(250,15,156,0.5)]"
                >
                  <Mail className="h-4 w-4" />
                  {LEGAL_CONTACT_EMAIL}
                </a>
              </div>
            </div>

            <Link
              href={otherDoc.href}
              className="group mt-4 flex items-center justify-between rounded-2xl border border-slate-200/80 px-5 py-4 transition-all hover:border-[#008BF8]/40 hover:shadow-[0_8px_24px_rgba(0,139,248,0.1)]"
            >
              <span>
                <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Also read
                </span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900">{otherDoc.title}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-[#008BF8] transition-transform group-hover:translate-x-1" />
            </Link>
          </section>
        </article>
      </div>
    </div>
  );
}
