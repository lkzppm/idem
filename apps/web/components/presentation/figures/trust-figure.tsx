"use client";

import { useRef } from "react";
import {
  backIn,
  backOut,
  fade,
  flag,
  type Pt,
  put,
  seg,
  travel,
  useFrames,
  wobble,
} from "@/components/landing/figures/motion";
import {
  Agent,
  Check,
  Core,
  Cross,
  Packet,
  Producer,
  parts,
  Seal,
  Svg,
} from "@/components/landing/figures/parts";
import { useMessages } from "@/lib/i18n/client";
import { presentation } from "@/lib/i18n/messages/presentation";
import { useSlideActive } from "../deck";

/*
 * Verification end to end (spec 01 §5, [P-5.5]): the producer seals a Data, which crosses a cache
 * the consumer does not trust. First round: intact, the consumer's check passes. Second round: the
 * cache alters it (an ink blot), the check fails with BAD_SIGNATURE, no content reaches the agent,
 * and the consumer retries as a plain call straight to the producer. On a loop.
 */

const W = 600;
const H = 230;
const PROD: Pt = [70, 130];
const CACHE: Pt = [300, 130];
const CONS: Pt = [530, 130];
const ARC: Pt[] = [CONS, [470, 46], [130, 46], PROD];
const PERIOD = 12.4;

/** A Data packet with an ink blot on it: what the cache changed. Same parts as `Packet`. */
function Blotted({ k, r = 5.4 }: { k: string; r?: number }) {
  return (
    <g data-k={k} className="pk pk-d" opacity={0} visibility="hidden">
      <circle cx={-r * 3.1} cy={0} r={r * 0.34} className="pk-puff" />
      <circle cx={-r * 2.1} cy={0} r={r * 0.5} className="pk-puff" />
      <g>
        <rect x={-r * 1.25} y={-r} width={r * 2.5} height={r * 2} rx={r} className="pk-body" />
      </g>
      <circle cx={r * 0.2} cy={-r * 0.1} r={r * 0.55} className="pr-blot" />
    </g>
  );
}

export function TrustFigure() {
  const t = useMessages(presentation).trust;
  const active = useSlideActive();
  const svg = useRef<SVGSVGElement>(null);
  const lookup = useRef<{ root: Element | null; get: (k: string) => Element | null }>({
    root: null,
    get: () => null,
  });

  useFrames(
    svg,
    (time) => {
      const root = svg.current;
      if (!root) return;
      if (lookup.current.root !== root) lookup.current = { root, get: parts(root) };
      const $ = lookup.current.get;
      const now = time % PERIOD;

      // Round 1: intact. Round 2: altered at the cache, then a plain call.
      travel($("d1a"), [PROD, CACHE], now, 0.7, 1.1);
      travel($("d1b"), [CACHE, CONS], now, 2.05, 1.1);
      travel($("d2a"), [PROD, CACHE], now, 5.6, 1.1);
      travel($("d2b"), [CACHE, CONS], now, 6.95, 1.1);
      travel($("o1"), ARC, now, 8.7, 1.5);
      travel($("o2"), [...ARC].reverse(), now, 10.6, 1.5);

      // The seal, stamped on each Data as it leaves the producer.
      for (const [k, at] of [
        ["s1", 0.25],
        ["s2", 5.15],
      ] as const) {
        const u = now - at;
        const el = $(k);
        if (u < 0 || u > 0.75) fade(el, 0);
        else {
          fade(el, 1 - seg(u, 0.5, 0.25));
          put(el, PROD[0] + 22, PROD[1] - 24, backOut(seg(u, 0, 0.3), 2.6));
        }
      }
      // Nodes squash as packets land on them.
      put($("prod"), PROD[0], PROD[1], 1 + wobble(now - 10.2) * 0.15, 0, 1 - wobble(now - 10.2) * 0.25);
      const cw = wobble(now - 1.8) * 0.2 + wobble(now - 6.7) * 0.32;
      put($("cache"), CACHE[0], CACHE[1], 1 + cw * 0.6, 0, 1 - cw);
      const splat = seg(now, 6.7, 0.6);
      fade($("splat"), splat > 0 && splat < 1 ? 1 - splat : 0);
      put($("splat"), CACHE[0], CACHE[1], 0.8 + 1.2 * backOut(splat, 1.2));

      const cons = $("cons");
      flag(cons, "is-wait", (now > 0.6 && now < 3.15) || (now > 5.5 && now < 12.1));
      flag(cons, "is-done", (now >= 3.15 && now < 4.9) || now >= 12.1);
      const aw = wobble(now - 3.15) * 0.3 + wobble(now - 8.05) * 0.3 + wobble(now - 12.1) * 0.3;
      put(cons, CONS[0], CONS[1], 1 + aw * 0.6, 0, 1 - aw);

      // Verdicts at the consumer.
      const ok = $("ok");
      const okU = now - 3.15;
      if (okU < 0 || okU > 1.8) fade(ok, 0);
      else {
        fade(ok, 1 - seg(okU, 1.5, 0.3));
        put(ok, CONS[0], CONS[1] - 30, backOut(seg(okU, 0, 0.35)) * (1 - backIn(seg(okU, 1.5, 0.3)) * 0.6));
      }
      fade($("ok-l"), okU >= 0 && okU < 1.8 ? 1 - seg(okU, 1.5, 0.3) : 0);
      const bad = $("bad");
      const bU = now - 8.05;
      if (bU < 0 || bU > 2.4) fade(bad, 0);
      else {
        fade(bad, 1 - seg(bU, 2.1, 0.3));
        put(bad, CONS[0], CONS[1] - 30, backOut(seg(bU, 0, 0.35)) * (1 - backIn(seg(bU, 2.1, 0.3)) * 0.6));
      }
      fade($("bad-l"), bU >= 0 && bU < 2.4 ? 1 - seg(bU, 2.1, 0.3) : 0);
      fade($("plain-l"), now > 8.6 && now < 12.2 ? Math.min(seg(now, 8.6, 0.3), 1 - seg(now, 11.9, 0.3)) : 0);
      fade($("arc"), now > 8.5 && now < 12.3 ? Math.min(seg(now, 8.5, 0.3), 1 - seg(now, 12.0, 0.3)) : 0);
    },
    { poster: 8.6, deps: [active] },
  );

  return (
    <Svg title={t.figTitle} w={W} h={H} svgRef={svg} className="pr-scene">
      <path d={`M${PROD[0]} ${PROD[1]}H${CONS[0]}`} className="ln" />
      <path
        data-k="arc"
        d={`M${CONS[0]} ${CONS[1]}L470 46H130L${PROD[0]} ${PROD[1]}`}
        className="ln ln-dash ln-i"
        opacity={0}
      />
      <text data-k="plain-l" x={300} y={36} textAnchor="middle" className="lbl tiny lbl-i" opacity={0}>
        {t.plain}
      </text>
      <circle data-k="splat" r={18} className="burst pr-burst-fg" opacity={0} />
      <g data-k="prod" transform={`translate(${PROD[0]} ${PROD[1]})`}>
        <Producer h={17} />
      </g>
      <g data-k="cache" transform={`translate(${CACHE[0]} ${CACHE[1]})`}>
        <Core r={15} />
      </g>
      <Agent k="cons" r={10} />
      <text x={PROD[0]} y={PROD[1] + 42} textAnchor="middle" className="lbl">
        {t.producer}
      </text>
      <text x={CACHE[0]} y={CACHE[1] + 42} textAnchor="middle" className="lbl">
        {t.cache}
      </text>
      <text x={CONS[0]} y={CONS[1] + 42} textAnchor="middle" className="lbl">
        {t.consumer}
      </text>
      <text
        data-k="ok-l"
        x={CONS[0]}
        y={CONS[1] + 62}
        textAnchor="middle"
        className="lbl tiny lbl-d"
        opacity={0}
      >
        {t.ok}
      </text>
      <text
        data-k="bad-l"
        x={CONS[0]}
        y={CONS[1] + 62}
        textAnchor="middle"
        className="lbl tiny mono lbl-strong"
        opacity={0}
      >
        {t.bad}
      </text>
      <Seal k="s1" r={9} />
      <Seal k="s2" r={9} />
      <Check k="ok" s={1.15} />
      <Cross k="bad" s={1.15} />
      <Packet k="d1a" tone="d" r={5.4} />
      <Packet k="d1b" tone="d" r={5.4} />
      <Packet k="d2a" tone="d" r={5.4} />
      <Blotted k="d2b" />
      <Packet k="o1" tone="o" r={5.4} />
      <Packet k="o2" tone="o" r={5.4} />
    </Svg>
  );
}
