"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { InlineScript } from "./inline-script";

interface PersistedRadioGroupProps {
  /** The `name` shared by the radio inputs rendered in `children`. */
  name: string;
  storageKey: string;
  /** Only these stored values are restored. */
  allowedValues: readonly string[];
  className?: string;
  children: ReactNode;
}

/**
 * Remembers which radio in `children` is checked, across visits.
 *
 * The radios stay uncontrolled: CSS `:checked` / `:has()` drives the
 * selected-card styling and which details are shown, so the content
 * renders entirely on the server. This wrapper only saves the choice and
 * restores it:
 * - inline script: on full page loads, before first paint (no flash)
 * - layout effect: on client-side navigations, and after the dev-mode
 *   Strict Mode remount
 */
export function PersistedRadioGroup({
  name,
  storageKey,
  allowedValues,
  className,
  children,
}: PersistedRadioGroupProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stored = readStored(storageKey, allowedValues);
    if (!stored || !ref.current) return;
    const input = ref.current.querySelector<HTMLInputElement>(
      `input[type="radio"][name="${CSS.escape(name)}"][value="${CSS.escape(stored)}"]`,
    );
    if (input) input.checked = true;
  }, [name, storageKey, allowedValues]);

  function handleChange(event: React.ChangeEvent<HTMLDivElement>) {
    const target = event.target as unknown as HTMLInputElement;
    if (target.type !== "radio" || target.name !== name || !target.checked) {
      return;
    }
    try {
      localStorage.setItem(storageKey, target.value);
    } catch {
      // Storage can be unavailable, e.g. blocked or full. Selection still works.
    }
  }

  // Runs while the HTML is parsed, so it must follow the radios in the markup.
  const restoreScript = `{try{var v=localStorage.getItem(${JSON.stringify(storageKey)});if(v&&${JSON.stringify(allowedValues)}.indexOf(v)>-1){var el=document.querySelector('input[type="radio"][name=${JSON.stringify(name)}][value="'+v+'"]');if(el)el.checked=true}}catch(e){}}`;

  return (
    <div ref={ref} className={className} onChange={handleChange}>
      {children}
      <InlineScript html={restoreScript} />
    </div>
  );
}

function readStored(storageKey: string, allowedValues: readonly string[]) {
  try {
    const value = localStorage.getItem(storageKey);
    return value && allowedValues.includes(value) ? value : null;
  } catch {
    return null;
  }
}
