import type {
  PcosTypeId,
  Quiz,
  QuizOption,
  QuizQuestion,
} from "@/api/src/types";

/** Chosen option ids, by question id. Single-choice questions hold one id. */
export type QuizAnswers = Record<string, string[]>;

export interface TypeScore {
  type: PcosTypeId;
  points: number;
  /** Most points this type can get from the quiz. */
  maxPoints: number;
  /** points / maxPoints, so types with fewer questions aren't disadvantaged. */
  strength: number;
  /** Answers that pointed to this type, in question order. */
  reasons: string[];
}

export type QuizResult =
  | {
      status: "match";
      primary: TypeScore;
      /** A close second, when the answers point two ways. */
      secondary: TypeScore | null;
      ranked: TypeScore[];
      thyroidReasons: string[];
    }
  | {
      /** Answers didn't point clearly to any type. */
      status: "unclear";
      ranked: TypeScore[];
      thyroidReasons: string[];
    };

/** Below this strength, a type isn't suggested at all. */
export const MIN_STRENGTH = 0.2;
/** A runner-up within this fraction of the top type is shown as a second match. */
export const SECONDARY_RATIO = 0.6;

/**
 * Scores quiz answers. Runs in the browser: answers never leave the device.
 *
 * `typeOrder` breaks ties (earlier wins) and lists the types to score.
 */
export function scoreQuiz(
  quiz: Quiz,
  answers: QuizAnswers,
  typeOrder: readonly PcosTypeId[],
): QuizResult {
  const thyroidReasons: string[] = [];
  const scores = new Map<PcosTypeId, TypeScore>(
    typeOrder.map((type) => [
      type,
      {
        type,
        points: 0,
        maxPoints: maxPointsFor(quiz, type),
        strength: 0,
        reasons: [],
      },
    ]),
  );

  for (const question of quiz.questions) {
    for (const option of chosenOptions(question, answers[question.id])) {
      if (option.thyroidSign && option.reason) {
        thyroidReasons.push(option.reason);
      }
      for (const [type, points = 0] of Object.entries(option.scores ?? {})) {
        const score = scores.get(type as PcosTypeId);
        if (!score) continue;
        score.points += points;
        if (points > 0 && option.reason) score.reasons.push(option.reason);
      }
    }
  }

  const ranked = [...scores.values()]
    .map((score) => ({
      ...score,
      points: Math.max(0, score.points),
      strength:
        score.maxPoints > 0 ? Math.max(0, score.points) / score.maxPoints : 0,
    }))
    // Array#sort is stable, so ties keep `typeOrder`.
    .sort((a, b) => b.strength - a.strength);

  const [primary, runnerUp] = ranked;
  if (!primary || primary.strength < MIN_STRENGTH) {
    return { status: "unclear", ranked, thyroidReasons };
  }

  const secondary =
    runnerUp &&
    runnerUp.strength >= MIN_STRENGTH &&
    runnerUp.strength >= primary.strength * SECONDARY_RATIO
      ? runnerUp
      : null;

  return { status: "match", primary, secondary, ranked, thyroidReasons };
}

/** Options chosen for a question, ignoring ids the quiz doesn't have. */
function chosenOptions(
  question: QuizQuestion,
  chosenIds: readonly string[] = [],
): QuizOption[] {
  // Follow the order of the answers, not of the question's options.
  const options = [...new Set(chosenIds)].flatMap((id) =>
    question.options.filter((o) => o.id === id),
  );
  if (question.kind === "single") return options.slice(0, 1);
  // An exclusive option ("None of these") cancels the rest.
  return options.some((o) => o.exclusive)
    ? options.filter((o) => o.exclusive)
    : options;
}

/** Best possible score for a type: its top option in each single-choice question, plus every option it can get from multiple-choice ones. */
function maxPointsFor(quiz: Quiz, type: PcosTypeId): number {
  let total = 0;
  for (const question of quiz.questions) {
    const points = question.options.map((o) => o.scores?.[type] ?? 0);
    total +=
      question.kind === "single"
        ? Math.max(0, ...points)
        : points.filter((p) => p > 0).reduce((sum, p) => sum + p, 0);
  }
  return total;
}

/** Updates answers when an option is toggled, applying single/multiple/exclusive rules. */
export function toggleAnswer(
  question: QuizQuestion,
  current: readonly string[] = [],
  optionId: string,
): string[] {
  if (question.kind === "single") return [optionId];

  if (current.includes(optionId)) {
    return current.filter((id) => id !== optionId);
  }
  const option = question.options.find((o) => o.id === optionId);
  if (option?.exclusive) return [optionId];

  const exclusiveIds = new Set(
    question.options.filter((o) => o.exclusive).map((o) => o.id),
  );
  return [...current.filter((id) => !exclusiveIds.has(id)), optionId];
}
