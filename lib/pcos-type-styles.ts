import type { PcosTypeId, RecommendationCategory } from "@/api/src/types";

export type {
  PcosType,
  PcosTypeId,
  RecommendationCategory,
} from "@/api/src/types";

/**
 * Presentation for PCOS types. Content comes from the API (lib/api.ts);
 * how each type looks stays in the frontend.
 */

export const RECOMMENDATION_CATEGORIES = [
  "food",
  "movement",
  "lifestyle",
] as const satisfies readonly RecommendationCategory[];

export const RECOMMENDATION_LABELS: Record<RecommendationCategory, string> = {
  food: "Food",
  movement: "Movement",
  lifestyle: "Lifestyle",
};

/** Full Tailwind class strings, kept literal so Tailwind can detect them. */
export interface PcosTypeStyle {
  dot: string;
  selectedCard: string;
  softBg: string;
  text: string;
  border: string;
  /** Shows the preview panel when this type's radio (id `pcos-<id>`) is checked. */
  previewVisible: string;
}

const STYLES: Record<PcosTypeId, PcosTypeStyle> = {
  "insulin-resistant": {
    dot: "bg-amber-400",
    selectedCard: "has-[:checked]:border-amber-500 has-[:checked]:bg-amber-50",
    softBg: "bg-amber-50",
    text: "text-amber-800",
    border: "border-amber-300",
    previewVisible: "group-has-[#pcos-insulin-resistant:checked]:block",
  },
  adrenal: {
    dot: "bg-sky-400",
    selectedCard: "has-[:checked]:border-sky-500 has-[:checked]:bg-sky-50",
    softBg: "bg-sky-50",
    text: "text-sky-800",
    border: "border-sky-300",
    previewVisible: "group-has-[#pcos-adrenal:checked]:block",
  },
  inflammatory: {
    dot: "bg-rose-400",
    selectedCard: "has-[:checked]:border-rose-500 has-[:checked]:bg-rose-50",
    softBg: "bg-rose-50",
    text: "text-rose-800",
    border: "border-rose-300",
    previewVisible: "group-has-[#pcos-inflammatory:checked]:block",
  },
  "post-pill": {
    dot: "bg-emerald-400",
    selectedCard:
      "has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50",
    softBg: "bg-emerald-50",
    text: "text-emerald-800",
    border: "border-emerald-300",
    previewVisible: "group-has-[#pcos-post-pill:checked]:block",
  },
};

/**
 * Neutral look for a type the API serves before the frontend has a style
 * for it. Its card and page still render, but its home page preview panel
 * stays hidden until a style with `previewVisible` is added above.
 */
const FALLBACK_STYLE: PcosTypeStyle = {
  dot: "bg-plum",
  selectedCard: "has-[:checked]:border-plum has-[:checked]:bg-plum/5",
  softBg: "bg-plum/5",
  text: "text-plum",
  border: "border-plum/40",
  previewVisible: "",
};

export function pcosTypeStyle(id: string): PcosTypeStyle {
  return Object.hasOwn(STYLES, id) ? STYLES[id as PcosTypeId] : FALLBACK_STYLE;
}

export function pcosTypeHref(id: string) {
  return `/types/${id}`;
}
