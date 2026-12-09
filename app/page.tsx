import Link from "next/link";
import { getPcosTypes, getQuiz } from "@/lib/api";
import { pcosTypeHref, pcosTypeStyle } from "@/lib/pcos-type-styles";
import { ArrowRightIcon } from "./components/icons";

export const ensureStatic = "navigation";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-plum px-6 py-3.5 text-lg font-medium text-white transition-colors hover:bg-plum-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum";

const STEPS = [
  {
    title: "Answer a few questions",
    body: "About your cycle, energy, stress, skin, and any test results you know.",
  },
  {
    title: "See your likely type",
    body: "And why we suggested it, based on your answers.",
  },
  {
    title: "Get your starting plan",
    body: "Food, movement, and lifestyle habits that support your type.",
  },
];

export default async function Home() {
  const [types, quiz] = await Promise.all([getPcosTypes(), getQuiz()]);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-20 px-6 pt-8 pb-20 sm:pt-16">
      <section className="max-w-2xl">
        <p className="text-sm font-semibold tracking-wide text-plum uppercase">
          Free PCOS type quiz
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-6xl">
          What&apos;s driving your PCOS?
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-muted">
          PCOS isn&apos;t the same for everyone. Blood sugar, stress,
          inflammation, or coming off the pill can each be the main driver.
          Answer {quiz.questions.length} quick questions to find your likely
          type, and get food, movement, and lifestyle habits that fit it.
        </p>

        <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
          <Link href="/quiz" className={primaryButton}>
            Find your PCOS type
            <ArrowRightIcon />
          </Link>
          <Link
            href="/types"
            className="rounded font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
          >
            I already know my type
          </Link>
        </div>

        <p className="mt-6 text-sm text-ink-muted">
          About 2 minutes. No sign-up. Your answers stay on your device.
        </p>
      </section>

      <section aria-labelledby="how-it-works-heading">
        <h2
          id="how-it-works-heading"
          className="font-display text-2xl text-ink sm:text-3xl"
        >
          How it works
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-line bg-surface p-6"
            >
              <span
                aria-hidden="true"
                className="grid size-8 place-items-center rounded-full bg-plum/10 font-semibold text-plum"
              >
                {index + 1}
              </span>
              <h3 className="mt-4 font-semibold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="types-heading">
        <h2
          id="types-heading"
          className="font-display text-2xl text-ink sm:text-3xl"
        >
          The four PCOS types
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {types.map((type) => (
            <li key={type.id}>
              <Link
                href={pcosTypeHref(type.id)}
                prefetch={true}
                className="flex h-full items-start gap-3 rounded-2xl border-2 border-line bg-surface p-5 transition-colors hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
              >
                <span
                  aria-hidden="true"
                  className={`mt-1.5 size-3 shrink-0 rounded-full ${pcosTypeStyle(type.id).dot}`}
                />
                <span className="flex flex-col gap-1">
                  <span className="font-semibold text-ink">{type.name}</span>
                  <span className="text-sm text-ink-muted">{type.tagline}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col items-start gap-5 rounded-3xl bg-plum/5 p-8 sm:p-10">
        <h2 className="font-display text-2xl text-ink sm:text-3xl">
          Not sure which one is you?
        </h2>
        <p className="max-w-xl text-ink-muted">
          Many people show signs of more than one type. The quiz looks at your
          answers together and tells you which pattern fits best.
        </p>
        <Link href="/quiz" className={primaryButton}>
          Take the quiz
          <ArrowRightIcon />
        </Link>
      </section>
    </main>
  );
}
