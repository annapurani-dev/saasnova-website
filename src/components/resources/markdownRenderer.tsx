import React from "react";

function renderInlineFormatted(text: string): React.ReactNode {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function renderMarkdownBlocks(markdownText: string, emptyPlaceholder?: string) {
  if (!markdownText.trim()) {
    if (!emptyPlaceholder) return null;
    return (
      <div className="py-10 text-center text-slate-400 text-xs italic border border-dashed border-slate-200 rounded-xl">
        {emptyPlaceholder}
      </div>
    );
  }

  const lines = markdownText.split("\n");
  return (
    <div className="space-y-2">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={`sp-${idx}`} className="h-1.5" />;

        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="text-lg sm:text-xl font-black text-slate-900 tracking-tight pt-3"
            >
              {renderInlineFormatted(trimmed.replace(/^##\s+/, ""))}
            </h2>
          );
        }

        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={idx} className="text-base font-bold text-slate-800 pt-2">
              {renderInlineFormatted(trimmed.replace(/^###\s+/, ""))}
            </h3>
          );
        }

        if (trimmed.startsWith("> ")) {
          return (
            <blockquote
              key={idx}
              className="my-3 p-3.5 rounded-xl border-l-4 border-[#008BF8] bg-sky-50/70 text-slate-800 italic text-xs sm:text-sm leading-relaxed"
            >
              {renderInlineFormatted(trimmed.replace(/^>\s+/, ""))}
            </blockquote>
          );
        }

        const imageMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)/);
        if (imageMatch) {
          const alt = imageMatch[1];
          const src = imageMatch[2];
          return (
            <div
              key={idx}
              className="my-4 p-3 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col items-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt || "Graphic"}
                className="max-h-56 w-auto object-contain rounded-lg"
              />
              {alt && (
                <p className="text-[11px] text-slate-500 mt-2 italic text-center">
                  {alt}
                </p>
              )}
            </div>
          );
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-[#008BF8] mt-1.5 shrink-0" />
              <span>{renderInlineFormatted(trimmed.replace(/^[-*]\s+/, ""))}</span>
            </div>
          );
        }

        if (/^\d+\.\s+/.test(trimmed)) {
          return (
            <div
              key={idx}
              className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 font-medium"
            >
              <span className="text-xs font-mono font-bold text-[#008BF8] mt-0.5">
                {trimmed.match(/^\d+\./)?.[0]}
              </span>
              <span>{renderInlineFormatted(trimmed.replace(/^\d+\.\s+/, ""))}</span>
            </div>
          );
        }

        return (
          <p key={idx} className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {renderInlineFormatted(trimmed)}
          </p>
        );
      })}
    </div>
  );
}
