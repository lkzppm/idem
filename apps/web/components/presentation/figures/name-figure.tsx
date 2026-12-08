"use client";

import { type CSSProperties, useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { useMessages } from "@/lib/i18n/client";
import { presentation } from "@/lib/i18n/messages/presentation";
import { type Named, nameFetchPage } from "@/lib/idem-demo";
import { useSlideActive } from "../deck";

/*
 * Two agents write the same `fetch_page` call differently; the producer's normalizers and JCS bring
 * both to one canonical form, and both get one name. Every string here is computed in the page by
 * `@idem/core` (`nameFetchPage`), nothing is typed in. The steps light up in turn, on a loop.
 */

/** Agent A's spelling, with the parts the normalizers change marked; agent B's is already tidy. */
const A_PARTS: [string, boolean][] = [
  ['{"url":"', false],
  ["HTTPS", true],
  ["://", false],
  ["Corpus.IDEM.dev:443", true],
  ["/doc/3?", false],
  ["v=1&lang=pt", true],
  ["#top", true],
  ['"}', false],
];
const A_URL = "HTTPS://Corpus.IDEM.dev:443/doc/3?v=1&lang=pt#top";
const B_URL = "https://corpus.idem.dev/doc/3?lang=pt&v=1";
const STEPS = 7;
const STEP_MS = 1150;

export function NameFigure() {
  const t = useMessages(presentation).names;
  const active = useSlideActive();
  const reduced = useReducedMotion();
  const [a, setA] = useState<Named | null>(null);
  const [b, setB] = useState<Named | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let stale = false;
    void Promise.all([nameFetchPage({ url: A_URL }), nameFetchPage({ url: B_URL })]).then(([x, y]) => {
      if (stale) return;
      setA(x);
      setB(y);
    });
    return () => {
      stale = true;
    };
  }, []);

  useEffect(() => {
    if (reduced || !active) {
      setStep(STEPS - 1);
      return;
    }
    setStep(0);
    const id = window.setInterval(() => setStep((s) => (s + 1) % (STEPS + 2)), STEP_MS);
    return () => window.clearInterval(id);
  }, [active, reduced]);

  const on = (k: number) => (step >= k ? "" : undefined);
  const ok = a?.ok && b?.ok;
  const same = ok && a.name === b.name;
  const segs = ok ? a.name.split("/").slice(3) : [];
  const labels = [t.parts.producer, t.parts.tool, t.parts.schema, t.parts.args];

  return (
    <figure className="pr-names" data-step={step}>
      <div className="pr-n-row" data-on={on(0)}>
        <span className="pr-n-label">{t.agentA}</span>
        <code className="pr-n-code">
          {A_PARTS.map(([s, noisy]) => (
            <span
              key={s}
              className={noisy ? "pr-n-noise" : undefined}
              data-hot={noisy && step >= 2 ? "" : undefined}
            >
              {s}
            </span>
          ))}
        </code>
      </div>
      <div className="pr-n-row" data-on={on(1)}>
        <span className="pr-n-label">{t.agentB}</span>
        <code className="pr-n-code">{`{"url":"${B_URL}"}`}</code>
      </div>
      <div className="pr-n-arrow" data-on={on(2)} aria-hidden="true">
        <span>url:sortQuery</span>
      </div>
      <div className="pr-n-row" data-on={on(3)}>
        <span className="pr-n-label">{t.canonical}</span>
        <code className="pr-n-code pr-n-i">{ok ? a.jcs : t.computing}</code>
      </div>
      <div className="pr-n-row" data-on={on(4)}>
        <span className="pr-n-label">{t.digest}</span>
        <code className="pr-n-code pr-n-digest">{ok ? a.argsDigest : t.computing}</code>
      </div>
      <div className="pr-n-row pr-n-name" data-on={on(5)}>
        <span className="pr-n-label">{t.name}</span>
        <code className="pr-n-code">
          <span className="pr-n-fixed">/idem/v1</span>
          {segs.map((s, i) => (
            <span key={labels[i]} className="pr-n-seg" style={{ "--i": i } as CSSProperties} data-k={i}>
              <span className="pr-n-seg-t">/{i >= 2 ? `${s.slice(0, 10)}…` : s}</span>
              <span className="pr-n-seg-l">{labels[i]}</span>
            </span>
          ))}
        </code>
      </div>
      <div className="pr-n-same" data-on={on(6)} data-same={same ? "" : undefined}>
        <svg viewBox="-12 -12 24 24" width="26" height="26" aria-hidden="true">
          <path d="M-5 0.4l3.4 3.4l6.4-6.8" />
        </svg>
        <span>A = B · {t.same}</span>
      </div>
      <figcaption className="pr-cap">{t.computed}</figcaption>
    </figure>
  );
}
