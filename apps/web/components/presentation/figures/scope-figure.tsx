"use client";

import { useRef } from "react";
import {
  backOut,
  fade,
  type Pt,
  put,
  seg,
  travel,
  useFrames,
  wobble,
} from "@/components/landing/figures/motion";
import { Agent, Cross, Packet, parts, Svg } from "@/components/landing/figures/parts";
import { useMessages } from "@/lib/i18n/client";
import { presentation } from "@/lib/i18n/messages/presentation";
import { useSlideActive } from "../deck";

/*
 * The scope in one drawing: read-only remote calls (dashed, the mechanism's reach) contain MCP
 * tool calls (solid, what this work instantiates and measures). An agent asks each tool in turn and
 * gets a Data back. Below, apart, agent-to-agent communication, crossed out: not what IDEM does.
 */

const W = 560;
const H = 384;
const AGENT: Pt = [92, 196];
const INNER_X = [210, 316, 422];
const INNER_Y = 196;
const STEP = 2.2;

export function ScopeFigure() {
  const t = useMessages(presentation).scope.fig;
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
      const period = STEP * INNER_X.length;
      const now = time % period;
      const k = Math.floor(now / STEP);
      const local = now - k * STEP;
      const target: Pt = [INNER_X[k] as number, INNER_Y - 22];
      travel($("q"), [AGENT, target], local, 0.15, 0.8);
      travel($("a"), [target, AGENT], local, 1.1, 0.8);
      INNER_X.forEach((_, i) => {
        const w = i === k ? wobble(local - 0.95) * 0.25 : 0;
        put($(`chip${i}`), INNER_X[i] as number, INNER_Y, 1 + w * 0.5, 0, 1 - w);
      });
      const aw = wobble(local - 1.9) * 0.3 - wobble(local - 0.15) * 0.18;
      put($("agent"), AGENT[0], AGENT[1], 1 + aw * 0.6, 0, 1 - aw);
      // The crossed link between two agents wobbles now and then.
      const xu = (time % 4.4) - 3.4;
      put($("x"), 280, 348, 1 + wobble(xu) * 0.3);
      // The outer items pop in once.
      for (let i = 0; i < 3; i++) {
        const el = $(`o${i}`);
        fade(el, seg(time, 0.2 + i * 0.15, 0.3));
        put(el, 0, 0, 0.6 + 0.4 * backOut(seg(time, 0.2 + i * 0.15, 0.4), 2.2));
      }
    },
    { poster: 1.6, deps: [active] },
  );

  const outerX = [120, 260, 400];
  return (
    <Svg title={t.title} w={W} h={H} svgRef={svg} className="pr-scene">
      <rect x={12} y={14} width={W - 24} height={258} rx={18} className="tbl tbl-dash" />
      <text x={30} y={40} className="lbl lbl-strong">
        {t.outer}
      </text>
      {t.outerItems.map((s, i) => (
        <g key={s} transform={`translate(${outerX[i]} 70)`}>
          <g data-k={`o${i}`}>
            <text textAnchor="middle" y={4} className="lbl tiny">
              {s}
            </text>
          </g>
        </g>
      ))}
      <rect x={44} y={100} width={W - 88} height={150} rx={14} className="tbl pr-inner" />
      <text x={62} y={124} className="lbl lbl-strong lbl-i">
        {t.inner}
      </text>
      <path d={`M${AGENT[0]} ${AGENT[1]}H${(INNER_X[2] as number) - 40}`} className="ln" />
      {t.innerItems.map((s, i) => (
        <g key={s} data-k={`chip${i}`} transform={`translate(${INNER_X[i]} ${INNER_Y})`}>
          <rect x={-44} y={-14} width={88} height={28} rx={6} className="tbl" />
          <text textAnchor="middle" y={4} className="lbl tiny mono lbl-strong">
            {s}
          </text>
        </g>
      ))}
      <Agent k="agent" r={9} />
      <rect x={12} y={290} width={W - 24} height={82} rx={16} className="tbl tbl-dash pr-out" />
      <text x={30} y={316} className="lbl lbl-strong">
        {t.out}
      </text>
      <text x={30} y={336} className="lbl tiny">
        {t.outItems.join(" · ")}
      </text>
      <text x={W - 30} y={316} textAnchor="end" className="lbl tiny">
        {t.outNote}
      </text>
      <path d="M226 348H334" className="ln ln-dash" />
      <g transform="translate(220 348)">
        <Agent r={6} />
      </g>
      <g transform="translate(340 348)">
        <Agent r={6} />
      </g>
      <Cross k="x" s={0.9} />
      <Packet k="q" tone="i" r={5} />
      <Packet k="a" tone="d" r={5} />
    </Svg>
  );
}
