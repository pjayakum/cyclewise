import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon } from "@/app/components/icons";
import {
  BulletList,
  MealList,
  RecommendationList,
} from "@/app/components/plan-content";
import { getPcosType, getPcosTypes } from "@/lib/api";
import {
  RECOMMENDATION_CATEGORIES,
  RECOMMENDATION_LABELS,
  pcosTypeHref,
  pcosTypeStyle,
  type PcosType,
  type RecommendationCategory,
} from "@/lib/pcos-type-styles";

/**
 * Next.js keeps up to 3 visited routes in the DOM (hidden with <Activity>),
 * so several type pages can coexist. Prefix ids with the type to keep
 * anchors and aria references pointing at the visible page.
 */
function sectionId(type: PcosType, name: string) {
  return `${type.id}-${name}`;
}

// Every type page is prerendered at build time. Fail the build if anything
// here starts needing per-request rendering.
export const ensureStatic = "navigation";

// The whole page depends on the slug, so there's no meaningful App Shell to
// share across type links. Opting out of instant-navigation validation lets
// the page await `params` at the top: direct visits paint the full prerendered
// page instead of a skeleton, and links to this route use `prefetch={true}`
// so client navigations are still instant.
// See node_modules/next/dist/docs/messages/instant-shell-url-data.md
export const instant = false;

export async function generateStaticParams() {
  const types = await getPcosTypes();
  return types.map((type) => ({ slug: type.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/types/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const type = await getPcosType(slug);
  if (!type) return {};
  return {
    title: `${type.name} PCOS`,
    description: `${type.summary} Food, movement, and lifestyle recommendations for ${type.name.toLowerCase()} PCOS.`,
  };
}

export default async function PcosTypePage({
  params,
}: PageProps<"/types/[slug]">) {
  const { slug } = await params;
  const [type, allTypes] = await Promise.all([
    getPcosType(slug),
    getPcosTypes(),
  ]);
  // Cache Components has no `dynamicParams = false`, so unknown slugs (the
  // API returns 404 for them) are rejected here.
  if (!type) notFound();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-14 px-6 pt-4 pb-20">
      <div className="flex flex-col gap-6">
        <Link
          href="/types"
          className="inline-flex w-fit items-center gap-2 rounded text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
        >
          <ArrowLeftIcon />
          All PCOS types
        </Link>
        <Hero type={type} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <SignsCard type={type} />
        <AskYourDoctorCard type={type} />
      </div>

      <Plan type={type} />
      <SampleDay type={type} />
      <OtherTypes current={type} all={allTypes} />
    </main>
  );
}

function Hero({ type }: { type: PcosType }) {
  const accent = pcosTypeStyle(type.id);

  return (
    <header className={`rounded-3xl p-6 sm:p-10 ${accent.softBg}`}>
      <p
        className={`flex items-center gap-2 text-sm font-semibold tracking-wide uppercase ${accent.text}`}
      >
        <span
          aria-hidden="true"
          className={`size-2.5 rounded-full ${accent.dot}`}
        />
        PCOS type
      </p>
      <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
        {type.name} PCOS
      </h1>
      <p className="mt-2 text-lg font-medium text-ink">{type.tagline}</p>
      <div className="mt-6 flex max-w-2xl flex-col gap-4 leading-relaxed text-ink-muted">
        {type.overview.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </header>
  );
}

function SignsCard({ type }: { type: PcosType }) {
  const accent = pcosTypeStyle(type.id);

  return (
    <section
      aria-labelledby={sectionId(type, "signs-heading")}
      className="rounded-2xl border border-line bg-surface p-6"
    >
      <h2
        id={sectionId(type, "signs-heading")}
        className="text-lg font-semibold text-ink"
      >
        Signs this might be you
      </h2>
      <BulletList items={type.signs} dotClass={accent.dot} className="mt-4" />
    </section>
  );
}

function AskYourDoctorCard({ type }: { type: PcosType }) {
  return (
    <section
      aria-labelledby={sectionId(type, "doctor-heading")}
      className="rounded-2xl border border-line bg-surface p-6"
    >
      <h2
        id={sectionId(type, "doctor-heading")}
        className="text-lg font-semibold text-ink"
      >
        Ask your doctor about
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        Testing can confirm what&apos;s driving your symptoms.
      </p>
      <BulletList
        items={type.askYourDoctor}
        dotClass="bg-plum"
        className="mt-4"
      />
    </section>
  );
}

function Plan({ type }: { type: PcosType }) {
  return (
    <section
      aria-labelledby={sectionId(type, "plan-heading")}
      className="flex flex-col gap-8"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2
          id={sectionId(type, "plan-heading")}
          className="font-display text-3xl text-ink sm:text-4xl"
        >
          Your plan
        </h2>
        <nav aria-label="Plan sections">
          <ul className="flex gap-2">
            {RECOMMENDATION_CATEGORIES.map((category) => (
              <li key={category}>
                <a
                  href={`#${sectionId(type, category)}`}
                  className="block rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
                >
                  {RECOMMENDATION_LABELS[category]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {RECOMMENDATION_CATEGORIES.map((category) => (
        <PlanSection key={category} type={type} category={category} />
      ))}
    </section>
  );
}

function PlanSection({
  type,
  category,
}: {
  type: PcosType;
  category: RecommendationCategory;
}) {
  const { intro, items } = type.plan[category];
  const headingId = sectionId(type, `${category}-heading`);
  const accent = pcosTypeStyle(type.id);

  return (
    <section
      id={sectionId(type, category)}
      aria-labelledby={headingId}
      className="scroll-mt-6 border-t border-line pt-8"
    >
      <h3 id={headingId} className="font-display text-2xl text-ink">
        {RECOMMENDATION_LABELS[category]}
      </h3>
      <p className="mt-2 max-w-2xl text-ink-muted">{intro}</p>
      <div className="mt-6">
        <RecommendationList items={items} borderClass={accent.border} />
      </div>
    </section>
  );
}

function SampleDay({ type }: { type: PcosType }) {
  const accent = pcosTypeStyle(type.id);

  return (
    <section
      aria-labelledby={sectionId(type, "sample-day-heading")}
      className={`rounded-3xl p-6 sm:p-10 ${accent.softBg}`}
    >
      <h2
        id={sectionId(type, "sample-day-heading")}
        className="font-display text-2xl text-ink"
      >
        A sample day of eating
      </h2>
      <p className="mt-2 text-ink-muted">
        Ideas to adapt, not a strict meal plan.
      </p>
      <div className="mt-6">
        <MealList meals={type.sampleDay} labelClass={accent.text} />
      </div>
    </section>
  );
}

function OtherTypes({ current, all }: { current: PcosType; all: PcosType[] }) {
  const others = all.filter((other) => other.id !== current.id);

  return (
    <section aria-labelledby={sectionId(current, "other-types-heading")}>
      <h2
        id={sectionId(current, "other-types-heading")}
        className="font-display text-2xl text-ink"
      >
        Not quite right? Explore other types
      </h2>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {others.map((type) => (
          <li key={type.id}>
            <Link
              href={pcosTypeHref(type.id)}
              prefetch={true}
              className="group flex h-full flex-col gap-2 rounded-2xl border-2 border-line bg-surface p-5 transition-colors hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
            >
              <span className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`size-3 rounded-full ${pcosTypeStyle(type.id).dot}`}
                />
                <span className="font-semibold text-ink">{type.name}</span>
              </span>
              <span className="text-sm text-ink-muted">{type.tagline}</span>
              <span className="mt-auto flex items-center gap-1.5 pt-2 text-sm font-medium text-plum">
                View plan
                <span className="transition-transform group-hover:translate-x-0.5">
                  <ArrowRightIcon />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
