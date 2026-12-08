import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { IdemMark } from "@/components/brand/mark";
import { Sorter } from "@/components/landing/figures/sorter";
import { StackFigure } from "@/components/landing/figures/stack";
import type { Locale } from "@/lib/i18n/locale";
import type { PresentationMessages } from "@/lib/i18n/messages/presentation";
import { results } from "@/lib/i18n/messages/results";
import { citedKeys, type Reference, refHref } from "@/lib/presentation/cite";
import { RESULTS } from "@/lib/results/data";
import { makeFormat } from "@/lib/results/format";
import { e4Reading, nfdReading } from "@/lib/results/native";
import { computeVerdicts, type VerdictStatus } from "@/lib/results/verdicts";
import type { DeckSlide } from "./deck";
import { CountUp, GapIcon, Stamp } from "./figures/bits";
import { NameFigure } from "./figures/name-figure";
import { NetScene } from "./figures/net-scene";
import { ScopeFigure } from "./figures/scope-figure";
import { TrustFigure } from "./figures/trust-figure";

/*
 * The slides, built on the server from the dictionary (`lib/i18n/messages/presentation.ts`), the
 * bibliography and the committed results. Figures from the literature are the ones spec 00 §1
 * quotes, with the same sources; this project's own numbers come only from `lib/results/data.json`.
 */

/** Figures quoted from the literature (spec 00 §1): ArcticSwarm v1 Table 21, AgentSysBench. */
const SWARM = [
  { tool: "fetch", repeated: 32.6, cross: 30.7 },
  { tool: "pdf", repeated: 43.1, cross: 27.6 },
  { tool: "search", repeated: 0.4, cross: undefined },
] as const;
const TRACES = { distinct: 27, calls: 67.3, ttl: 35.2 } as const;

/** `code`, **bold**, [KEY] citations (links to the references) and [P-x.y] protocol rules. */
export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([A-Z][A-Z0-9-]*)\]|\[(P-[0-9.]+(?:, P-[0-9.]+)*)\]/g;
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    if (m[1] !== undefined) out.push(<code key={k++}>{m[1]}</code>);
    else if (m[2] !== undefined) out.push(<strong key={k++}>{m[2]}</strong>);
    else if (m[3] !== undefined)
      out.push(
        <a key={k++} href={refHref(m[3])} className="pr-cite t-mono" target="_blank" rel="noopener">
          {m[3]}
        </a>,
      );
    else
      out.push(
        <span key={k++} className="pr-rule t-mono">
          [{m[4]}]
        </span>,
      );
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

const by = (i: number): CSSProperties => ({ "--i": i }) as CSSProperties;

/** The frame every content slide shares: label, title, body, and its sources at the foot. */
function Shell({
  kicker,
  title,
  sources,
  refs,
  label,
  className = "",
  children,
}: {
  kicker: string;
  title: string;
  sources: unknown;
  refs: ReadonlyMap<string, Reference>;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const keys = citedKeys(JSON.stringify(sources)).filter((k) => refs.has(k));
  return (
    <div className={`pr-shell ${className}`}>
      <header className="pr-head">
        <p className="t-eyebrow pr-kicker" data-in="" style={by(0)}>
          {kicker}
        </p>
        <h2 className="pr-title" data-in="" style={by(1)}>
          {title}
        </h2>
      </header>
      <div className="pr-body">{children}</div>
      {keys.length > 0 && (
        <footer className="pr-sources" data-in="" style={by(9)}>
          <span className="pr-sources-l">{label}</span>
          {keys.map((k) => (
            <a key={k} href={refHref(k)} target="_blank" rel="noopener">
              <span className="t-mono">[{k}]</span> {refs.get(k)?.short}
            </a>
          ))}
        </footer>
      )}
    </div>
  );
}

function Points({ items, start = 2 }: { items: readonly string[]; start?: number }) {
  return (
    <ul className="pr-points">
      {items.map((p, i) => (
        <li key={p} data-in="" style={by(start + i)}>
          <Rich text={p} />
        </li>
      ))}
    </ul>
  );
}

/** A verdict glyph: full, half, crossed or empty, with its word (never colour alone). */
function Status({ status, label }: { status: VerdictStatus; label: string }) {
  return (
    <span className="pr-status" data-status={status}>
      <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
        <rect x="1.5" y="1.5" width="13" height="13" rx="2" className="pr-status-box" />
        {status === "supported" && (
          <rect x="1.5" y="1.5" width="13" height="13" rx="2" className="pr-status-fill" />
        )}
        {status === "partly" && (
          <path d="M1.5 3.5a2 2 0 0 1 2-2H8v13H3.5a2 2 0 0 1-2-2Z" className="pr-status-fill" />
        )}
        {status === "refuted" && <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" className="pr-status-x" />}
      </svg>
      {label}
    </span>
  );
}

/** A matrix cell's glyph. */
function Glyph({ v }: { v: "yes" | "part" | "no" | "na" }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" className="pr-glyph" data-v={v}>
      {v === "yes" && <circle cx="8" cy="8" r="6.5" className="pr-g-fill" />}
      {v === "part" && (
        <>
          <circle cx="8" cy="8" r="6" className="pr-g-ring" />
          <path d="M8 2a6 6 0 0 1 0 12Z" className="pr-g-fill" />
        </>
      )}
      {v === "no" && <circle cx="8" cy="8" r="6" className="pr-g-ring" />}
      {v === "na" && <path d="M4 8h8" className="pr-g-dash" />}
    </svg>
  );
}

/** Every slide, in order, for the visitor's language. */
export function buildSlides(
  m: PresentationMessages,
  locale: Locale,
  refs: ReadonlyMap<string, Reference>,
): DeckSlide[] {
  const S = m.deck.sources;
  const tr = results[locale];
  const f = makeFormat(locale);
  const v = computeVerdicts(RESULTS);
  const nfdRead = nfdReading(RESULTS.nfd);
  const e4Read = RESULTS.e4 ? e4Reading(RESULTS.e4) : undefined;
  const agents = RESULTS.sweeps["e2-agents"];
  const statuses: VerdictStatus[] = [
    v.h1.status,
    v.h2.status,
    v.h3.status,
    "not-evaluated",
    v.h5.status,
    v.h6.status,
  ];

  // Every key cited anywhere in the deck, in order of first citation.
  const allKeys = citedKeys(JSON.stringify(m)).filter((k) => refs.has(k));

  const slides: DeckSlide[] = [
    {
      id: "title",
      title: m.title.title,
      node: (
        <div className="pr-cover">
          <div className="pr-cover-text">
            <p className="t-eyebrow pr-kicker" data-in="" style={by(0)}>
              {m.title.kicker}
            </p>
            <div className="pr-cover-mark" data-in="" style={by(1)}>
              <span className="pr-mark-loop">
                <IdemMark size={84} />
              </span>
              <span className="pr-wordmark">IDEM</span>
            </div>
            <h1 className="pr-cover-title" data-in="" style={by(2)}>
              {m.title.title}
            </h1>
            <p className="pr-cover-lead" data-in="" style={by(3)}>
              {m.title.lead}
            </p>
            <blockquote className="pr-cover-quote" data-in="" style={by(4)}>
              {m.title.thesis}
            </blockquote>
            <p className="pr-byline" data-in="" style={by(5)}>
              {m.title.byline}
            </p>
          </div>
          <div className="pr-cover-fig" data-in="" style={by(3)}>
            <NetScene mode="idem" />
          </div>
        </div>
      ),
    },
    {
      id: "context",
      title: m.context.title,
      node: (
        <Shell kicker={m.context.kicker} title={m.context.title} sources={m.context} refs={refs} label={S}>
          <div className="pr-split">
            <Points items={m.context.points} />
            <figure className="pr-fig" data-in="" style={by(3)}>
              <NetScene mode="plain" />
              <figcaption className="pr-cap">{m.context.caption}</figcaption>
            </figure>
          </div>
        </Shell>
      ),
    },
    {
      id: "gaps",
      title: m.gaps.title,
      node: (
        <Shell kicker={m.gaps.kicker} title={m.gaps.title} sources={m.gaps} refs={refs} label={S}>
          <ol className="pr-gaps">
            {m.gaps.items.map((g, i) => (
              <li key={g.title} className="pr-card" data-in="" style={by(2 + i)}>
                <GapIcon which={i as 0 | 1 | 2} />
                <span className="pr-gap-n t-mono">{i + 1}</span>
                <h3>{g.title}</h3>
                <p>
                  <Rich text={g.body} />
                </p>
              </li>
            ))}
          </ol>
        </Shell>
      ),
    },
    {
      id: "evidence",
      title: m.evidence.title,
      node: (
        <Shell kicker={m.evidence.kicker} title={m.evidence.title} sources={m.evidence} refs={refs} label={S}>
          <div className="pr-evidence">
            <section className="pr-card pr-ev" data-in="" style={by(2)}>
              <h3>{m.evidence.swarmHead}</h3>
              <p className="pr-ev-setup">
                <Rich text={m.evidence.swarmSetup} />
              </p>
              <ul className="pr-bars">
                {SWARM.map((r, i) => (
                  <li key={r.tool} style={by(3 + i)}>
                    <span className="pr-bar-tool t-mono">{m.evidence.tools[r.tool]}</span>
                    <span className="pr-bar-track">
                      <span className="pr-bar-all" style={{ "--w": `${r.repeated}%` } as CSSProperties} />
                      {r.cross !== undefined && (
                        <span className="pr-bar-cross" style={{ "--w": `${r.cross}%` } as CSSProperties} />
                      )}
                    </span>
                    <span className="pr-bar-val">
                      <CountUp value={r.repeated} />
                      {r.cross !== undefined && (
                        <span className="pr-bar-sub">
                          <CountUp value={r.cross} />
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="pr-legend">
                <span className="pr-key pr-key-all" /> {m.evidence.repeated}{" "}
                <span className="pr-key pr-key-cross" /> {m.evidence.cross}. {m.evidence.searchNote}
              </p>
            </section>
            <section className="pr-card pr-ev" data-in="" style={by(4)}>
              <h3>{m.evidence.tracesHead}</h3>
              <p className="pr-ev-setup">
                <Rich text={m.evidence.tracesSetup} />
              </p>
              <dl className="pr-big">
                <div>
                  <dt>
                    <CountUp value={TRACES.distinct} digits={0} />
                  </dt>
                  <dd>{m.evidence.distinct}</dd>
                </div>
                <div>
                  <dt>
                    <CountUp value={TRACES.calls} />
                  </dt>
                  <dd>{m.evidence.calls}</dd>
                </div>
                <div className="pr-big-faint">
                  <dt>
                    <CountUp value={TRACES.ttl} />
                  </dt>
                  <dd>{m.evidence.ttl}</dd>
                </div>
              </dl>
            </section>
          </div>
          <p className="pr-limit" data-in="" style={by(6)}>
            <Rich text={m.evidence.limit} />
          </p>
        </Shell>
      ),
    },
    {
      id: "thesis",
      title: m.thesis.title,
      node: (
        <Shell kicker={m.thesis.kicker} title={m.thesis.title} sources={m.thesis} refs={refs} label={S}>
          <p className="pr-lead" data-in="" style={by(2)}>
            <Rich text={m.thesis.lead} />
          </p>
          <div className="pr-split pr-split-tight">
            <ol className="pr-map">
              {m.thesis.map.map((r, i) => (
                <li key={r.to} data-in="" style={by(3 + i)}>
                  <span className="pr-map-from">{r.from}</span>
                  <span className="pr-map-arrow" aria-hidden="true">
                    <IdemMark size={22} />
                  </span>
                  <span className="pr-map-to">{r.to}</span>
                  <span className="pr-map-body">{r.body}</span>
                </li>
              ))}
            </ol>
            <figure className="pr-fig" data-in="" style={by(4)}>
              <NetScene mode="idem" />
              <figcaption className="pr-cap">{m.thesis.caption}</figcaption>
            </figure>
          </div>
        </Shell>
      ),
    },
    {
      id: "names",
      title: m.names.title,
      node: (
        <Shell kicker={m.names.kicker} title={m.names.title} sources={m.names} refs={refs} label={S}>
          <div className="pr-split pr-split-wide">
            <Points items={m.names.points} />
            <div data-in="" style={by(3)}>
              <NameFigure />
            </div>
          </div>
        </Shell>
      ),
    },
    {
      id: "trust",
      title: m.trust.title,
      node: (
        <Shell kicker={m.trust.kicker} title={m.trust.title} sources={m.trust} refs={refs} label={S}>
          <div className="pr-split">
            <Points items={m.trust.points} />
            <figure className="pr-fig" data-in="" style={by(4)}>
              <TrustFigure />
              <pre className="pr-data t-mono" aria-hidden="true">
                {`{ name: "/idem/v1/…",
  content: […],
  meta: { producedAt, freshnessMs,
          scope: "public", policyVersion },
  signature: { alg: "Ed25519",
               keyLocator, value } }`}
              </pre>
            </figure>
          </div>
        </Shell>
      ),
    },
    {
      id: "forwarder",
      title: m.forwarder.title,
      node: (
        <Shell
          kicker={m.forwarder.kicker}
          title={m.forwarder.title}
          sources={m.forwarder}
          refs={refs}
          label={S}
        >
          <p className="pr-lead" data-in="" style={by(2)}>
            <Rich text={m.forwarder.lead} />
          </p>
          <div className="pr-sorter" data-in="" style={by(3)}>
            <Sorter />
          </div>
        </Shell>
      ),
    },
    {
      id: "stack",
      title: m.stack.title,
      node: (
        <Shell kicker={m.stack.kicker} title={m.stack.title} sources={m.stack} refs={refs} label={S}>
          <div className="pr-split">
            <div>
              <dl className="pr-bindings">
                {m.stack.rows.map((r, i) => (
                  <div key={r.name} data-in="" style={by(2 + i)}>
                    <dt>{r.name}</dt>
                    <dd className="pr-binding-layer">
                      <Rich text={r.layer} />
                    </dd>
                    <dd>
                      <Rich text={r.body} />
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="pr-note" data-in="" style={by(4)}>
                {m.stack.note}
              </p>
            </div>
            <div className="pr-stack reveal is-visible" data-in="" style={by(3)}>
              <StackFigure />
            </div>
          </div>
        </Shell>
      ),
    },
    {
      id: "sota",
      title: m.sota.title,
      node: (
        <Shell
          kicker={m.sota.kicker}
          title={m.sota.title}
          sources={m.sota}
          refs={refs}
          label={S}
          className="pr-shell-dense"
        >
          <table className="pr-matrix">
            <thead>
              <tr data-in="" style={by(2)}>
                <th scope="col">{m.sota.work}</th>
                {m.sota.cols.map((c) => (
                  <th key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {m.sota.rows.map((r, i) => {
                const idem = r.work === "IDEM";
                return (
                  <tr key={r.work} data-in="" style={by(3 + i * 0.6)} data-idem={idem ? "" : undefined}>
                    <th scope="row">
                      {idem ? (
                        <span className="pr-idem-cell">
                          <IdemMark size={18} /> IDEM <Stamp size={24} />
                        </span>
                      ) : (
                        <Rich text={r.work} />
                      )}
                    </th>
                    {r.cells.map(([g, note], j) => (
                      <td key={m.sota.cols[j]} data-v={g}>
                        <Glyph v={g} />
                        <span className="sr-only">{m.sota.legend[g]}</span>
                        {note && <span className="pr-cell-note">{note}</span>}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="pr-matrix-foot" data-in="" style={by(9)}>
            {(["yes", "part", "no", "na"] as const).map((g) => (
              <span key={g}>
                <Glyph v={g} /> {m.sota.legend[g]}
              </span>
            ))}
            <Link href="/docs/related-work#comparison">{m.sota.note}</Link>
          </p>
        </Shell>
      ),
    },
    {
      id: "claim",
      title: m.claim.title,
      node: (
        <Shell kicker={m.claim.kicker} title={m.claim.title} sources={m.claim} refs={refs} label={S}>
          <div className="pr-split pr-split-claim">
            <ol className="pr-claims">
              {m.claim.items.map((c, i) => (
                <li key={c} data-in="" style={by(2 + i * 0.7)}>
                  <span className="pr-claim-n t-mono">{i + 1}</span>
                  <span>
                    <Rich text={c} />
                  </span>
                </li>
              ))}
            </ol>
            <aside className="pr-card pr-not" data-in="" style={by(6)}>
              <h3>{m.claim.notTitle}</h3>
              <p>
                <Rich text={m.claim.not} />
              </p>
            </aside>
          </div>
        </Shell>
      ),
    },
    {
      id: "scope",
      title: m.scope.title,
      node: (
        <Shell kicker={m.scope.kicker} title={m.scope.title} sources={m.scope} refs={refs} label={S}>
          <div className="pr-split">
            <div>
              <blockquote className="pr-quote" data-in="" style={by(2)}>
                {m.scope.quote}
              </blockquote>
              <h3 className="pr-sub" data-in="" style={by(3)}>
                {m.scope.whyTitle}
              </h3>
              <Points items={m.scope.why} start={4} />
              <h3 className="pr-sub" data-in="" style={by(7)}>
                {m.scope.notTitle}
              </h3>
              <p className="pr-small" data-in="" style={by(8)}>
                <Rich text={m.scope.not} />
              </p>
            </div>
            <figure className="pr-fig" data-in="" style={by(4)}>
              <ScopeFigure />
            </figure>
          </div>
        </Shell>
      ),
    },
    {
      id: "evaluation",
      title: m.evaluation.title,
      node: (
        <Shell
          kicker={m.evaluation.kicker}
          title={m.evaluation.title}
          sources={m.evaluation}
          refs={refs}
          label={S}
        >
          <div className="pr-eval">
            <div>
              <h3 className="pr-sub" data-in="" style={by(2)}>
                {m.evaluation.modesTitle}
              </h3>
              <dl className="pr-defs">
                {m.evaluation.modes.map(([id, text], i) => (
                  <div key={id} data-in="" style={by(2.5 + i * 0.4)} data-idem={id === "B2" ? "" : undefined}>
                    <dt className="t-mono">{id}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="pr-sub" data-in="" style={by(4.5)}>
                {m.evaluation.expTitle}
              </h3>
              <dl className="pr-defs">
                {m.evaluation.exps.map(([id, text], i) => (
                  <div key={id} data-in="" style={by(5 + i * 0.4)}>
                    <dt className="t-mono">{id}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="pr-card">
              <h3 className="pr-sub" data-in="" style={by(3)}>
                {m.evaluation.hypTitle}
              </h3>
              <ol className="pr-hyps">
                {m.evaluation.hyps.map(([id, text], i) => (
                  <li key={id} data-in="" style={by(3.5 + i * 0.5)}>
                    <span className="pr-hyp-id t-mono">{id}</span>
                    <span className="pr-hyp-text">{text}</span>
                    <Status
                      status={statuses[i] ?? "not-evaluated"}
                      label={tr.status[statuses[i] ?? "not-evaluated"]}
                    />
                  </li>
                ))}
              </ol>
              <p className="pr-note" data-in="" style={by(7)}>
                {m.evaluation.note}
              </p>
            </div>
          </div>
        </Shell>
      ),
    },
    {
      id: "results",
      title: m.results.title,
      node: (
        <Shell kicker={m.results.kicker} title={m.results.title} sources={m.results} refs={refs} label={S}>
          <ul className="pr-tiles">
            {nfdRead && (
              <li className="pr-tile" data-tone="d" data-in="" style={by(2)}>
                <span className="pr-tile-v">
                  {tr.tiles.nfd.value(f.int(nfdRead.latest.passed), f.int(nfdRead.latest.total))}
                </span>
                <span className="pr-tile-l">{tr.tiles.nfd.label}</span>
                <span className="pr-tile-s">
                  {tr.tiles.nfd.sub({
                    stopped: nfdRead.stopped.length,
                    previous: nfdRead.previous
                      ? tr.tiles.nfd.earlier(f.int(nfdRead.previous.passed), f.int(nfdRead.previous.total))
                      : "",
                  })}
                </span>
              </li>
            )}
            {e4Read ? (
              <li className="pr-tile" data-tone="d" data-in="" style={by(3)}>
                <span className="pr-tile-v">{f.pct(e4Read.n2.success?.mean ?? Number.NaN, 0)}</span>
                <span className="pr-tile-l">
                  {tr.tiles.e4.label(f.num(e4Read.loss, e4Read.loss % 1 ? 1 : 0))}
                </span>
                <span className="pr-tile-s">
                  {tr.tiles.e4.sub(f.pct(e4Read.b2.success?.mean ?? Number.NaN, 0))}
                </span>
              </li>
            ) : (
              <li className="pr-tile" data-tone="muted" data-in="" style={by(3)}>
                <span className="pr-tile-v">{tr.tiles.e4.pending}</span>
                <span className="pr-tile-l">{tr.tiles.e4.pendingLabel}</span>
                <span className="pr-tile-s">{tr.tiles.e4.pendingSub}</span>
              </li>
            )}
            {v.h1.base && agents && (
              <li className="pr-tile" data-tone="i" data-in="" style={by(4)}>
                <span className="pr-tile-v">{f.pct(Math.abs(v.h1.base.vsB0.mean))}</span>
                <span className="pr-tile-l">{tr.tiles.upstream.label}</span>
                <span className="pr-tile-s">
                  {tr.tiles.upstream.sub(f.int(agents.baseValue), f.points(v.h1.base.vsB0.ci95))}
                </span>
              </li>
            )}
            {v.e5 && (
              <li className="pr-tile" data-tone="ink" data-in="" style={by(5)}>
                <span className="pr-tile-v">
                  {tr.tiles.safety.value(f.int(v.e5.allRejected), f.int(v.e5.expectedRejected))}
                </span>
                <span className="pr-tile-l">{tr.tiles.safety.label}</span>
                <span className="pr-tile-s">
                  {tr.tiles.safety.sub(v.e5.findings.length, v.e5.declared.length)}
                </span>
              </li>
            )}
          </ul>
          <p className="pr-note pr-results-note" data-in="" style={by(7)}>
            {m.results.note}{" "}
            <Link href="/benchmarks" className="pr-link">
              {m.results.link} →
            </Link>
          </p>
        </Shell>
      ),
    },
    {
      id: "next",
      title: m.next.title,
      node: (
        <Shell kicker={m.next.kicker} title={m.next.title} sources={m.next} refs={refs} label={S}>
          <div className="pr-split pr-split-claim">
            <Points items={m.next.items} />
            <aside className="pr-card pr-discuss" data-in="" style={by(6)}>
              <h3>{m.next.discuss}</h3>
              <ul>
                {m.next.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </aside>
          </div>
        </Shell>
      ),
    },
    {
      id: "references",
      title: m.refs.title,
      node: (
        <Shell
          kicker={m.refs.kicker}
          title={m.refs.title}
          sources={null}
          refs={refs}
          label={S}
          className="pr-shell-dense"
        >
          <ol className="pr-refs" data-in="" style={by(2)}>
            {allKeys.map((k) => (
              <li key={k} id={`pr-ref-${k.toLowerCase()}`}>
                <a href={refHref(k)} className="t-mono" target="_blank" rel="noopener">
                  [{k}]
                </a>{" "}
                {refs.get(k)?.text}
              </li>
            ))}
          </ol>
          <p className="pr-note" data-in="" style={by(3)}>
            {m.refs.note}
          </p>
        </Shell>
      ),
    },
  ];
  return slides;
}
