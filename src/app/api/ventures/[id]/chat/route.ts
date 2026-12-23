import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { PublicVenture } from "@/lib/types";
import { fromPublicVenture, toPublicVenture } from "@/lib/server/storage";
import {
  mergeDossier,
  runCoachTurn,
  type QuickIntent,
} from "@/lib/server/coach";

const VALID_INTENTS: QuickIntent[] = [
  "normal",
  "hesitating",
  "script",
  "roleplay",
  "exit_roleplay",
];

export async function POST(request: Request) {
  let body: { message?: string; intent?: string; venture?: PublicVenture };
  try {
    body = (await request.json()) as {
      message?: string;
      intent?: string;
      venture?: PublicVenture;
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.venture) {
    return NextResponse.json({ error: "Venture session missing." }, { status: 400 });
  }

  const venture = fromPublicVenture(body.venture);
  const message = body.message?.trim() || "";
  const intent: QuickIntent = VALID_INTENTS.includes(body.intent as QuickIntent)
    ? (body.intent as QuickIntent)
    : "normal";

  if (!message) {
    return NextResponse.json(
      { error: "Message cannot be empty." },
      { status: 400 }
    );
  }

  try {
    const turn = await runCoachTurn(venture, message, intent);
    const now = new Date().toISOString();

    const effectiveDelta = turn.mode === "roleplay" ? 0 : turn.stepDelta;
    const nextStepIndex = Math.max(0, venture.currentStepIndex + effectiveDelta);
    const stepChanged = nextStepIndex !== venture.currentStepIndex;
    const nextStepTurnCount = stepChanged
      ? 1
      : (venture.stepTurnCount ?? 1) + 1;

    const updated = {
      ...venture,
      currentStepIndex: nextStepIndex,
      stepTurnCount: nextStepTurnCount,
      coachMode: turn.mode,
      dossier: mergeDossier(venture.dossier, turn.dossierPatch, turn.newScript),
      updatedAt: now,
      messages: [
        ...venture.messages,
        {
          id: crypto.randomUUID(),
          role: "user" as const,
          content: message,
          createdAt: now,
        },
        {
          id: crypto.randomUUID(),
          role: "coach" as const,
          content: turn.reply,
          mode: turn.mode,
          createdAt: new Date(Date.now() + 100).toISOString(),
        },
      ],
    };

    return NextResponse.json({
      venture: toPublicVenture(updated),
      stageAdvanced: nextStepIndex > venture.currentStepIndex,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    if (msg === "MISSING_GEMINI_API_KEY") {
      return NextResponse.json(
        {
          error:
            "Skaaayl coaching service is not configured yet. Please try again shortly.",
          code: "MISSING_GEMINI_API_KEY",
        },
        { status: 503 }
      );
    }
    console.error("POST /api/ventures/[id]/chat failed:", err);
    return NextResponse.json(
      {
        error:
          "Skaaayl hit a brief hiccup — hit send again and we'll pick right back up.",
      },
      { status: 503 }
    );
  }
}
