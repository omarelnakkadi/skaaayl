"use client";

import { useState } from "react";
import { Check, Copy, Download, FileText, Sparkles } from "lucide-react";
import type { PublicVenture } from "@/lib/types";

function DossierSection({
  label,
  value,
  items,
}: {
  label: string;
  value?: string;
  items?: string[];
}) {
  const hasValue = Boolean(value && value.trim());
  const hasItems = Boolean(items && items.length > 0);
  if (!hasValue && !hasItems) return null;

  return (
    <div className="border-b border-[#1E2127] pb-4 last:border-b-0">
      <h4 className="mb-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8E8B84]">
        {label}
      </h4>
      {hasValue && (
        <p className="text-[13.5px] leading-relaxed text-[#E3E0D8]">{value}</p>
      )}
      {hasItems && (
        <ul className="mt-1.5 space-y-1.5">
          {items!.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-[13px] leading-relaxed text-[#D8D5CD]"
            >
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#D98245]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DossierPanel({ venture }: { venture: PublicVenture }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { dossier } = venture;

  const hasAnyContent = Boolean(
    dossier.conceptSummary ||
      dossier.targetCustomer ||
      dossier.corePains.length ||
      dossier.valueProposition ||
      dossier.revenueModel ||
      dossier.topRisks.length ||
      dossier.competitorNotes ||
      dossier.interviewInsights.length ||
      dossier.positioningStatement ||
      dossier.irresistibleOffer ||
      dossier.mvpPlan ||
      dossier.metricsAndTraction ||
      dossier.salesAndFundingPlan ||
      dossier.scripts.length
  );

  const copyScript = async (id: string, body: string) => {
    try {
      await navigator.clipboard.writeText(body);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const exportMarkdown = () => {
    const lines: string[] = [
      `# ${venture.name} — Founder Notebook`,
      `Current Stage: ${venture.stageLabel}`,
      "",
    ];
    const addField = (title: string, val?: string) => {
      if (val?.trim()) lines.push(`## ${title}`, val.trim(), "");
    };
    const addList = (title: string, arr: string[]) => {
      if (arr.length) {
        lines.push(`## ${title}`, ...arr.map((x) => `- ${x}`), "");
      }
    };

    addField("Concept", dossier.conceptSummary);
    addField("Target Customer", dossier.targetCustomer);
    addList("Core Customer Pains", dossier.corePains);
    addField("Value Proposition", dossier.valueProposition);
    addField("Revenue Model", dossier.revenueModel);
    addList("Top Assumptions & Risks", dossier.topRisks);
    addField("Competitors & Alternatives", dossier.competitorNotes);
    addList("Interview Insights", dossier.interviewInsights);
    addField("Positioning", dossier.positioningStatement);
    addField("Offer & Guarantee", dossier.irresistibleOffer);
    addField("MVP & Test Plan", dossier.mvpPlan);
    addField("Metrics & Traction", dossier.metricsAndTraction);
    addField("Sales & Funding", dossier.salesAndFundingPlan);

    if (dossier.scripts.length) {
      lines.push("## Saved Scripts", "");
      for (const s of dossier.scripts) {
        lines.push(`### ${s.title}`, `*${s.context}*`, "", "```", s.body, "```", "");
      }
    }

    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${venture.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-founder-notebook.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside className="flex h-full w-full flex-col border-l border-[#1F2228] bg-[#111316]">
      <div className="flex items-center justify-between border-b border-[#1F2228] px-5 py-4">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#D98245]" />
          <span className="text-sm font-medium tracking-tight text-[#F2EFE9]">
            Founder Notebook
          </span>
        </div>
        <button
          type="button"
          onClick={exportMarkdown}
          disabled={!hasAnyContent}
          title="Export only your own business notes as Markdown"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#262A32] bg-[#171A1F] px-2.5 py-1.5 text-xs text-[#CBC7BE] transition hover:border-[#363B45] hover:text-[#F2EFE9] disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        {!hasAnyContent ? (
          <div className="rounded-xl border border-dashed border-[#252931] p-5 text-center">
            <Sparkles className="mx-auto mb-2 h-5 w-5 text-[#7A7770]" />
            <p className="text-xs leading-relaxed text-[#98958E]">
              Your verified decisions, scripts, and customer insights will
              appear here automatically as you work with your coach.
            </p>
          </div>
        ) : (
          <>
            <DossierSection label="Concept" value={dossier.conceptSummary} />
            <DossierSection
              label="Target Buyer"
              value={dossier.targetCustomer}
            />
            <DossierSection label="Core Pains" items={dossier.corePains} />
            <DossierSection
              label="Value Proposition"
              value={dossier.valueProposition}
            />
            <DossierSection
              label="Revenue Model"
              value={dossier.revenueModel}
            />
            <DossierSection
              label="Critical Risks"
              items={dossier.topRisks}
            />
            <DossierSection
              label="Competitors & Workarounds"
              value={dossier.competitorNotes}
            />
            <DossierSection
              label="Interview Insights"
              items={dossier.interviewInsights}
            />
            <DossierSection
              label="Positioning"
              value={dossier.positioningStatement}
            />
            <DossierSection
              label="Offer & Risk Reversal"
              value={dossier.irresistibleOffer}
            />
            <DossierSection label="MVP & Test Plan" value={dossier.mvpPlan} />
            <DossierSection
              label="Metrics & Traction"
              value={dossier.metricsAndTraction}
            />
            <DossierSection
              label="Sales & Funding"
              value={dossier.salesAndFundingPlan}
            />

            {dossier.scripts.length > 0 && (
              <div className="pt-1">
                <h4 className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#D98245]">
                  Saved Scripts ({dossier.scripts.length})
                </h4>
                <div className="space-y-3">
                  {dossier.scripts.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-[#262A32] bg-[#16181D] p-3.5"
                    >
                      <div className="mb-1.5 flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-medium text-[#F2EFE9]">
                            {s.title}
                          </div>
                          <div className="text-[11px] text-[#8E8B84]">
                            {s.context}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyScript(s.id, s.body)}
                          className="rounded-md p-1.5 text-[#98958E] transition hover:bg-[#232730] hover:text-[#F2EFE9]"
                          title="Copy script"
                        >
                          {copiedId === s.id ? (
                            <Check className="h-3.5 w-3.5 text-[#6EA87F]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#D8D5CD]">
                        {s.body}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
