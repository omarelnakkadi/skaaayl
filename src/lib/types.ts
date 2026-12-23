export type StageId =
  | "concept"
  | "investigations"
  | "interviews"
  | "mvps"
  | "funding";

export const STAGES: { id: StageId; label: string; tagline: string }[] = [
  { id: "concept", label: "Concept", tagline: "Shape the model & isolate fatal risks" },
  { id: "investigations", label: "Investigations", tagline: "Map competitors, buyers & market reality" },
  { id: "interviews", label: "Interviews", tagline: "Talk to real buyers & sharpen the offer" },
  { id: "mvps", label: "MVPs", tagline: "Run lean tests & prove demand" },
  { id: "funding", label: "Funding", tagline: "Build sales, profit & investor readiness" },
];

export type CoachMode = "action" | "coaching" | "roleplay";

export interface ChatMessage {
  id: string;
  role: "user" | "coach";
  content: string;
  mode?: CoachMode;
  createdAt: string;
}

export interface SavedScript {
  id: string;
  title: string;
  context: string;
  body: string;
  createdAt: string;
}

export interface FounderDossier {
  conceptSummary: string;
  targetCustomer: string;
  corePains: string[];
  valueProposition: string;
  revenueModel: string;
  topRisks: string[];
  competitorNotes: string;
  interviewInsights: string[];
  positioningStatement: string;
  irresistibleOffer: string;
  mvpPlan: string;
  metricsAndTraction: string;
  salesAndFundingPlan: string;
  scripts: SavedScript[];
}

export function createEmptyDossier(conceptSummary = ""): FounderDossier {
  return {
    conceptSummary,
    targetCustomer: "",
    corePains: [],
    valueProposition: "",
    revenueModel: "",
    topRisks: [],
    competitorNotes: "",
    interviewInsights: [],
    positioningStatement: "",
    irresistibleOffer: "",
    mvpPlan: "",
    metricsAndTraction: "",
    salesAndFundingPlan: "",
    scripts: [],
  };
}

/**
 * Public shape returned to the browser.
 * Intentionally excludes internal step IDs, step counts, syllabus, or progression rules.
 */
export interface PublicVenture {
  id: string;
  name: string;
  stage: StageId;
  stageLabel: string;
  stageIndex: number;
  /** Numeric progress within the current stage (no step names/checklist exposed) */
  stageStepNumber: number;
  stageStepTotal: number;
  stageTotals: Record<StageId, number>;
  /** Opaque momentum indicator (0-100) within the current stage */
  stageMomentum: number;
  /** Opaque server-issued progress token for stateless serverless sessions */
  sessionState?: string;
  coachMode: CoachMode;
  messages: ChatMessage[];
  dossier: FounderDossier;
  createdAt: string;
  updatedAt: string;
}
