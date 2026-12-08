"use client";

import { useEffect, useState } from "react";
import { Seal } from "@/components/landing/figures/parts";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { useLocale } from "@/lib/i18n/client";
import { useSlideActive } from "../deck";

/**
 * A number that counts up from zero when its slide arrives, in the visitor's number format. Used
 * only for figures quoted from the literature, with their source beside them.
 */
export function CountUp({
  value,
  digits = 1,
  suffix = "%",
  ms = 1100,
}: {
  value: number;
  digits?: number;
  suffix?: string;
  ms?: number;
}) {
  const locale = useLocale();
  const active = useSlideActive();
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);
  const fmt = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  useEffect(() => {
    if (reduced || !active) {
      setShown(value);
      return;
    }
    let raf = 0;
    const start = performance.now() + 250;
    const tick = (now: number) => {
      const u = Math.min(1, Math.max(0, (now - start) / ms));
      setShown(value * (1 - (1 - u) ** 3));
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    setShown(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, reduced, value, ms]);
  return (
    <span className="pr-num">
      {fmt.format(shown)}
      {suffix}
    </span>
  );
}

/** The producer's seal as a stamp beside a row: lands with a squash, then wobbles now and then. */
export function Stamp({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="-14 -14 28 28" width={size} height={size} aria-hidden="true" className="mfig pr-stamp">
      <Seal r={12} />
    </svg>
  );
}

/**
 * The three small loops on the gaps slide: a call that passes straight through a cache, an
 * answer that arrives with nothing to check it by, and the same call sent again and again.
 */
export function GapIcon({ which }: { which: 0 | 1 | 2 }) {
  return (
    <svg viewBox="0 0 200 70" className="fig mfig pr-gap-icon" data-which={which} aria-hidden="true">
      <path d="M22 35H178" className="ln" />
      <circle cx={22} cy={35} r={8} className="nd-agent-dot" />
      <rect x={164} y={21} width={28} height={28} rx={6} className="f-fg pr-gi-prod" />
      <rect x={173} y={30} width={10} height={10} rx={2} className="f-db" />
      {which === 0 && (
        <>
          <rect x={84} y={17} width={36} height={36} rx={7} className="tbl tbl-dash" />
          <path d="M96 29l12 12M108 29l-12 12" className="mk mk-fg" strokeWidth={2.2} />
          <g className="pr-gi-run">
            <rect x={-7} y={-5} width={14} height={10} rx={5} className="pr-gi-i" />
          </g>
        </>
      )}
      {which === 1 && (
        <>
          <circle cx={102} cy={35} r={14} className="nd-core-ring" />
          <g className="pr-gi-back">
            <rect x={-7} y={-5} width={14} height={10} rx={5} className="pr-gi-d" />
            <text x={0} y={-12} textAnchor="middle" className="lbl lbl-strong pr-gi-q">
              ?
            </text>
          </g>
        </>
      )}
      {which === 2 && (
        <>
          {[0, 1, 2].map((k) => (
            <g key={k} className="pr-gi-run pr-gi-rep" style={{ animationDelay: `${k * 0.42}s` }}>
              <rect x={-7} y={-5} width={14} height={10} rx={5} className="pr-gi-i" />
            </g>
          ))}
          {[0, 1, 2].map((k) => (
            <rect
              key={k}
              x={164 + k * 10}
              y={56}
              width={7}
              height={7}
              rx={1.5}
              className="run-mark pr-gi-mark"
              style={{ animationDelay: `${k * 0.42}s` }}
            />
          ))}
        </>
      )}
    </svg>
  );
}
