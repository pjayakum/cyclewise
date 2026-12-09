import type { Metadata } from "next";
import { getPcosTypes, getQuiz } from "@/lib/api";
import { QuizFlow } from "./quiz-flow";

export const ensureStatic = "navigation";

export const metadata: Metadata = {
  title: "PCOS type quiz",
  description:
    "Answer a few questions to find your likely PCOS type and get a starting plan for food, movement, and lifestyle.",
};

export default async function QuizPage() {
  const [quiz, types] = await Promise.all([getQuiz(), getPcosTypes()]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-6 pt-6 pb-20 sm:pt-10">
      <QuizFlow quiz={quiz} types={types} />
    </main>
  );
}
