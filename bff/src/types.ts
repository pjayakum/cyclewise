/**
 * The API's response contract. The Next.js app imports these types
 * (type-only), so a change here shows up as a type error on both sides.
 */

export type PcosTypeId =
  "insulin-resistant" | "adrenal" | "inflammatory" | "post-pill";

export type RecommendationCategory = "food" | "movement" | "lifestyle";

export interface Recommendation {
  /** Short, imperative. The first few appear as tips on the home page. */
  title: string;
  detail: string;
}

export interface PlanSection {
  intro: string;
  items: Recommendation[];
}

export interface SampleMeal {
  meal: "Breakfast" | "Lunch" | "Snack" | "Dinner";
  idea: string;
}

export interface PcosType {
  id: PcosTypeId;
  name: string;
  tagline: string;
  summary: string;
  /** Paragraphs explaining what drives this type. */
  overview: string[];
  /** Most recognizable first: the home page shows the first few. */
  signs: string[];
  plan: Record<RecommendationCategory, PlanSection>;
  sampleDay: SampleMeal[];
  askYourDoctor: string[];
}

export interface ApiError {
  error: { status: number; message: string };
}

/** Points an answer adds to each type. Negative points count against a type. */
export type TypeScores = Partial<Record<PcosTypeId, number>>;

export interface QuizOption {
  id: string;
  label: string;
  scores?: TypeScores;
  /**
   * Plain-language summary of this answer, shown on the result as a reason
   * ("You crave sugar or carbs often"). Needed if the option scores or is a
   * thyroid sign.
   */
  reason?: string;
  /** Can also point to an underactive thyroid rather than PCOS. */
  thyroidSign?: boolean;
  /** In a multiple-choice question, choosing this clears the others ("None of these"). */
  exclusive?: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  hint?: string;
  kind: "single" | "multiple";
  options: QuizOption[];
}

export interface Quiz {
  /** Bump when questions or scoring change. */
  version: number;
  questions: QuizQuestion[];
}
