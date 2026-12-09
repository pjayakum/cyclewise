"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { PcosType, Quiz, QuizQuestion } from "@/bff/src/types";
import { ArrowLeftIcon, ArrowRightIcon } from "@/app/components/icons";
import {
  BulletList,
  MealList,
  RecommendationList,
} from "@/app/components/plan-content";
import { pcosTypeHref, pcosTypeStyle } from "@/lib/pcos-type-styles";
import {
  scoreQuiz,
  toggleAnswer,
  type QuizAnswers,
  type QuizResult,
  type TypeScore,
} from "@/lib/quiz-scoring";
import { saveSelectedType } from "@/lib/selected-type";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-plum px-6 py-3 font-medium text-white transition-colors hover:bg-plum-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum";
const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-line bg-surface px-6 py-3 font-medium text-ink transition-colors hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum";

/**
 * Runs the quiz in the browser: answers and scoring never leave the device.
 * Next.js keeps this page in the DOM (hidden) after navigating away, so
 * progress and the result are still here when the user comes back.
 */
export function QuizFlow({ quiz, types }: { quiz: Quiz; types: PcosType[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasNavigated = useRef(false);

  const questionCount = quiz.questions.length;
  const showResult = step >= questionCount;
  const result = useMemo(
    () =>
      showResult
        ? scoreQuiz(
            quiz,
            answers,
            types.map((t) => t.id),
          )
        : null,
    [showResult, quiz, answers, types],
  );

  // Move focus to the new heading when the step changes, so keyboard and
  // screen reader users start at the new question. Not on first load.
  useEffect(() => {
    if (hasNavigated.current) headingRef.current?.focus();
  }, [step]);

  function goTo(nextStep: number) {
    hasNavigated.current = true;
    setStep(nextStep);
    window.scrollTo({ top: 0 });
  }

  function finish() {
    const finalResult = scoreQuiz(
      quiz,
      answers,
      types.map((t) => t.id),
    );
    if (finalResult.status === "match") {
      saveSelectedType(finalResult.primary.type);
    }
    goTo(questionCount);
  }

  function restart() {
    setAnswers({});
    goTo(0);
  }

  if (result) {
    return (
      <QuizResultView
        result={result}
        types={types}
        headingRef={headingRef}
        onRestart={restart}
      />
    );
  }

  const question = quiz.questions[step];
  return (
    <QuestionStep
      key={question.id}
      question={question}
      index={step}
      total={questionCount}
      selected={answers[question.id] ?? []}
      headingRef={headingRef}
      onToggle={(optionId) =>
        setAnswers((current) => ({
          ...current,
          [question.id]: toggleAnswer(question, current[question.id], optionId),
        }))
      }
      onBack={step > 0 ? () => goTo(step - 1) : undefined}
      onNext={() => (step === questionCount - 1 ? finish() : goTo(step + 1))}
    />
  );
}

function QuestionStep({
  question,
  index,
  total,
  selected,
  headingRef,
  onToggle,
  onBack,
  onNext,
}: {
  question: QuizQuestion;
  index: number;
  total: number;
  selected: string[];
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onToggle: (optionId: string) => void;
  onBack?: () => void;
  onNext: () => void;
}) {
  const id = useId();
  const headingId = `${id}-heading`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const [showError, setShowError] = useState(false);
  const isLast = index === total - 1;
  const progress = Math.round((index / total) * 100);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected.length === 0) {
      setShowError(true);
      return;
    }
    onNext();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-ink-muted">
          Question {index + 1} of {total}
        </p>
        <div aria-hidden="true" className="h-2 rounded-full bg-ink/10">
          <div
            className="h-full rounded-full bg-plum transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <fieldset
        aria-labelledby={headingId}
        aria-describedby={
          [question.hint && hintId, showError && errorId]
            .filter(Boolean)
            .join(" ") || undefined
        }
        className="flex flex-col gap-6"
      >
        <div>
          <h1
            id={headingId}
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-3xl leading-tight text-ink focus:outline-none sm:text-4xl"
          >
            {question.prompt}
          </h1>
          {question.hint && (
            <p id={hintId} className="mt-3 text-ink-muted">
              {question.hint}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {question.options.map((option) => {
            const inputId = `${id}-${option.id}`;
            const checked = selected.includes(option.id);
            return (
              <label
                key={option.id}
                htmlFor={inputId}
                className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-line bg-surface p-4 transition-colors hover:border-ink/30 has-[:checked]:border-plum has-[:checked]:bg-plum/5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plum sm:p-5"
              >
                <input
                  id={inputId}
                  type={question.kind === "single" ? "radio" : "checkbox"}
                  name={`${id}-${question.id}`}
                  value={option.id}
                  checked={checked}
                  onChange={() => {
                    setShowError(false);
                    onToggle(option.id);
                  }}
                  className="sr-only"
                />
                <OptionIndicator kind={question.kind} checked={checked} />
                <span className="text-ink">{option.label}</span>
              </label>
            );
          })}
        </div>

        {showError && (
          <p id={errorId} role="alert" className="font-medium text-rose-800">
            {question.kind === "single"
              ? "Choose an answer to continue."
              : "Choose at least one option to continue."}
          </p>
        )}
      </fieldset>

      <div className="flex items-center justify-between gap-4">
        {onBack ? (
          <button type="button" onClick={onBack} className={secondaryButton}>
            <ArrowLeftIcon />
            Back
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className={primaryButton}>
          {isLast ? "See my result" : "Next"}
          <ArrowRightIcon />
        </button>
      </div>
    </form>
  );
}

function OptionIndicator({
  kind,
  checked,
}: {
  kind: QuizQuestion["kind"];
  checked: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-6 shrink-0 place-items-center border-2 text-white transition-colors ${
        kind === "single" ? "rounded-full" : "rounded-md"
      } ${checked ? "border-plum bg-plum" : "border-line bg-surface"}`}
    >
      {checked && (
        <svg viewBox="0 0 16 16" fill="none" className="size-3.5">
          <path
            d="M3.5 8.5l3 3 6-7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

function QuizResultView({
  result,
  types,
  headingRef,
  onRestart,
}: {
  result: QuizResult;
  types: PcosType[];
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onRestart: () => void;
}) {
  const typeById = new Map(types.map((t) => [t.id, t]));

  return (
    <div className="flex flex-col gap-8">
      {result.status === "match" ? (
        <MatchResult
          primary={result.primary}
          secondary={result.secondary}
          typeById={typeById}
          headingRef={headingRef}
        />
      ) : (
        <UnclearResult headingRef={headingRef} />
      )}

      {result.thyroidReasons.length > 0 && (
        <ThyroidNote reasons={result.thyroidReasons} />
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onRestart} className={secondaryButton}>
          Retake the quiz
        </button>
        <Link href="/types" className={secondaryButton}>
          Compare all types
        </Link>
      </div>

      <p className="text-sm leading-relaxed text-ink-muted">
        This quiz suggests a likely pattern based on your answers. It can&apos;t
        diagnose PCOS or its type. Your doctor can confirm what&apos;s driving
        your symptoms with blood tests.
      </p>
    </div>
  );
}

function MatchResult({
  primary,
  secondary,
  typeById,
  headingRef,
}: {
  primary: TypeScore;
  secondary: TypeScore | null;
  typeById: Map<string, PcosType>;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const type = typeById.get(primary.type);
  if (!type) return null;
  const accent = pcosTypeStyle(type.id);
  const secondaryType = secondary && typeById.get(secondary.type);

  return (
    <>
      <section className={`rounded-3xl p-6 sm:p-10 ${accent.softBg}`}>
        <p
          className={`flex items-center gap-2 text-sm font-semibold tracking-wide uppercase ${accent.text}`}
        >
          <span
            aria-hidden="true"
            className={`size-2.5 rounded-full ${accent.dot}`}
          />
          Your answers suggest
        </p>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 font-display text-4xl leading-tight text-ink focus:outline-none sm:text-5xl"
        >
          {type.name} PCOS
        </h1>
        <p className="mt-2 text-lg font-medium text-ink">{type.tagline}</p>
        <p className="mt-4 max-w-2xl leading-relaxed text-ink-muted">
          {type.summary}
        </p>

        <div className="mt-6 rounded-2xl bg-surface p-5">
          <h2 className="font-semibold text-ink">Why we suggested this</h2>
          <BulletList
            items={primary.reasons}
            dotClass={accent.dot}
            className="mt-3"
          />
        </div>
      </section>

      <ExplorePlan type={type} />

      {secondary && secondaryType && (
        <section className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-semibold text-ink">
            You also show some signs of {secondaryType.name.toLowerCase()} PCOS
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            It&apos;s common to have more than one driver.
          </p>
          <BulletList
            items={secondary.reasons}
            dotClass={pcosTypeStyle(secondaryType.id).dot}
            className="mt-3"
          />
          <Link
            href={pcosTypeHref(secondaryType.id)}
            prefetch={true}
            className="mt-4 inline-flex items-center gap-2 rounded font-medium text-plum hover:text-plum-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
          >
            See the {secondaryType.name.toLowerCase()} plan
            <ArrowRightIcon />
          </Link>
        </section>
      )}
    </>
  );
}

function UnclearResult({
  headingRef,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <section className="rounded-3xl bg-plum/5 p-6 sm:p-10">
      <p className="text-sm font-semibold tracking-wide text-plum uppercase">
        Your result
      </p>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-3 font-display text-4xl leading-tight text-ink focus:outline-none sm:text-5xl"
      >
        Your answers don&apos;t point clearly to one type
      </h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-ink-muted">
        That&apos;s useful to know. Your symptoms may be mild, mixed, or not
        well covered by a short quiz. Blood tests are the best way to find out
        what&apos;s driving them: ask your doctor about fasting insulin and
        glucose, DHEA-S, and inflammation markers like CRP.
      </p>
      <p className="mt-4 max-w-2xl leading-relaxed text-ink-muted">
        In the meantime, read about the four types and see which one sounds most
        like you.
      </p>
      <Link href="/types" className={`${primaryButton} mt-6`}>
        Explore the PCOS types
        <ArrowRightIcon />
      </Link>
    </section>
  );
}

function ThyroidNote({ reasons }: { reasons: string[] }) {
  return (
    <section
      aria-labelledby="thyroid-note-heading"
      className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-6"
    >
      <h2 id="thyroid-note-heading" className="font-semibold text-ink">
        Consider asking about a thyroid test
      </h2>
      <p className="mt-2 text-ink-muted">
        An underactive thyroid can cause symptoms that look like PCOS, and some
        of your answers can be signs of it:
      </p>
      <BulletList items={reasons} dotClass="bg-amber-400" className="mt-3" />
      <p className="mt-4 text-ink-muted">
        A simple blood test (TSH) can check. It&apos;s worth asking your doctor,
        especially if your symptoms don&apos;t improve.
      </p>
    </section>
  );
}

type ExploreTopicId = "food" | "workouts" | "meals" | "lifestyle" | "tests";

const EXPLORE_TOPICS: {
  id: ExploreTopicId;
  title: string;
  description: string;
}[] = [
  { id: "food", title: "Food", description: "What to eat and why" },
  {
    id: "workouts",
    title: "Workouts",
    description: "Exercise that suits your type",
  },
  { id: "meals", title: "Meal ideas", description: "A sample day of eating" },
  {
    id: "lifestyle",
    title: "Lifestyle",
    description: "Sleep, stress, and daily habits",
  },
  {
    id: "tests",
    title: "Tests to ask about",
    description: "What to check with your doctor",
  },
];

/** Lets the user pick which part of their plan to see first, right on the result. */
function ExplorePlan({ type }: { type: PcosType }) {
  const [topic, setTopic] = useState<ExploreTopicId | null>(null);
  const panelHeadingRef = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const panelId = `${id}-panel`;
  const accent = pcosTypeStyle(type.id);
  const typeName = type.name.toLowerCase();

  // Take keyboard and screen reader users to the content they asked for.
  useEffect(() => {
    if (topic) panelHeadingRef.current?.focus();
  }, [topic]);

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="rounded-3xl border border-line bg-surface p-6 sm:p-8"
    >
      <h2 id={`${id}-heading`} className="font-display text-2xl text-ink">
        What would you like to see first?
      </h2>
      <p className="mt-1 text-ink-muted">
        Your plan for {typeName} PCOS. Pick a topic to start.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {EXPLORE_TOPICS.map((option) => {
          const selected = topic === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              aria-controls={panelId}
              onClick={() => setTopic(option.id)}
              className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum ${
                selected
                  ? "border-plum bg-plum/5"
                  : "border-line bg-surface hover:border-ink/30"
              }`}
            >
              <span className="font-semibold text-ink">{option.title}</span>
              <span className="text-sm text-ink-muted">
                {option.description}
              </span>
            </button>
          );
        })}
      </div>

      <div id={panelId}>
        {topic && (
          <div className="mt-8 border-t border-line pt-8">
            <ExploreTopic
              topic={topic}
              type={type}
              accent={accent}
              headingRef={panelHeadingRef}
            />
          </div>
        )}
      </div>

      <Link
        href={pcosTypeHref(type.id)}
        prefetch={true}
        className={`${topic ? primaryButton : secondaryButton} mt-8`}
      >
        See your full {typeName} plan
        <ArrowRightIcon />
      </Link>
    </section>
  );
}

function ExploreTopic({
  topic,
  type,
  accent,
  headingRef,
}: {
  topic: ExploreTopicId;
  type: PcosType;
  accent: ReturnType<typeof pcosTypeStyle>;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  const typeName = type.name.toLowerCase();
  const content: Record<
    ExploreTopicId,
    { heading: string; intro: string; body: React.ReactNode }
  > = {
    food: {
      heading: `Food for ${typeName} PCOS`,
      intro: type.plan.food.intro,
      body: (
        <RecommendationList
          items={type.plan.food.items}
          borderClass={accent.border}
        />
      ),
    },
    workouts: {
      heading: `Workouts for ${typeName} PCOS`,
      intro: type.plan.movement.intro,
      body: (
        <RecommendationList
          items={type.plan.movement.items}
          borderClass={accent.border}
        />
      ),
    },
    meals: {
      heading: "A sample day of eating",
      intro: "Ideas to adapt, not a strict meal plan.",
      body: (
        <MealList
          meals={type.sampleDay}
          labelClass={accent.text}
          className="sm:grid-cols-2"
        />
      ),
    },
    lifestyle: {
      heading: `Lifestyle habits for ${typeName} PCOS`,
      intro: type.plan.lifestyle.intro,
      body: (
        <RecommendationList
          items={type.plan.lifestyle.items}
          borderClass={accent.border}
        />
      ),
    },
    tests: {
      heading: "Tests to ask your doctor about",
      intro: "Testing can confirm what's driving your symptoms.",
      body: <BulletList items={type.askYourDoctor} dotClass="bg-plum" />,
    },
  };
  const { heading, intro, body } = content[topic];

  return (
    <div className={`rounded-2xl p-5 sm:p-6 ${accent.softBg}`}>
      <h3
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-2xl text-ink focus:outline-none"
      >
        {heading}
      </h3>
      <p className="mt-2 text-ink-muted">{intro}</p>
      <div className="mt-6">{body}</div>
    </div>
  );
}
