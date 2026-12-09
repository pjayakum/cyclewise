import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon } from "@/app/components/icons";
import { PcosTypeSelector } from "@/app/components/pcos-type-selector";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "PCOS types",
  description:
    "The four PCOS types: insulin-resistant, adrenal, inflammatory, and post-pill. Choose yours to see where to start.",
};

export default function TypesPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 pt-8 pb-20 sm:pt-14">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl leading-tight text-ink sm:text-5xl">
          Which PCOS type sounds most like you?
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">
          Pick the closest match. You can change it anytime.
        </p>
        <Link
          href="/quiz"
          className="mt-4 inline-flex items-center gap-2 rounded font-medium text-plum hover:text-plum-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
        >
          Not sure? Take the quiz
          <ArrowRightIcon />
        </Link>
      </div>

      <PcosTypeSelector />
    </main>
  );
}
