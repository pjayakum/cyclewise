import type { Recommendation, SampleMeal } from "@/bff/src/types";

/**
 * Plan content shared by the type pages (server) and the quiz result
 * (client). No hooks, so it renders on either side.
 */

export function RecommendationList({
  items,
  borderClass,
}: {
  items: Recommendation[];
  borderClass: string;
}) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <li
          key={item.title}
          className={`rounded-2xl border-l-4 bg-surface p-5 ${borderClass}`}
        >
          <p className="font-semibold text-ink">{item.title}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {item.detail}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function MealList({
  meals,
  labelClass,
  className = "sm:grid-cols-2 lg:grid-cols-4",
}: {
  meals: SampleMeal[];
  labelClass: string;
  /** Column classes, so narrow containers can use fewer columns. */
  className?: string;
}) {
  return (
    <dl className={`grid gap-4 ${className}`}>
      {meals.map(({ meal, idea }) => (
        <div key={meal} className="rounded-2xl bg-surface p-5">
          <dt
            className={`text-xs font-semibold tracking-wide uppercase ${labelClass}`}
          >
            {meal}
          </dt>
          <dd className="mt-2 text-ink">{idea}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BulletList({
  items,
  dotClass,
  className = "",
}: {
  items: string[];
  dotClass: string;
  className?: string;
}) {
  return (
    <ul className={`flex flex-col gap-2.5 text-ink ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span
            aria-hidden="true"
            className={`mt-2 size-1.5 shrink-0 rounded-full ${dotClass}`}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
