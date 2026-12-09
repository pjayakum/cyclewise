import Link from "next/link";
import { getPcosTypes } from "@/lib/api";
import { SELECTED_TYPE_STORAGE_KEY } from "@/lib/selected-type";
import {
  RECOMMENDATION_CATEGORIES,
  RECOMMENDATION_LABELS,
  pcosTypeHref,
  pcosTypeStyle,
  type PcosType,
} from "@/lib/pcos-type-styles";
import { ArrowRightIcon } from "./icons";
import { PersistedRadioGroup } from "./persisted-radio-group";

const RADIO_NAME = "pcos-type";
/** /types shows a short preview; the type page shows everything. */
const PREVIEW_COUNT = 3;

export async function PcosTypeSelector() {
  const types = await getPcosTypes();

  return (
    <PersistedRadioGroup
      name={RADIO_NAME}
      storageKey={SELECTED_TYPE_STORAGE_KEY}
      allowedValues={types.map((type) => type.id)}
      className="group flex flex-col gap-10"
    >
      <fieldset>
        {/* The page's heading describes the choice visually. */}
        <legend className="sr-only">Choose your PCOS type</legend>

        <div className="grid gap-4 sm:grid-cols-2">
          {types.map((type) => (
            <TypeCard key={type.id} type={type} />
          ))}
        </div>
      </fieldset>

      <section aria-label="Your recommendations">
        <EmptyPreview />
        {types.map((type) => (
          <TypePreview key={type.id} type={type} />
        ))}
      </section>
    </PersistedRadioGroup>
  );
}

function TypeCard({ type }: { type: PcosType }) {
  const inputId = `pcos-${type.id}`;
  const descriptionId = `${inputId}-description`;
  const accent = pcosTypeStyle(type.id);

  return (
    <label
      htmlFor={inputId}
      className={`group/card relative flex cursor-pointer flex-col gap-3 rounded-2xl border-2 border-line bg-surface p-5 transition-colors hover:border-ink/30 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plum ${accent.selectedCard}`}
    >
      <input
        id={inputId}
        type="radio"
        name={RADIO_NAME}
        value={type.id}
        aria-describedby={descriptionId}
        className="sr-only"
      />

      <span className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={`size-3 rounded-full ${accent.dot}`}
          />
          <span className="text-lg font-semibold text-ink">{type.name}</span>
        </span>
        <CheckIndicator />
      </span>

      <span id={descriptionId} className="flex flex-col gap-3">
        <span className="text-sm font-medium text-ink-muted">
          {type.tagline}
        </span>
        <span className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
            Common signs
          </span>
          <span className="flex flex-wrap gap-1.5">
            {type.signs.slice(0, PREVIEW_COUNT).map((sign) => (
              <span
                key={sign}
                className="rounded-full bg-ink/5 px-2.5 py-1 text-xs text-ink"
              >
                {sign}
              </span>
            ))}
          </span>
        </span>
      </span>
    </label>
  );
}

function CheckIndicator() {
  return (
    <span
      aria-hidden="true"
      className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-line text-white transition-colors group-has-[:checked]/card:border-plum group-has-[:checked]/card:bg-plum"
    >
      <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
        <path
          d="M3.5 8.5l3 3 6-7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function EmptyPreview() {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line p-8 text-center text-ink-muted group-has-[:checked]:hidden">
      Choose a type above to see where to start with food, movement, and
      lifestyle.
    </div>
  );
}

function TypePreview({ type }: { type: PcosType }) {
  const accent = pcosTypeStyle(type.id);

  return (
    <div
      className={`hidden rounded-3xl p-6 sm:p-8 ${accent.softBg} ${accent.previewVisible}`}
    >
      <p
        className={`text-sm font-semibold tracking-wide uppercase ${accent.text}`}
      >
        Your starting plan
      </p>
      <h2 className="mt-1 font-display text-2xl text-ink sm:text-3xl">
        {type.name} PCOS
      </h2>
      <p className="mt-3 max-w-2xl text-ink-muted">{type.summary}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {RECOMMENDATION_CATEGORIES.map((category) => (
          <div key={category} className="rounded-2xl bg-surface p-5">
            <h3 className="font-semibold text-ink">
              {RECOMMENDATION_LABELS[category]}
            </h3>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm text-ink">
              {type.plan[category].items
                .slice(0, PREVIEW_COUNT)
                .map(({ title }) => (
                  <li key={title} className="flex gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 size-1.5 shrink-0 rounded-full ${accent.dot}`}
                    />
                    {title}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>

      <Link
        href={pcosTypeHref(type.id)}
        prefetch={true}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-plum px-5 py-3 font-medium text-white transition-colors hover:bg-plum-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
      >
        See your full {type.name.toLowerCase()} plan
        <ArrowRightIcon />
      </Link>
    </div>
  );
}
