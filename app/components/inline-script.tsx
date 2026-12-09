"use client";

/**
 * Renders a script that runs during HTML parsing (before first paint) on full
 * page loads, without React's dev warning about rendering <script> tags.
 * See node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
