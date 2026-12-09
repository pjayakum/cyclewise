import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { PcosTypeId, Quiz } from "../bff/src/types.ts";
import { QUIZ } from "../bff/src/data/quiz.ts";
import {
  scoreQuiz,
  toggleAnswer,
  type QuizAnswers,
  type QuizResult,
} from "./quiz-scoring.ts";

const TYPES: PcosTypeId[] = [
  "insulin-resistant",
  "adrenal",
  "inflammatory",
  "post-pill",
];

/** Answers with nothing pointing anywhere; override per test. */
const NEUTRAL: QuizAnswers = {
  "stopped-birth-control": ["no"],
  "cycles-before-birth-control": ["not-applicable"],
  "after-meals": ["fine"],
  cravings: ["rarely"],
  skin: ["none"],
  stress: ["manageable"],
  sleep: ["well"],
  exercise: ["fine"],
  body: ["none"],
  family: ["none"],
  "blood-tests": ["unknown"],
};

function score(overrides: QuizAnswers): QuizResult {
  return scoreQuiz(QUIZ, { ...NEUTRAL, ...overrides }, TYPES);
}

function primaryOf(result: QuizResult) {
  assert.equal(result.status, "match");
  return result.primary.type;
}

describe("scoreQuiz: sample answer sets", () => {
  it("insulin-resistant", () => {
    const result = score({
      "after-meals": ["crash"],
      cravings: ["often"],
      skin: ["dark-patches", "skin-tags"],
      family: ["diabetes"],
    });
    assert.equal(primaryOf(result), "insulin-resistant");
    assert.equal(result.status === "match" && result.secondary, null);
  });

  it("adrenal, even without blood tests", () => {
    const result = score({ stress: ["wired-tired"], sleep: ["trouble"] });
    assert.equal(primaryOf(result), "adrenal");
  });

  it("adrenal, from exercise and eating patterns", () => {
    const result = score({
      exercise: ["drained"],
      cravings: ["skip-then-overeat"],
    });
    assert.equal(primaryOf(result), "adrenal");
  });

  it("inflammatory", () => {
    const result = score({
      "after-meals": ["bloated"],
      skin: ["eczema"],
      body: ["joints", "headaches", "digestion"],
    });
    assert.equal(primaryOf(result), "inflammatory");
  });

  it("post-pill", () => {
    const result = score({
      "stopped-birth-control": ["within-6-months"],
      "cycles-before-birth-control": ["regular"],
      skin: ["acne-after-pill"],
    });
    assert.equal(primaryOf(result), "post-pill");
  });

  it("doesn't suggest post-pill when cycles were irregular before the pill", () => {
    const result = score({
      "stopped-birth-control": ["within-6-months"],
      "cycles-before-birth-control": ["irregular"],
    });
    assert.equal(result.status, "unclear");
  });

  it("a blood test result outweighs a single symptom", () => {
    const result = score({
      "after-meals": ["crash"],
      "blood-tests": ["dhea-s"],
    });
    assert.equal(primaryOf(result), "adrenal");
  });
});

describe("scoreQuiz: result shape", () => {
  it("is unclear when nothing points anywhere", () => {
    assert.equal(score({}).status, "unclear");
  });

  it("is unclear with no answers at all", () => {
    assert.equal(scoreQuiz(QUIZ, {}, TYPES).status, "unclear");
  });

  it("shows a close runner-up as a second match", () => {
    const result = score({
      stress: ["wired-tired"],
      sleep: ["trouble"],
      "after-meals": ["crash"],
      cravings: ["often"],
    });
    assert.equal(result.status, "match");
    assert.equal(result.primary.type, "adrenal");
    assert.equal(result.secondary?.type, "insulin-resistant");
  });

  it("explains a match with the answers that pointed to it", () => {
    const result = score({ "after-meals": ["crash"], cravings: ["often"] });
    assert.equal(result.status, "match");
    assert.deepEqual(result.primary.reasons, [
      "You feel sleepy or shaky after carb-heavy meals",
      "You crave sugar or carbs most days",
    ]);
  });

  it("compares types by strength, so types with fewer questions aren't disadvantaged", () => {
    const max = Object.fromEntries(
      score({}).ranked.map((s) => [s.type, s.maxPoints]),
    );
    // If these change, check the sample answer sets above still make sense.
    assert.deepEqual(max, {
      "insulin-resistant": 19,
      adrenal: 14,
      inflammatory: 20,
      "post-pill": 10,
    });
  });

  it("breaks ties in type order", () => {
    const quiz: Quiz = {
      version: 1,
      questions: [
        {
          id: "q",
          prompt: "?",
          kind: "multiple",
          options: [
            { id: "a", label: "A", scores: { adrenal: 2 }, reason: "A" },
            { id: "b", label: "B", scores: { inflammatory: 2 }, reason: "B" },
          ],
        },
      ],
    };
    const both = { q: ["b", "a"] };
    const inOrder = scoreQuiz(quiz, both, ["adrenal", "inflammatory"]);
    const reversed = scoreQuiz(quiz, both, ["inflammatory", "adrenal"]);
    assert.equal(inOrder.status === "match" && inOrder.primary.type, "adrenal");
    assert.equal(
      reversed.status === "match" && reversed.primary.type,
      "inflammatory",
    );
  });
});

describe("scoreQuiz: thyroid signs", () => {
  it("collects thyroid signs without scoring a PCOS type", () => {
    const result = score({ body: ["cold", "hair-skin"], family: ["thyroid"] });
    assert.deepEqual(result.thyroidReasons, [
      "You often feel cold when others don't",
      "You have thinning hair or very dry skin",
      "A thyroid condition runs in your family",
    ]);
    assert.equal(result.status, "unclear");
  });
});

describe("scoreQuiz: invalid answers", () => {
  it("ignores unknown question and option ids", () => {
    const result = score({
      "not-a-question": ["x"],
      cravings: ["not-an-option"],
    });
    assert.equal(result.status, "unclear");
  });

  it("lets an exclusive option cancel the others", () => {
    const result = score({ skin: ["eczema", "none"] });
    assert.equal(result.status, "unclear");
  });

  it("uses only the first answer of a single-choice question", () => {
    const result = score({ cravings: ["rarely", "often"] });
    assert.equal(
      result.ranked.find((s) => s.type === "insulin-resistant")?.points,
      0,
    );
  });
});

describe("toggleAnswer", () => {
  const single = QUIZ.questions.find((q) => q.id === "cravings")!;
  const multiple = QUIZ.questions.find((q) => q.id === "skin")!;

  it("replaces the answer in a single-choice question", () => {
    assert.deepEqual(toggleAnswer(single, ["often"], "rarely"), ["rarely"]);
  });

  it("adds and removes options in a multiple-choice question", () => {
    const added = toggleAnswer(multiple, ["eczema"], "skin-tags");
    assert.deepEqual(added, ["eczema", "skin-tags"]);
    assert.deepEqual(toggleAnswer(multiple, added, "eczema"), ["skin-tags"]);
  });

  it("clears other options when an exclusive one is chosen, and vice versa", () => {
    assert.deepEqual(toggleAnswer(multiple, ["eczema", "skin-tags"], "none"), [
      "none",
    ]);
    assert.deepEqual(toggleAnswer(multiple, ["none"], "eczema"), ["eczema"]);
  });
});
