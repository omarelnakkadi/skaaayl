import { NextResponse } from "next/server";
import { buildNewVenture, toPublicVenture } from "@/lib/server/storage";
import { generateOpeningCoachReply } from "@/lib/server/coach";

export async function GET() {
  return NextResponse.json({ ventures: [] });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      concept?: string;
    };
    const concept = body.concept?.trim() || "";
    const name = body.name?.trim() || concept.slice(0, 42) || "New Concept";

    if (!concept) {
      return NextResponse.json(
        { error: "Please describe your business concept to begin." },
        { status: 400 }
      );
    }

    const openingReply = await generateOpeningCoachReply(name, concept);
    const created = buildNewVenture(name, concept, openingReply);

    return NextResponse.json(
      { venture: toPublicVenture(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/ventures failed:", err);
    return NextResponse.json(
      { error: "Could not start this venture right now." },
      { status: 500 }
    );
  }
}
