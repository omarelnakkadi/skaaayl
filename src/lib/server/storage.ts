import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  STAGES,
  createEmptyDossier,
  type ChatMessage,
  type CoachMode,
  type FounderDossier,
  type PublicVenture,
} from "@/lib/types";
import { getStageProgress, INTERNAL_CURRICULUM } from "@/lib/server/curriculum";

export interface StoredVenture {
  id: string;
  name: string;
  /** Strictly server-side pointer into INTERNAL_CURRICULUM. Never sent to client. */
  currentStepIndex: number;
  /** How many coach turns have already occurred on the current step (prevents repeating orientation). */
  stepTurnCount?: number;
  coachMode: CoachMode;
  messages: ChatMessage[];
  dossier: FounderDossier;
  createdAt: string;
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "ventures.json");

async function ensureStore(): Promise<StoredVenture[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredVenture[]) : [];
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, "[]", "utf-8");
    return [];
  }
}

async function writeStore(ventures: StoredVenture[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(ventures, null, 2), "utf-8");
}

export function encodeSessionState(
  currentStepIndex: number,
  stepTurnCount: number
): string {
  return Buffer.from(
    JSON.stringify({ s: currentStepIndex, t: stepTurnCount }),
    "utf-8"
  ).toString("base64");
}

export function decodeSessionState(token?: string): {
  currentStepIndex: number;
  stepTurnCount: number;
} {
  if (!token) return { currentStepIndex: 0, stepTurnCount: 1 };
  try {
    const parsed = JSON.parse(
      Buffer.from(token, "base64").toString("utf-8")
    ) as { s?: number; t?: number };
    const s =
      typeof parsed.s === "number" && Number.isFinite(parsed.s)
        ? Math.max(0, Math.min(parsed.s, INTERNAL_CURRICULUM.length - 1))
        : 0;
    const t =
      typeof parsed.t === "number" && Number.isFinite(parsed.t)
        ? Math.max(0, parsed.t)
        : 1;
    return { currentStepIndex: s, stepTurnCount: t };
  } catch {
    return { currentStepIndex: 0, stepTurnCount: 1 };
  }
}

export function fromPublicVenture(pub: PublicVenture): StoredVenture {
  const { currentStepIndex, stepTurnCount } = decodeSessionState(
    pub.sessionState
  );
  return {
    id: pub.id,
    name: pub.name,
    currentStepIndex,
    stepTurnCount,
    coachMode: pub.coachMode,
    messages: Array.isArray(pub.messages) ? pub.messages : [],
    dossier: pub.dossier ?? createEmptyDossier(""),
    createdAt: pub.createdAt,
    updatedAt: pub.updatedAt,
  };
}

export function buildNewVenture(
  name: string,
  concept: string,
  openingReply: string
): StoredVenture {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name: name.trim() || "Untitled Venture",
    currentStepIndex: 0,
    stepTurnCount: 1,
    coachMode: "action",
    messages: [
      {
        id: crypto.randomUUID(),
        role: "user",
        content: concept.trim(),
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        role: "coach",
        content: openingReply,
        mode: "action",
        createdAt: new Date(Date.now() + 100).toISOString(),
      },
    ],
    dossier: createEmptyDossier(concept.trim()),
    createdAt: now,
    updatedAt: now,
  };
}

export function toPublicVenture(v: StoredVenture): PublicVenture {
  const {
    stage,
    stageIndex,
    stageStepNumber,
    stageStepTotal,
    stageTotals,
    stageMomentum,
  } = getStageProgress(v.currentStepIndex);
  const stageMeta = STAGES[stageIndex] ?? STAGES[0];
  return {
    id: v.id,
    name: v.name,
    stage,
    stageLabel: stageMeta.label,
    stageIndex,
    stageStepNumber,
    stageStepTotal,
    stageTotals,
    stageMomentum,
    sessionState: encodeSessionState(v.currentStepIndex, v.stepTurnCount ?? 1),
    coachMode: v.coachMode,
    messages: v.messages,
    dossier: v.dossier,
    createdAt: v.createdAt,
    updatedAt: v.updatedAt,
  };
}

export async function listVentures(): Promise<StoredVenture[]> {
  const all = await ensureStore();
  return all.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function getVentureById(id: string): Promise<StoredVenture | null> {
  const all = await ensureStore();
  return all.find((v) => v.id === id) ?? null;
}

export async function createVenture(
  name: string,
  concept: string,
  openingReply: string
): Promise<StoredVenture> {
  const all = await ensureStore();
  const now = new Date().toISOString();
  const venture: StoredVenture = {
    id: crypto.randomUUID(),
    name: name.trim() || "Untitled Venture",
    currentStepIndex: 0,
    stepTurnCount: 1,
    coachMode: "action",
    messages: [
      {
        id: crypto.randomUUID(),
        role: "user",
        content: concept.trim(),
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        role: "coach",
        content: openingReply,
        mode: "action",
        createdAt: new Date(Date.now() + 100).toISOString(),
      },
    ],
    dossier: createEmptyDossier(concept.trim()),
    createdAt: now,
    updatedAt: now,
  };
  all.unshift(venture);
  await writeStore(all);
  return venture;
}

export async function saveVenture(updated: StoredVenture): Promise<StoredVenture> {
  const all = await ensureStore();
  const idx = all.findIndex((v) => v.id === updated.id);
  const clampedStep = Math.max(
    0,
    Math.min(updated.currentStepIndex, INTERNAL_CURRICULUM.length - 1)
  );
  const next: StoredVenture = {
    ...updated,
    currentStepIndex: clampedStep,
    updatedAt: new Date().toISOString(),
  };
  if (idx >= 0) {
    all[idx] = next;
  } else {
    all.unshift(next);
  }
  await writeStore(all);
  return next;
}

export async function deleteVenture(id: string): Promise<boolean> {
  const all = await ensureStore();
  const filtered = all.filter((v) => v.id !== id);
  if (filtered.length === all.length) return false;
  await writeStore(filtered);
  return true;
}
