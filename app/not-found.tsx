import Link from "next/link";
import { ArrowLeftIcon } from "./components/icons";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start gap-4 px-6 pt-14 pb-20">
      <p className="text-sm font-semibold tracking-wide text-plum uppercase">
        404
      </p>
      <h1 className="font-display text-4xl text-ink">
        We couldn&apos;t find that page
      </h1>
      <p className="max-w-xl text-lg text-ink-muted">
        The link may be broken, or the page may have moved.
      </p>
      <Link
        href="/"
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-plum px-5 py-3 font-medium text-white transition-colors hover:bg-plum-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum"
      >
        <ArrowLeftIcon />
        Back to the home page
      </Link>
    </main>
  );
}
