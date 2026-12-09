import Link from "next/link";
import { getPcosTypes } from "@/lib/api";
import { pcosTypeHref, pcosTypeStyle } from "@/lib/pcos-type-styles";
import { Logo } from "./logo";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum";

const navLink = `rounded text-ink-muted transition-colors hover:text-ink ${focusRing}`;

// Typed in rather than read from the clock: reading the date on the server
// would stop pages from being prerendered. Update it each January.
const COPYRIGHT_YEAR = 2026;

export function SiteHeader() {
  return (
    <header className="border-b border-line/70">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-6 py-4">
        <Link href="/" className={`rounded ${focusRing}`}>
          <Logo />
        </Link>
        <nav aria-label="Main">
          <ul className="flex items-center gap-3 text-sm font-medium sm:gap-5">
            <li>
              <Link href="/types" className={navLink}>
                PCOS types
              </Link>
            </li>
            <li>
              <Link
                href="/quiz"
                className={`inline-block rounded-full bg-plum px-3.5 py-2 text-white transition-colors hover:bg-plum-dark sm:px-4 ${focusRing}`}
              >
                Take the quiz
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export async function SiteFooter() {
  const types = await getPcosTypes();

  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className={`inline-block rounded ${focusRing}`}>
            <Logo />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
            PCOS wellness, matched to your type. Food, movement, and lifestyle
            ideas that fit how your body works.
          </p>
        </div>

        <nav aria-labelledby="footer-start">
          <h2 id="footer-start" className="text-sm font-semibold text-ink">
            Get started
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/quiz" className={navLink}>
                Take the quiz
              </Link>
            </li>
            <li>
              <Link href="/types" className={navLink}>
                Compare all types
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-types">
          <h2 id="footer-types" className="text-sm font-semibold text-ink">
            PCOS types
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {types.map((type) => (
              <li key={type.id}>
                <Link
                  href={pcosTypeHref(type.id)}
                  className={`inline-flex items-center gap-2 ${navLink}`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-full ${pcosTypeStyle(type.id).dot}`}
                  />
                  {type.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto max-w-5xl space-y-3 px-6 py-6 text-sm leading-relaxed text-ink-muted">
          <p>
            CycleWise is for general wellness information, not medical advice.
            These PCOS types are a common framework, not formal diagnoses. Talk
            with your doctor before changing your diet, exercise, medication, or
            supplements.
          </p>
          <p>© {COPYRIGHT_YEAR} CycleWise. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
