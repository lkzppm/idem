"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { useMessages } from "@/lib/i18n/client";
import { presentation } from "@/lib/i18n/messages/presentation";
import { clampSlide, type DeckAction, hashFor, keyAction, slideFromHash } from "@/lib/presentation/deck";

/** The design size of a slide: every slide is laid out at 1280 × 720 and scaled to fit. */
export const SLIDE_W = 1280;
export const SLIDE_H = 720;

/** One slide: its title (for the counter and the progress dots) and what it shows. */
export interface DeckSlide {
  id: string;
  title: string;
  node: ReactNode;
}

const SlideActive = createContext(false);

/**
 * True while the slide this is rendered in is the one on screen. Figures restart their loop when
 * it turns true, so every visit to a slide plays it from the start.
 */
export function useSlideActive(): boolean {
  return useContext(SlideActive);
}

type State = "active" | "leave" | "idle";

/**
 * The presentation deck (spec 04 §1.2, ADR-039). Slides are laid out at 1280 × 720 and scaled to
 * the space under the header, or to the whole screen in full screen. Arrows, Space, Page Up/Down,
 * Home/End and a swipe move between them; F toggles full screen; the hash names the slide (`#4`).
 *
 * A change of slide: the old one slides out the way the deck moves, a band of halftone sweeps
 * across, and the new one rises in with its parts staggered (`data-in`, `--i`). In the player bar a
 * blue Interest runs from the old dot to the new one, and the dot lights yellow when it lands.
 * Reduced motion cross-fades and shows every figure's still frame.
 */
export function Deck({ slides }: { slides: DeckSlide[] }) {
  const t = useMessages(presentation).deck;
  const reduced = useReducedMotion();
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [turn, setTurn] = useState(0);
  const [full, setFull] = useState(false);
  const [idle, setIdle] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLOListElement>(null);
  const runner = useRef<HTMLSpanElement>(null);
  const indexRef = useRef(index);
  indexRef.current = index;

  const go = useCallback(
    (to: number) => {
      const next = clampSlide(to, count);
      const from = indexRef.current;
      if (next === from) return;
      setDir(next > from ? 1 : -1);
      setLeaving(from);
      setIndex(next);
      setTurn((n) => n + 1);
      if (window.location.hash !== hashFor(next)) history.replaceState(null, "", hashFor(next));
    },
    [count],
  );

  const toggleFull = useCallback(() => {
    const el = root.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => void;
    };
    if (!el) return;
    if (document.fullscreenElement ?? doc.webkitFullscreenElement) {
      if (document.exitFullscreen) void document.exitFullscreen();
      else doc.webkitExitFullscreen?.();
    } else if (el.requestFullscreen) void el.requestFullscreen();
    else el.webkitRequestFullscreen?.();
  }, []);

  // The slide in the hash on arrival, and when the hash changes (a link, back and forward).
  useEffect(() => {
    const read = () => {
      const i = slideFromHash(window.location.hash, count);
      if (i !== undefined) go(i);
    };
    const first = slideFromHash(window.location.hash, count);
    if (first !== undefined) {
      setIndex(first);
      indexRef.current = first;
    }
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [count, go]);

  // Keys, anywhere on the page, except while typing or inside a control that uses the arrows.
  useEffect(() => {
    const act = (a: DeckAction) => {
      if (a === "next") go(indexRef.current + 1);
      else if (a === "prev") go(indexRef.current - 1);
      else if (a === "first") go(0);
      else if (a === "last") go(count - 1);
      else toggleFull();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      const a = keyAction(e.key, e.shiftKey);
      if (!a) return;
      const control = target?.closest("button, a, [role='radiogroup'], [role='tablist'], [role='slider']");
      // Space and Enter belong to a focused button or link; arrows to a radio group or tab list.
      if (control && (e.key === " " || e.key === "Enter")) return;
      if (
        control?.matches("[role='radiogroup'], [role='tablist'], [role='slider']") &&
        e.key.startsWith("Arrow")
      )
        return;
      e.preventDefault();
      act(a);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, go, toggleFull]);

  // Scale the 1280 × 720 frame to the space it has.
  useLayoutEffect(() => {
    const v = viewport.current;
    if (!v) return;
    const fit = () => {
      const s = Math.min(v.clientWidth / SLIDE_W, v.clientHeight / SLIDE_H);
      v.style.setProperty("--deck-scale", String(Math.max(0.1, s)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(v);
    return () => ro.disconnect();
  }, []);

  // Full screen state, and the bar hiding itself while the pointer rests in full screen.
  useEffect(() => {
    const doc = document as Document & { webkitFullscreenElement?: Element };
    const on = () => setFull(Boolean(document.fullscreenElement ?? doc.webkitFullscreenElement));
    document.addEventListener("fullscreenchange", on);
    document.addEventListener("webkitfullscreenchange", on);
    return () => {
      document.removeEventListener("fullscreenchange", on);
      document.removeEventListener("webkitfullscreenchange", on);
    };
  }, []);
  useEffect(() => {
    if (!full) {
      setIdle(false);
      return;
    }
    let timer = window.setTimeout(() => setIdle(true), 2400);
    const wake = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), 2400);
    };
    window.addEventListener("pointermove", wake);
    window.addEventListener("keydown", wake);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("keydown", wake);
    };
  }, [full]);

  // The leaving slide is dropped once its exit has played.
  useEffect(() => {
    if (leaving === null) return;
    const id = window.setTimeout(() => setLeaving(null), reduced ? 260 : 560);
    return () => window.clearTimeout(id);
  }, [leaving, reduced, turn]);

  // The Interest in the player bar: from the old dot to the new one.
  useLayoutEffect(() => {
    const list = dots.current;
    const r = runner.current;
    if (!list || !r) return;
    const dot = list.children[index] as HTMLElement | undefined;
    if (!dot) return;
    const x = dot.offsetLeft + dot.offsetWidth / 2;
    r.style.setProperty("--x", `${x}px`);
    if (turn > 0 && !reduced) {
      r.classList.remove("is-run");
      void r.offsetWidth;
      r.classList.add("is-run");
    }
  }, [index, turn, reduced]);

  // A swipe on a touch screen.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) go(indexRef.current + (dx < 0 ? 1 : -1));
  };

  const stateOf = (i: number): State => (i === index ? "active" : i === leaving ? "leave" : "idle");
  const current = slides[index];

  return (
    <div
      ref={root}
      className="pr-deck"
      data-dir={dir > 0 ? "next" : "prev"}
      data-full={full ? "" : undefined}
      data-idle={idle ? "" : undefined}
      aria-roledescription="carousel"
      aria-label={t.label}
    >
      <div ref={viewport} className="pr-viewport" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <div className="pr-frame" style={{ width: SLIDE_W, height: SLIDE_H } as CSSProperties}>
          {slides.map((s, i) => {
            const state = stateOf(i);
            return (
              <section
                key={s.id}
                className="pr-slide"
                data-slide={s.id}
                data-state={state}
                aria-roledescription="slide"
                aria-label={t.goTo(i + 1, s.title)}
                aria-hidden={state !== "active"}
                inert={state !== "active"}
              >
                <SlideActive.Provider value={state === "active"}>
                  {state === "idle" ? null : s.node}
                </SlideActive.Provider>
              </section>
            );
          })}
          {!reduced && <Wipe key={turn} on={turn > 0} />}
        </div>
      </div>

      <div className="pr-bar material" role="group" aria-label={t.progress}>
        <button
          type="button"
          className="btn btn-icon"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label={t.prev}
        >
          <Chevron dir="l" />
        </button>
        <div className="pr-track">
          <ol ref={dots} className="pr-dots">
            {slides.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  className="pr-dot"
                  data-on={i === index ? "" : undefined}
                  data-seen={i < index ? "" : undefined}
                  aria-label={t.goTo(i + 1, s.title)}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => go(i)}
                />
              </li>
            ))}
          </ol>
          <span ref={runner} aria-hidden="true" className="pr-runner" data-dir={dir > 0 ? "next" : "prev"} />
        </div>
        <span className="pr-count t-mono" aria-live="polite">
          {t.counter(index + 1, count)}
          <span className="pr-count-title">{current?.title}</span>
        </span>
        <button
          type="button"
          className="btn btn-icon"
          onClick={() => go(index + 1)}
          disabled={index === count - 1}
          aria-label={t.next}
        >
          <Chevron dir="r" />
        </button>
        <button
          type="button"
          className="btn btn-icon"
          onClick={toggleFull}
          aria-label={full ? t.exitFull : t.enterFull}
          title={full ? t.exitFull : t.enterFull}
        >
          <FullIcon out={full} />
        </button>
      </div>
      <p className="pr-hint">{t.hint}</p>
    </div>
  );
}

/** Three bands of halftone, the dots shrinking toward the trailing edge, swept across the frame. */
function Wipe({ on }: { on: boolean }) {
  if (!on) return null;
  const rows = [2.6, 1.8, 1];
  return (
    <svg aria-hidden="true" className="pr-wipe" width="420" height={SLIDE_H} viewBox={`0 0 420 ${SLIDE_H}`}>
      <defs>
        {rows.map((r, i) => (
          <pattern key={r} id={`pr-wipe-${i}`} width="12" height="12" patternUnits="userSpaceOnUse" x={i * 6}>
            <circle cx="6" cy="6" r={r} />
          </pattern>
        ))}
      </defs>
      {rows.map((_, i) => (
        <rect key={i} x={i * 140} y="0" width="140" height={SLIDE_H} fill={`url(#pr-wipe-${i})`} />
      ))}
    </svg>
  );
}

function Chevron({ dir }: { dir: "l" | "r" }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none">
      <path
        d={dir === "l" ? "M10 3.5 5.5 8l4.5 4.5" : "M6 3.5 10.5 8 6 12.5"}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FullIcon({ out }: { out: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none">
      <path
        d={
          out
            ? "M6 2.5V6H2.5M10 2.5V6h3.5M6 13.5V10H2.5M10 13.5V10h3.5"
            : "M2.5 6V2.5H6M13.5 6V2.5H10M2.5 10v3.5H6M13.5 10v3.5H10"
        }
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
