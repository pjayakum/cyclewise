import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { createApp } from "../src/app.ts";
import { PCOS_TYPES } from "../src/data/pcos-types.ts";
import { QUIZ } from "../src/data/quiz.ts";

let baseUrl: string;
let close: () => void;

before(async () => {
  const server = createApp().listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;
  close = () => server.close();
});

after(() => close());

describe("GET /api/quiz", () => {
  it("returns the quiz as JSON", async () => {
    const res = await fetch(`${baseUrl}/api/quiz`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), QUIZ);
  });
});

describe("quiz data", () => {
  const typeIds = new Set<string>(PCOS_TYPES.map((t) => t.id));

  it("has unique question ids, and unique option ids per question", () => {
    const questionIds = QUIZ.questions.map((q) => q.id);
    assert.equal(new Set(questionIds).size, questionIds.length);
    for (const q of QUIZ.questions) {
      const optionIds = q.options.map((o) => o.id);
      assert.equal(new Set(optionIds).size, optionIds.length, q.id);
    }
  });

  it("only scores types the API serves", () => {
    for (const q of QUIZ.questions) {
      for (const o of q.options) {
        for (const id of Object.keys(o.scores ?? {})) {
          assert.ok(
            typeIds.has(id),
            `${q.id}/${o.id} scores unknown type ${id}`,
          );
        }
      }
    }
  });

  it("gives a reason for every answer that scores points or is a thyroid sign", () => {
    for (const q of QUIZ.questions) {
      for (const o of q.options) {
        const positive = Object.values(o.scores ?? {}).some((n) => n > 0);
        if (positive || o.thyroidSign) {
          assert.ok(o.reason, `${q.id}/${o.id} needs a reason`);
        }
      }
    }
  });

  it("only uses `exclusive` in multiple-choice questions", () => {
    for (const q of QUIZ.questions) {
      if (q.kind === "single") {
        assert.ok(!q.options.some((o) => o.exclusive), q.id);
      }
    }
  });

  it("can point to every type", () => {
    for (const id of typeIds) {
      const reachable = QUIZ.questions.some((q) =>
        q.options.some((o) => (o.scores?.[id as never] ?? 0) > 0),
      );
      assert.ok(reachable, `no answer scores ${id}`);
    }
  });
});
