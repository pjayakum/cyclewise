import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import { createApp } from "../src/app.ts";
import { PCOS_TYPES } from "../src/data/pcos-types.ts";

let baseUrl: string;
let close: () => void;

before(async () => {
  const server = createApp().listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;
  close = () => server.close();
});

after(() => close());

describe("GET /api/types", () => {
  it("returns every PCOS type as JSON", async () => {
    const res = await fetch(`${baseUrl}/api/types`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /application\/json/);
    const body = await res.json();
    assert.deepEqual(
      body.map((t: { id: string }) => t.id),
      ["insulin-resistant", "adrenal", "inflammatory", "post-pill"],
    );
    assert.deepEqual(body, PCOS_TYPES);
  });
});

describe("GET /api/types/:slug", () => {
  it("returns one type", async () => {
    const res = await fetch(`${baseUrl}/api/types/adrenal`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.id, "adrenal");
    assert.equal(body.name, "Adrenal");
    assert.ok(body.plan.food.items.length > 0);
  });

  it("returns a JSON 404 for an unknown slug", async () => {
    const res = await fetch(`${baseUrl}/api/types/not-a-type`);
    assert.equal(res.status, 404);
    assert.deepEqual(await res.json(), {
      error: { status: 404, message: 'No PCOS type with slug "not-a-type"' },
    });
  });

  it("matches slugs case-sensitively", async () => {
    const res = await fetch(`${baseUrl}/api/types/Adrenal`);
    assert.equal(res.status, 404);
  });
});

describe("unknown routes", () => {
  it("return a JSON 404", async () => {
    const res = await fetch(`${baseUrl}/api/nope`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.error.status, 404);
  });
});

describe("data", () => {
  it("has unique ids and the content the frontend relies on", () => {
    const ids = PCOS_TYPES.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const type of PCOS_TYPES) {
      assert.ok(type.signs.length >= 3, `${type.id}: at least 3 signs`);
      for (const category of ["food", "movement", "lifestyle"] as const) {
        assert.ok(
          type.plan[category].items.length >= 3,
          `${type.id}: at least 3 ${category} items`,
        );
      }
    }
  });
});
