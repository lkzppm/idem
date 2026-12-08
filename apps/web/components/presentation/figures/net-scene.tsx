"use client";

import { useEffect, useRef, useState } from "react";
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
  Forwarder,
  Packet,
  Producer,
  parts,
  Seal,
  Svg,
} from "@/components/landing/figures/parts";
import { useMessages } from "@/lib/i18n/client";
import { presentation } from "@/lib/i18n/messages/presentation";
import { nameFetchPage } from "@/lib/idem-demo";
import { useSlideActive } from "../deck";

/*
 * The deck's network scene, a fixed choreography on a loop (no visitor input): four agents ask the
 * same read-only call. `plain`: every call goes to the MCP server, which runs the tool each time
 * (a mark per run). `idem`: the edge keeps one PIT entry for the three that ask together, forwards
 * one Interest, verifies and stores the signed Data, fans it out, and serves the late fourth ask
 * from its CS. Timings are the drawing's pace, not measurements; the drawing shows no number.
 */

export type SceneMode = "plain" | "idem";

const W = 600;
const H = 340;
const AGENTS: Pt[] = [70, 135, 205, 270].map((y) => [80, y] as Pt);
const EDGE: Pt = [318, 170];
const PROD: Pt = [528, 170];
const PIT = { x: 258, y: 62, w: 120, h: 30 };
const CS = { x: 258, y: 248, w: 120, h: 30 };
const LETTERS = ["A", "B", "C", "D"];

interface Hop {
  tone: "i" | "d" | "o";
  pts: Pt[];
  t0: number;
  dur: number;
}
interface Script {
  period: number;
  hops: Hop[];
  /** When each agent asks and when its answer lands. */
  asks: number[];
  lands: number[];
  /** Runs of the tool at the producer. */
  runs: number[];
  /** IDEM only: faces added to the PIT entry, its life, the verify tick, the CS window, the hit. */
  faces: { i: number; at: number }[];
  pit: [number, number];
  verify: number;
  cs: [number, number];
  hit: number;
  sign: number;
}

const via = (a: Pt, b: Pt): Pt[] => [a, b];

function script(mode: SceneMode): Script {
  if (mode === "plain") {
    const asks = [0.3, 0.55, 0.8, 5.0];
    const hops: Hop[] = [];
    const runs: number[] = [];
    const lands: number[] = [];
    asks.forEach((t0, i) => {
      const a = AGENTS[i] as Pt;
      const up = 1.5;
      hops.push({ tone: "o", pts: via(a, PROD), t0, dur: up });
      runs.push(t0 + up);
      hops.push({ tone: "o", pts: via(PROD, a), t0: t0 + up + 0.5, dur: up });
      lands.push(t0 + 2 * up + 0.5);
    });
    return {
      period: 10,
      hops,
      asks,
      lands,
      runs,
      faces: [],
      pit: [-9, -9],
      verify: -9,
      cs: [-9, -9],
      hit: -9,
      sign: -9,
    };
  }
  const asks = [0.3, 0.55, 0.8, 5.4];
  const near = 0.8;
  const far = 1.0;
  const hops: Hop[] = asks.map((t0, i) => ({
    tone: "i" as const,
    pts: via(AGENTS[i] as Pt, EDGE),
    t0,
    dur: near,
  }));
  const arrive = asks.map((t0) => t0 + near);
  hops.push({ tone: "i", pts: via(EDGE, PROD), t0: (arrive[0] as number) + 0.1, dur: far });
  const run = (arrive[0] as number) + 0.1 + far;
  const sign = run + 0.55;
  hops.push({ tone: "d", pts: via(PROD, EDGE), t0: sign + 0.15, dur: far });
  const back = sign + 0.15 + far;
  const lands: number[] = [];
  for (let i = 0; i < 3; i++) {
    hops.push({ tone: "d", pts: via(EDGE, AGENTS[i] as Pt), t0: back + 0.3, dur: near });
    lands.push(back + 0.3 + near);
  }
  const hit = arrive[3] as number;
  hops.push({ tone: "d", pts: via(EDGE, AGENTS[3] as Pt), t0: hit + 0.15, dur: near });
  lands.push(hit + 0.15 + near);
  return {
    period: 9.6,
    hops,
    asks,
    lands,
    runs: [run],
    faces: [0, 1, 2].map((i) => ({ i, at: arrive[i] as number })),
    pit: [arrive[0] as number, back + 0.3],
    verify: back,
    cs: [back + 0.1, 8.6],
    hit,
    sign,
  };
}

/** The plain-MCP or the IDEM scene, looping while its slide is on screen. */
export function NetScene({ mode, className = "" }: { mode: SceneMode; className?: string }) {
  const t = useMessages(presentation).scene;
  const active = useSlideActive();
  const svg = useRef<SVGSVGElement>(null);
  const s = useRef(script(mode));
  const [tail, setTail] = useState("…");
  const lookup = useRef<{ root: Element | null; get: (k: string) => Element | null }>({
    root: null,
    get: () => null,
  });
  const idem = mode === "idem";

  useEffect(() => {
    s.current = script(mode);
  }, [mode]);
  useEffect(() => {
    if (!idem) return;
    let stale = false;
    void nameFetchPage({ url: "https://corpus.idem.dev/doc/3" }).then((n) => {
      if (!stale && n.ok) setTail(`/idem/v1/…/${n.argsDigest.slice(0, 5)}`);
    });
    return () => {
      stale = true;
    };
  }, [idem]);

  useFrames(
    svg,
    (time) => {
      const root = svg.current;
      if (!root) return;
      if (lookup.current.root !== root) lookup.current = { root, get: parts(root) };
      const $ = lookup.current.get;
      const sc = s.current;
      const now = time % sc.period;
      const end = sc.period - 0.7;
      const out = seg(now, end, 0.5);

      // Packets, one element per hop.
      sc.hops.forEach((h, k) => travel($(`h${k}`), h.pts, now, h.t0, h.dur));

      // Agents: blue while waiting, yellow when answered; a squash as they ask and as they land.
      sc.asks.forEach((at, i) => {
        const el = $(`a${i}`);
        const land = sc.lands[i] ?? 99;
        flag(el, "is-wait", now >= at && now < land);
        flag(el, "is-done", now >= land && now < end);
        const w = wobble(now - land) * 0.34 - wobble(now - at) * 0.2;
        const p = AGENTS[i] as Pt;
        put(el, p[0], p[1], 1 + w * 0.6, 0, 1 - w);
      });

      // Producer: a wobble per request, a shiver while the tool runs, one mark per run.
      let pw = 0;
      sc.runs.forEach((at, i) => {
        pw += wobble(now - at) * 0.22;
        if (now - at >= 0 && now - at < 0.5) pw += Math.sin((now - at) * 32) * 0.05;
        const m = $(`m${i}`);
        const x = PROD[0] - ((sc.runs.length - 1) * 13) / 2 + i * 13;
        if (now < at) fade(m, 0);
        else {
          fade(m, 1 - out);
          put(m, x, PROD[1] + 44, (0.2 + 0.8 * backOut(seg(now, at, 0.4), 2.4)) * (1 - backIn(out) * 0.8));
        }
      });
      put($("prod"), PROD[0], PROD[1], 1 + pw * 0.6, 0, 1 - pw);

      if (!idem) return;
      // The producer stamps its seal on the answer before it leaves.
      const su = now - sc.sign;
      const seal = $("seal");
      if (su < 0 || su > 0.9) fade(seal, 0);
      else {
        fade(seal, 1 - seg(su, 0.6, 0.3));
        put(seal, PROD[0] + 20, PROD[1] - 22, backOut(seg(su, 0, 0.3), 2.6));
      }
      // Edge: blue while its PIT entry waits, yellow-tinted while the CS holds the Data.
      const edge = $("edge");
      const pitOn = now >= sc.pit[0] && now < sc.pit[1];
      const csOn = now >= sc.cs[0] && now < sc.cs[1];
      flag(edge, "is-pit", pitOn);
      flag(edge, "is-cs", csOn && !pitOn);
      let ew = 0;
      for (const at of [...sc.faces.map((f) => f.at), sc.verify, sc.hit]) ew += wobble(now - at) * 0.22;
      put(edge, EDGE[0], EDGE[1], 1 + ew * 0.7, 0, 1 - ew);
      // The PIT entry and a dot per waiting face.
      fade($("pit-entry"), pitOn ? 1 : 0);
      sc.faces.forEach((f, i) => {
        const d = $(`f${i}`);
        if (!pitOn || now < f.at) fade(d, 0);
        else {
          fade(d, 1);
          put(d, PIT.x + 78 + i * 13, PIT.y + PIT.h / 2, 0.2 + 0.8 * backOut(seg(now, f.at, 0.4), 2.6));
        }
      });
      // A ring where an Interest joins the entry, and where the CS answers.
      for (const [k, at] of [
        ["r1", sc.faces[1]?.at ?? -9],
        ["r2", sc.faces[2]?.at ?? -9],
        ["r3", sc.hit],
      ] as const) {
        const u = seg(now, at, 0.6);
        const ring = $(k);
        if (u <= 0 || u >= 1) fade(ring, 0);
        else {
          fade(ring, 1 - u);
          put(ring, EDGE[0], EDGE[1], 0.8 + 1.1 * backOut(u, 1.2));
        }
      }
      // The verify tick.
      const vu = now - sc.verify;
      const tick = $("tick");
      if (vu < 0 || vu > 1.4) fade(tick, 0);
      else {
        fade(tick, 1 - seg(vu, 1.1, 0.3));
        put(tick, EDGE[0] + 20, EDGE[1] - 20, backOut(seg(vu, 0, 0.35)));
      }
      // The stored Data drops into the CS and drains as it ages.
      const card = $("cs-card");
      if (!csOn) fade(card, 0);
      else {
        const age = now - sc.cs[0];
        const inP = seg(age, 0, 0.45);
        const outP = seg(now, sc.cs[1] - 0.35, 0.35);
        fade(card, 1 - outP);
        put(card, CS.x + 44, CS.y + CS.h / 2 - (1 - backOut(inP)) * 14, 1 - backIn(outP) * 0.5);
        put($("cs-bar"), 0, 0, Math.max(0.001, 1 - age / (sc.cs[1] - sc.cs[0])), 0, 1);
      }
    },
    { poster: mode === "idem" ? 4.9 : 4.6, deps: [mode, active] },
  );

  return (
    <Svg
      title={idem ? t.idemTitle : t.plainTitle}
      w={W}
      h={H}
      svgRef={svg}
      className={`pr-scene ${className}`}
    >
      {/* Links */}
      {AGENTS.map((a, i) => (
        <path
          key={LETTERS[i]}
          d={idem ? `M${a[0]} ${a[1]}L${EDGE[0]} ${EDGE[1]}` : `M${a[0]} ${a[1]}L${PROD[0]} ${PROD[1]}`}
          className="ln"
        />
      ))}
      {idem && <path d={`M${EDGE[0]} ${EDGE[1]}L${PROD[0]} ${PROD[1]}`} className="ln" />}
      {idem && (
        <g>
          <path
            d={`M${EDGE[0]} ${PIT.y + PIT.h}V${EDGE[1] - 18}M${EDGE[0]} ${CS.y}V${EDGE[1] + 18}`}
            className="ln ln-dash"
          />
          <rect x={PIT.x} y={PIT.y} width={PIT.w} height={PIT.h} rx={6} className="tbl" />
          <text x={PIT.x + 8} y={PIT.y - 7} className="lbl tiny lbl-strong">
            PIT
          </text>
          <g data-k="pit-entry" opacity={0}>
            <text x={PIT.x + 8} y={PIT.y + 19} className="lbl mono tiny">
              {tail.length > 14 ? `…${tail.slice(-6)}` : tail}
            </text>
          </g>
          {[0, 1, 2].map((i) => (
            <g key={i} data-k={`f${i}`} opacity={0}>
              <circle r={5.5} className="face" />
              <text y={2.8} textAnchor="middle" className="face-l">
                {LETTERS[i]}
              </text>
            </g>
          ))}
          <rect x={CS.x} y={CS.y} width={CS.w} height={CS.h} rx={6} className="tbl" />
          <text x={CS.x + 8} y={CS.y + CS.h + 15} className="lbl tiny lbl-strong">
            CS
          </text>
          <g data-k="cs-card" opacity={0}>
            <rect x={-34} y={-9} width={68} height={18} rx={4} className="card-d" />
            <g data-k="cs-bar">
              <rect x={-30} y={4} width={60} height={2.5} rx={1} className="card-d-t" opacity={0.5} />
            </g>
            <text x={-28} y={1.5} className="lbl mono tiny card-d-t" style={{ fontSize: 8.5 }}>
              Data ✓
            </text>
          </g>
          {(["r1", "r2"] as const).map((k) => (
            <circle key={k} data-k={k} r={16} className="burst burst-i" opacity={0} />
          ))}
          <circle data-k="r3" r={16} className="burst burst-d" opacity={0} />
          <g data-k="edge" transform={`translate(${EDGE[0]} ${EDGE[1]})`}>
            <Forwarder />
          </g>
          <text x={EDGE[0]} y={EDGE[1] + 34} textAnchor="middle" className="lbl tiny">
            {t.edge}
          </text>
          <Check k="tick" />
        </g>
      )}
      {/* Agents */}
      {AGENTS.map((a, i) => (
        <g key={LETTERS[i]}>
          <text x={a[0] - 26} y={a[1] + 4.5} textAnchor="middle" className="lbl lbl-strong">
            {LETTERS[i]}
          </text>
          <Agent k={`a${i}`} r={9} />
        </g>
      ))}
      {/* Producer */}
      <g data-k="prod" transform={`translate(${PROD[0]} ${PROD[1]})`}>
        <Producer h={18} />
      </g>
      <text x={PROD[0]} y={PROD[1] - 32} textAnchor="middle" className="lbl tiny">
        {idem ? t.producer : t.server}
      </text>
      {s.current.runs.map((_, i) => (
        <rect
          key={i}
          data-k={`m${i}`}
          x={-4}
          y={-4}
          width={8}
          height={8}
          rx={2}
          className="run-mark"
          opacity={0}
        />
      ))}
      {idem && <Seal k="seal" r={9} />}
      {/* Packets */}
      {s.current.hops.map((h, k) => (
        <Packet key={k} k={`h${k}`} tone={h.tone} r={5.4} />
      ))}
    </Svg>
  );
}
