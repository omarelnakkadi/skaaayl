import "server-only";
import type { StageId } from "@/lib/types";
import masterCurriculumData from "@/lib/server/knowledge/master_curriculum.json";

export interface StepOrientation {
  whatWeAreDoing: string;
  whatItBuilds: string;
  inputToOutput: string;
}

export interface InternalStep {
  id: string;
  stage: StageId;
  sourceLectures: number[];
  internalName: string;
  orientation: StepOrientation;
  objective: string;
  donatasRulesAndFormulas: string[];
  practicalAssignment: string;
  templatesAndQuestions: string[];
  caseStudyExamples: string[];
  commonFrictionAndCoaching: string;
  completionGate: string;
  dossierTarget: string;
}

/**
 * Strictly server-side curriculum state machine compiled from all 164 lectures
 * of Donatas Jonikas's Startup Fast Track / Startup Evolution Curve (39 granular
 * operational steps across Concept -> Investigations -> Interviews -> MVPs -> Funding).
 * NEVER expose this array, step titles, or upcoming steps to the client or in model replies.
 */
export const INTERNAL_CURRICULUM: InternalStep[] =
  masterCurriculumData as InternalStep[];

export function getStepByIndex(index: number): InternalStep {
  const clamped = Math.max(0, Math.min(index, INTERNAL_CURRICULUM.length - 1));
  return INTERNAL_CURRICULUM[clamped];
}

export function getStageTotals(): Record<StageId, number> {
  const counts: Record<StageId, number> = {
    concept: 0,
    investigations: 0,
    interviews: 0,
    mvps: 0,
    funding: 0,
  };
  for (const s of INTERNAL_CURRICULUM) {
    counts[s.stage] = (counts[s.stage] ?? 0) + 1;
  }
  return counts;
}

export function getStageProgress(stepIndex: number): {
  stage: StageId;
  stageIndex: number;
  stageStepNumber: number;
  stageStepTotal: number;
  stageTotals: Record<StageId, number>;
  stageMomentum: number;
} {
  const step = getStepByIndex(stepIndex);
  const stageOrder: StageId[] = [
    "concept",
    "investigations",
    "interviews",
    "mvps",
    "funding",
  ];
  const stageIndex = stageOrder.indexOf(step.stage);
  const stepsInStage = INTERNAL_CURRICULUM.filter((s) => s.stage === step.stage);
  const posInStage = stepsInStage.findIndex((s) => s.id === step.id);
  const stageStepNumber = posInStage + 1;
  const stageStepTotal = Math.max(stepsInStage.length, 1);
  const stageMomentum = Math.round((stageStepNumber / stageStepTotal) * 100);
  return {
    stage: step.stage,
    stageIndex,
    stageStepNumber,
    stageStepTotal,
    stageTotals: getStageTotals(),
    stageMomentum,
  };
}
