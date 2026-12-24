"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  Compass,
  FileText,
  HeartHandshake,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  ScrollText,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  STAGES,
  type CoachMode,
  type PublicVenture,
} from "@/lib/types";
import { MessageContent } from "@/components/MessageContent";
import { DossierPanel } from "@/components/DossierPanel";

type QuickIntent =
  | "normal"
  | "hesitating"
  | "script"
  | "roleplay"
  | "exit_roleplay";

function ModeBadge({ mode }: { mode: CoachMode }) {
  if (mode === "coaching") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#6EA87F]/35 bg-[#6EA87F]/12 px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-[#8DC89E]">
        <HeartHandshake className="h-3 w-3" />
        Coaching
      </span>
    );
  }
  if (mode === "roleplay") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E0A458]/40 bg-[#E0A458]/15 px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-[#F0BE7C]">
        <Users className="h-3 w-3" />
        Live Roleplay
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D98245]/35 bg-[#D98245]/12 px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-[#E89B63]">
      <Compass className="h-3 w-3" />
      Action
    </span>
  );
}

export function CoachWorkspace({ embedded = false }: { embedded?: boolean } = {}) {
  const [ventures, setVentures] = useState<PublicVenture[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [apiConfigured, setApiConfigured] = useState<boolean | null>(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showDossier, setShowDossier] = useState(false);
  const [creatingNew, setCreatingNew] = useState(false);

  // Open side rails by default on desktop, keep collapsed on phones
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.innerWidth >= 768) setShowSidebar(true);
      if (window.innerWidth >= 1024) setShowDossier(true);
    }
  }, []);

  // New venture form state
  const [newName, setNewName] = useState("");
  const [newConcept, setNewConcept] = useState("");
  const [submittingNew, setSubmittingNew] = useState(false);

  // Chat composer state
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeVenture = ventures.find((v) => v.id === activeId) ?? null;

  const STORAGE_KEY = "skaaayl_ventures_v1";

  const persistVentures = (next: PublicVenture[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // localStorage unavailable or quota exceeded
    }
  };

  useEffect(() => {
    async function init() {
      try {
        try {
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as PublicVenture[];
            if (Array.isArray(parsed) && parsed.length > 0) {
              setVentures(parsed);
              setActiveId(parsed[0].id);
            } else {
              setCreatingNew(true);
            }
          } else {
            setCreatingNew(true);
          }
        } catch {
          setCreatingNew(true);
        }

        const healthRes = await fetch("/api/health");
        if (healthRes.ok) {
          const h = (await healthRes.json()) as { configured: boolean };
          setApiConfigured(h.configured);
        }
      } finally {
        setLoadingList(false);
      }
    }
    void init();
  }, []);

  useEffect(() => {
    if (embedded) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeVenture?.messages.length, sending, embedded]);

  const handleCreateVenture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConcept.trim() || submittingNew) return;
    setSubmittingNew(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/ventures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim() || newConcept.trim().slice(0, 38),
          concept: newConcept.trim(),
        }),
      });
      const data = (await res.json()) as {
        venture?: PublicVenture;
        error?: string;
      };
      if (!res.ok || !data.venture) {
        setErrorMsg(data.error || "Could not create venture.");
        return;
      }
      setVentures((prev) => {
        const next = [data.venture!, ...prev];
        persistVentures(next);
        return next;
      });
      setActiveId(data.venture.id);
      setCreatingNew(false);
      setNewName("");
      setNewConcept("");
    } catch {
      setErrorMsg("Network error creating venture.");
    } finally {
      setSubmittingNew(false);
    }
  };

  const handleDeleteVenture = async (id: string) => {
    setVentures((prev) => {
      const remaining = prev.filter((v) => v.id !== id);
      persistVentures(remaining);
      if (activeId === id) {
        setActiveId(remaining[0]?.id ?? null);
        if (remaining.length === 0) setCreatingNew(true);
      }
      return remaining;
    });
  };

  const sendMessage = async (
    text: string,
    intent: QuickIntent = "normal"
  ) => {
    if (!activeVenture || !text.trim() || sending) return;
    setSending(true);
    setErrorMsg(null);
    const outgoing = text.trim();
    if (intent === "normal") setDraft("");

    // Optimistic user bubble
    const optimisticId = `temp-${Date.now()}`;
    setVentures((prev) =>
      prev.map((v) =>
        v.id === activeVenture.id
          ? {
              ...v,
              messages: [
                ...v.messages,
                {
                  id: optimisticId,
                  role: "user",
                  content: outgoing,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : v
      )
    );

    try {
      const maxAttempts = 3;
      let res: Response | null = null;
      let data: {
        venture?: PublicVenture;
        error?: string;
        code?: string;
      } = {};

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        try {
          res = await fetch(`/api/ventures/${activeVenture.id}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              venture: activeVenture,
              message: outgoing,
              intent,
            }),
          });
          data = (await res.json()) as {
            venture?: PublicVenture;
            error?: string;
            code?: string;
          };

          if (res.ok && data.venture) {
            break;
          }
          if (data.code === "MISSING_GEMINI_API_KEY" || res.status < 500) {
            break;
          }
        } catch {
          res = null;
          data = {};
        }

        if (attempt < maxAttempts - 1) {
          await new Promise((r) => setTimeout(r, 350));
        }
      }

      if (!res || !res.ok || !data.venture) {
        if (data.code === "MISSING_GEMINI_API_KEY") {
          setApiConfigured(false);
        }
        setErrorMsg(
          data.error ||
            "Skaaayl hit a brief hiccup — hit send again and we'll pick right back up."
        );
        if (intent === "normal") setDraft(outgoing);
        // Roll back optimistic message
        setVentures((prev) =>
          prev.map((v) =>
            v.id === activeVenture.id
              ? {
                  ...v,
                  messages: v.messages.filter((m) => m.id !== optimisticId),
                }
              : v
          )
        );
        return;
      }

      setVentures((prev) => {
        const next = prev.map((v) =>
          v.id === data.venture!.id ? data.venture! : v
        );
        persistVentures(next);
        return next;
      });
    } catch {
      setErrorMsg("Could not reach the coaching server.");
      if (intent === "normal") setDraft(outgoing);
      setVentures((prev) =>
        prev.map((v) =>
          v.id === activeVenture.id
            ? {
                ...v,
                messages: v.messages.filter((m) => m.id !== optimisticId),
              }
            : v
        )
      );
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  const handleSubmitChat = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(draft, "normal");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(draft, "normal");
    }
  };

  return (
    <div
      className={
        embedded
          ? "relative flex h-[680px] w-full overflow-hidden bg-[#0D0E10] text-[#F2EFE9] sm:h-[780px]"
          : "relative flex h-[100dvh] w-screen overflow-hidden bg-[#0D0E10] text-[#F2EFE9]"
      }
    >
      {/* Mobile backdrop for Left Rail drawer */}
      {showSidebar && (
        <div
          onClick={() => setShowSidebar(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* LEFT RAIL: Collapsible Ventures & Stage Tray (slide-over drawer on mobile) */}
      {showSidebar ? (
        <aside className="fixed inset-y-0 left-0 z-40 flex w-[270px] shrink-0 flex-col border-r border-[#1F2228] bg-[#101215] shadow-2xl md:static md:w-[260px] md:shadow-none">
          <div className="flex items-center justify-between border-b border-[#1F2228] px-4 py-4">
            <div className="min-w-0">
              <div className="font-serif text-xl tracking-tight text-[#F6F3EC]">
                SKAAAYL
              </div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D7A73]">
                Venture Coach
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSidebar(false)}
              title="Collapse tray"
              className="rounded-lg border border-[#262A32] bg-[#171A1F] p-1.5 text-[#C7C3BA] transition hover:border-[#363B45] hover:text-[#F2EFE9]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>

        {/* 5-Stage Journey Strip (Stage & Step Counts Only — No Exposed Checklist) */}
        {activeVenture && !creatingNew && (
          <div className="border-b border-[#1F2228] px-5 py-4">
            <div className="mb-3 space-y-0.5">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8B84]">
                Stage: {activeVenture.stageLabel}
              </div>
              <div className="font-mono text-[11px] font-medium text-[#D98245]">
                Step {activeVenture.stageStepNumber} of{" "}
                {activeVenture.stageStepTotal}
              </div>
            </div>
            <div className="space-y-2">
              {STAGES.map((st, idx) => {
                const isDone = idx < activeVenture.stageIndex;
                const isCurrent = idx === activeVenture.stageIndex;
                const totalForStage = activeVenture.stageTotals?.[st.id] ?? 0;
                return (
                  <div key={st.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-2 w-2 rounded-full transition ${
                            isCurrent
                              ? "bg-[#D98245] shadow-[0_0_8px_rgba(217,130,69,0.65)]"
                              : isDone
                                ? "bg-[#6EA87F]"
                                : "bg-[#2C3038]"
                          }`}
                        />
                        <span
                          className={`text-xs transition ${
                            isCurrent
                              ? "font-medium text-[#F2EFE9]"
                              : isDone
                                ? "text-[#9A978F]"
                                : "text-[#5D5B55]"
                          }`}
                        >
                          {st.label}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-[10px] ${
                          isCurrent
                            ? "text-[#D98245]"
                            : isDone
                              ? "text-[#6EA87F]"
                              : "text-[#54524C]"
                        }`}
                      >
                        {isCurrent
                          ? `${activeVenture.stageStepNumber}/${totalForStage}`
                          : isDone
                            ? `${totalForStage}/${totalForStage}`
                            : `0/${totalForStage}`}
                      </span>
                    </div>
                    {isCurrent && (
                      <div className="ml-4.5 h-1 overflow-hidden rounded-full bg-[#1E2128]">
                        <div
                          className="h-full rounded-full bg-[#D98245] transition-all duration-500"
                          style={{ width: `${activeVenture.stageMomentum}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Ventures List */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <div className="mb-2 px-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6E6C65]">
            Your Concepts
          </div>
          {loadingList ? (
            <div className="space-y-2 px-2">
              <div className="h-10 animate-pulse rounded-lg bg-[#181B20]" />
              <div className="h-10 animate-pulse rounded-lg bg-[#181B20]" />
            </div>
          ) : ventures.length === 0 ? (
            <p className="px-2 text-xs text-[#72706A]">
              No concepts yet. Start your first one on the right.
            </p>
          ) : (
            <div className="space-y-1">
              {ventures.map((v) => {
                const selected = v.id === activeId && !creatingNew;
                return (
                  <div
                    key={v.id}
                    className={`group flex items-center justify-between rounded-lg px-2.5 py-2 transition ${
                      selected
                        ? "bg-[#1A1D23] text-[#F2EFE9]"
                        : "text-[#A6A39B] hover:bg-[#15181D] hover:text-[#E5E2DA]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(v.id);
                        setCreatingNew(false);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-[13px] font-medium">
                        {v.name}
                      </div>
                      <div className="font-mono text-[10px] text-[#7D7A73]">
                        {v.stageLabel}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteVenture(v.id)}
                      title="Delete concept"
                      className="ml-2 rounded p-1 text-[#66645E] opacity-0 transition hover:bg-[#242830] hover:text-[#E27B7B] group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex items-center justify-end border-t border-[#1F2228] px-4 py-3">
          <button
            type="button"
            onClick={() => setCreatingNew(true)}
            title="Start a new business concept"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#262A32] bg-[#171A1F] px-3 py-1.5 text-xs text-[#C7C3BA] transition hover:border-[#D98245]/60 hover:text-[#F2EFE9]"
          >
            <MessageSquarePlus className="h-3.5 w-3.5 text-[#D98245]" />
            <span>New Concept</span>
          </button>
        </div>
        </aside>
      ) : (
        <aside className="flex w-12 shrink-0 flex-col items-center justify-between border-r border-[#1F2228] bg-[#101215] py-4">
          <button
            type="button"
            onClick={() => setShowSidebar(true)}
            title="Expand tray"
            className="rounded-lg border border-[#262A32] bg-[#171A1F] p-1.5 text-[#C7C3BA] transition hover:border-[#363B45] hover:text-[#F2EFE9]"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCreatingNew(true)}
            title="Start a new business concept"
            className="rounded-lg border border-[#262A32] bg-[#171A1F] p-1.5 text-[#C7C3BA] transition hover:border-[#D98245]/60 hover:text-[#F2EFE9]"
          >
            <MessageSquarePlus className="h-4 w-4 text-[#D98245]" />
          </button>
        </aside>
      )}

      {/* CENTER: Main Coaching Canvas */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex items-center justify-between border-b border-[#1F2228] bg-[#0D0E10]/90 px-6 py-3.5 backdrop-blur">
          <div className="flex min-w-0 items-center gap-3">
            {activeVenture && !creatingNew ? (
              <>
                <h1 className="truncate font-serif text-2xl tracking-tight text-[#F6F3EC]">
                  {activeVenture.name}
                </h1>
                <ModeBadge mode={activeVenture.coachMode} />
              </>
            ) : (
              <h1 className="font-serif text-2xl tracking-tight text-[#F6F3EC]">
                New Business Concept
              </h1>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeVenture && !creatingNew && (
              <button
                type="button"
                onClick={() => setShowDossier((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#262A32] bg-[#14171B] px-3 py-1.5 text-xs text-[#CBC7BE] transition hover:border-[#363B45] hover:text-[#F2EFE9]"
              >
                {showDossier ? (
                  <PanelRightClose className="h-3.5 w-3.5" />
                ) : (
                  <PanelRightOpen className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">Founder Notebook</span>
              </button>
            )}
          </div>
        </header>

        {/* API Key Setup Notice (if missing) */}
        {apiConfigured === false && (
          <div className="flex items-center gap-3 border-b border-[#D98245]/30 bg-[#D98245]/10 px-6 py-2.5 text-xs text-[#F0BE96]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#D98245]" />
            <span>
              Live coaching is temporarily offline while workspace configuration completes.
            </span>
          </div>
        )}

        {/* Onboarding / New Concept Screen */}
        {creatingNew || !activeVenture ? (
          <div className="flex-1 overflow-y-auto px-6 py-10">
            <div className="mx-auto flex min-h-full w-full max-w-xl flex-col justify-center">
              <div className="mb-8">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#262A32] bg-[#14171B] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#D98245]">
                  Concept → Investigations → Interviews → MVPs → Funding
                </div>
                <h2 className="font-serif text-4xl leading-[1.12] tracking-tight text-[#F6F3EC]">
                  From any concept to a cash-generating, community-building
                  business — step by step.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#9A978F]">
                  Drop the raw concept below — rough is fine. Your coach will
                  walk you through one concrete move at a time, allow you to
                  work through hesitation, and write scripts with you when you
                  need them.
                </p>
              </div>

              <form onSubmit={handleCreateVenture} className="space-y-4">
                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#8E8B84]">
                    Working Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Mobile Pet Grooming Club, Contractor Invoice Fix"
                    className="w-full rounded-xl border border-[#262A32] bg-[#131519] px-4 py-3 text-sm text-[#F2EFE9] placeholder-[#5C5A54] outline-none transition focus:border-[#D98245]/70"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#8E8B84]">
                    The Concept
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={newConcept}
                    onChange={(e) => setNewConcept(e.target.value)}
                    placeholder="Describe the concept in 2–4 sentences. Who it's for, the pain you are noticing, and what sparked it."
                    className="w-full resize-none rounded-xl border border-[#262A32] bg-[#131519] px-4 py-3 text-sm leading-relaxed text-[#F2EFE9] placeholder-[#5C5A54] outline-none transition focus:border-[#D98245]/70"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-[#E27B7B]">{errorMsg}</p>
                )}

                <div className="flex items-center justify-between pt-2">
                  {ventures.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setCreatingNew(false)}
                      className="text-xs text-[#8E8B84] transition hover:text-[#F2EFE9]"
                    >
                      Cancel
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    disabled={!newConcept.trim() || submittingNew}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#D98245] px-5 py-2.5 text-sm font-medium text-[#111214] transition hover:bg-[#E49055] disabled:opacity-40"
                  >
                    {submittingNew ? "Working on it..." : "Start Coaching"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <>
            {/* Conversation Stream */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="mx-auto max-w-2xl space-y-6">
                {activeVenture.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <div className="max-w-[82%] rounded-2xl rounded-br-sm border border-[#2A2E36] bg-[#1B1E24] px-4 py-3 text-[14.5px] leading-relaxed text-[#F2EFE9]">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="w-full space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8E8B84]">
                            {msg.mode === "roleplay" ? "Prospect (Roleplay)" : "Coach"}
                          </span>
                          {msg.mode === "coaching" && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#6EA87F]" />
                          )}
                          {msg.mode === "roleplay" && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E0A458]" />
                          )}
                        </div>
                        <div className="rounded-2xl border border-[#1E2127] bg-[#121418] px-5 py-4">
                          <MessageContent content={msg.content} />
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {sending && (
                  <div className="space-y-2">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#8E8B84]">
                      Coach
                    </span>
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-[#1E2127] bg-[#121418] px-4 py-3">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D98245] [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D98245] [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#D98245]" />
                      <span className="ml-1 font-mono text-[11px] text-[#9A978F]">
                        Working on it...
                      </span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Bottom Composer + Coaching Action Chips */}
            <div className="border-t border-[#1F2228] bg-[#0D0E10] px-6 py-4">
              <div className="mx-auto max-w-2xl space-y-2.5">
                {errorMsg && (
                  <div className="flex items-center justify-between rounded-lg border border-[#E27B7B]/30 bg-[#E27B7B]/10 px-3 py-2 text-xs text-[#F2A6A6]">
                    <span>{errorMsg}</span>
                    <button
                      type="button"
                      onClick={() => setErrorMsg(null)}
                      className="ml-2 text-[#F2A6A6] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Quick Coaching Triggers */}
                <div className="flex flex-wrap items-center gap-2">
                  {activeVenture.coachMode === "roleplay" ? (
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() =>
                        void sendMessage(
                          "Let's pause roleplay and debrief how that went.",
                          "exit_roleplay"
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E0A458]/40 bg-[#E0A458]/15 px-3 py-1 text-xs text-[#F0BE7C] transition hover:bg-[#E0A458]/25 disabled:opacity-40"
                    >
                      <X className="h-3 w-3" />
                      Exit Roleplay &amp; Debrief
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() =>
                          void sendMessage(
                            "Honestly I'm feeling hesitant and a bit nervous about doing this step.",
                            "hesitating"
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#262A32] bg-[#14171B] px-3 py-1 text-xs text-[#B9B6AE] transition hover:border-[#6EA87F]/50 hover:text-[#9FD6B0] disabled:opacity-40"
                      >
                        <HeartHandshake className="h-3 w-3" />
                        I&apos;m nervous / stuck
                      </button>
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() =>
                          void sendMessage(
                            "Can you write me a short, natural script I can actually use right now?",
                            "script"
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#262A32] bg-[#14171B] px-3 py-1 text-xs text-[#B9B6AE] transition hover:border-[#D98245]/50 hover:text-[#F0B488] disabled:opacity-40"
                      >
                        <ScrollText className="h-3 w-3" />
                        Draft my script
                      </button>
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() =>
                          void sendMessage(
                            "Can we do a quick 60-second roleplay where you play the customer so I can practice?",
                            "roleplay"
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#262A32] bg-[#14171B] px-3 py-1 text-xs text-[#B9B6AE] transition hover:border-[#E0A458]/50 hover:text-[#F0BE7C] disabled:opacity-40"
                      >
                        <Users className="h-3 w-3" />
                        Practice roleplay
                      </button>
                    </>
                  )}
                </div>

                {/* Chat Input */}
                <form
                  onSubmit={handleSubmitChat}
                  className="flex items-end gap-2 rounded-2xl border border-[#262A32] bg-[#13161A] p-2 transition focus-within:border-[#D98245]/60"
                >
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                      activeVenture.coachMode === "roleplay"
                        ? "Say your opening line to the prospect..."
                        : "Reply to your coach... (Enter to send, Shift+Enter for new line)"
                    }
                    className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent px-2.5 py-2 text-sm text-[#F2EFE9] placeholder-[#65635C] outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || sending}
                    aria-label="Send message"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D98245] text-[#111214] transition hover:bg-[#E49055] disabled:bg-[#252830] disabled:text-[#5F5D57]"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
          </>
        )}
      </main>

      {/* RIGHT PANEL: Living Founder Notebook (desktop side rail + mobile slide-over drawer) */}
      {activeVenture && !creatingNew && showDossier && (
        <>
          <div
            onClick={() => setShowDossier(false)}
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[1px] lg:hidden"
          />
          <div className="fixed inset-y-0 right-0 z-40 flex w-[90vw] max-w-[360px] flex-col shadow-2xl lg:static lg:z-auto lg:w-[330px] lg:shrink-0 lg:shadow-none">
            <div className="flex items-center justify-between border-b border-[#1F2228] bg-[#111316] px-4 py-2.5 lg:hidden">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8B84]">
                Founder Notebook
              </span>
              <button
                type="button"
                onClick={() => setShowDossier(false)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#262A32] bg-[#171A1F] px-2.5 py-1 text-xs text-[#E3E0D8]"
              >
                <X className="h-3.5 w-3.5" />
                Close
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <DossierPanel venture={activeVenture} />
            </div>
          </div>
        </>
      )}

      {/* Mobile Founder Notebook Floating Button */}
      {activeVenture && !creatingNew && !showDossier && (
        <button
          type="button"
          onClick={() => setShowDossier(true)}
          className="fixed right-4 bottom-24 z-20 flex items-center gap-1.5 rounded-full border border-[#2D313B] bg-[#16191E] px-3.5 py-2 text-xs text-[#F2EFE9] shadow-lg lg:hidden"
        >
          <FileText className="h-3.5 w-3.5 text-[#D98245]" />
          Founder Notebook
        </button>
      )}
    </div>
  );
}
