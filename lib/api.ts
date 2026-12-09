import { cacheLife, cacheTag } from "next/cache";
import type { PcosType, Quiz } from "@/bff/src/types";

/**
 * Client for the CycleWise BFF, the Express API in /bff. Server-side only: these
 * run in Server Components, so the browser never calls the API directly.
 *
 * Responses are cached with `use cache`, which keeps every page prerendered:
 * the API is called at build time, and again in the background once an hour
 * (cacheLife "hours"). Because of that, `next build` needs the API running.
 */

const API_URL = process.env.CYCLEWISE_API_URL ?? "http://localhost:4000";

export async function getPcosTypes(): Promise<PcosType[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("pcos-types");

  const res = await request("/api/types");
  if (!res.ok) throw await apiError(res);
  return res.json();
}

/** Returns `null` when the API has no type with this slug. */
export async function getPcosType(slug: string): Promise<PcosType | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("pcos-types", `pcos-type:${slug}`);

  const res = await request(`/api/types/${encodeURIComponent(slug)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw await apiError(res);
  return res.json();
}

export async function getQuiz(): Promise<Quiz> {
  "use cache";
  cacheLife("hours");
  cacheTag("quiz");

  const res = await request("/api/quiz");
  if (!res.ok) throw await apiError(res);
  return res.json();
}

async function request(path: string) {
  const url = `${API_URL}${path}`;
  try {
    // The `use cache` functions above decide how long API data is kept.
    // Without "no-store", Next.js also kept each response in its fetch cache
    // (.next/cache/fetch-cache), which outlives builds: a rebuild after an
    // API content change still served the old content for up to an hour.
    return await fetch(url, { cache: "no-store" });
  } catch (cause) {
    throw new Error(
      `Couldn't reach the CycleWise API at ${url}. Is it running? Start it with "npm run dev:bff", or set CYCLEWISE_API_URL.`,
      { cause },
    );
  }
}

async function apiError(res: Response) {
  const body = await res.text();
  return new Error(
    `CycleWise API ${res.url} responded ${res.status}: ${body.slice(0, 200)}`,
  );
}
