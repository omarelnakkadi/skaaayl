"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[#F7F5F0]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-[#22252B] px-1.5 py-0.5 font-mono text-[0.85em] text-[#E6A472]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function ScriptBlock({ content }: { content: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[#2C3038] bg-[#101215]">
      <div className="flex items-center justify-between border-b border-[#22252C] px-3.5 py-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#98958E]">
          Script / Template
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-[#C7C3BA] transition hover:bg-[#1E2128] hover:text-[#F2EFE9]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#6EA87F]" />
              <span className="text-[#6EA87F]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="whitespace-pre-wrap px-4 py-3 font-sans text-[14px] leading-relaxed text-[#ECE9E2]">
        {content}
      </pre>
    </div>
  );
}

export function MessageContent({ content }: { content: string }) {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-[14.5px] leading-[1.68] text-[#DFDCD5]">
      {segments.map((seg, i) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const inner = seg
            .replace(/^```[^\n]*\n?/, "")
            .replace(/\n?```$/, "")
            .trim();
          return <ScriptBlock key={i} content={inner} />;
        }

        const lines = seg.split("\n");
        return (
          <div key={i} className="space-y-2">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return null;

              if (trimmed.startsWith("> ")) {
                return (
                  <blockquote
                    key={lineIdx}
                    className="border-l-2 border-[#D98245]/70 pl-3.5 italic text-[#CBC7BE]"
                  >
                    {renderInline(trimmed.slice(2))}
                  </blockquote>
                );
              }

              if (/^[-*•]\s+/.test(trimmed)) {
                return (
                  <div key={lineIdx} className="flex gap-2.5 pl-1">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D98245]/80" />
                    <span>{renderInline(trimmed.replace(/^[-*•]\s+/, ""))}</span>
                  </div>
                );
              }

              if (/^\d+\.\s+/.test(trimmed)) {
                const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
                if (match) {
                  return (
                    <div key={lineIdx} className="flex gap-2.5 pl-1">
                      <span className="font-mono text-xs leading-6 text-[#D98245]">
                        {match[1]}
                      </span>
                      <span>{renderInline(match[2])}</span>
                    </div>
                  );
                }
              }

              return <p key={lineIdx}>{renderInline(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}
