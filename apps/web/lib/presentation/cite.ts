/**
 * Citations on the slides. Slide text cites sources as `[KEY]`, the keys of the bibliography
 * (`spec/08-references.md`), exactly as the docs do; this module reads that file's entries, gives
 * each a short author–year form for a slide's footer, and finds the keys a text cites. Pure
 * functions: the page reads the file, the tests read it too.
 */

/** One bibliography entry: its key, the ABNT text, and the short form shown under a slide. */
export interface Reference {
  key: string;
  /** The entry as written in the bibliography, Markdown emphasis removed. */
  text: string;
  /** "Zhang et al., 2014", "Kurose & Ross", "Model Context Protocol, 2026". */
  short: string;
}

const ENTRY = /^- \*\*\[([A-Z0-9-]+)\]\*\*\s+(.+)$/gm;

/** Every entry of the bibliography, by key, in the file's order. */
export function parseReferences(src: string): Map<string, Reference> {
  const out = new Map<string, Reference>();
  for (const m of src.matchAll(ENTRY)) {
    const key = m[1] ?? "";
    const text = (m[2] ?? "").replace(/\*/g, "").trim();
    out.set(key, { key, text, short: shortCite(text) });
  }
  return out;
}

/**
 * "ZHANG" → "Zhang", "O'HARA" → "O'Hara". In an organisation's name, words of four letters or fewer
 * (IETF, ACM) are acronyms and stay as they are.
 */
function tidy(word: string, org = false): string {
  if (!/^[\p{Lu}'’-]+$/u.test(word)) return word;
  if (org && (word.includes("-") || word.replace(/[^\p{Lu}]/gu, "").length <= 4)) return word;
  return word
    .toLowerCase()
    .replace(/(^|[\s'’-])(\p{L})/gu, (_, sep: string, c: string) => sep + c.toUpperCase())
    .replace(/^Mc(\p{L})/u, (_, c: string) => `Mc${c.toUpperCase()}`);
}

/**
 * The short form of an ABNT entry. The authors run until the first full stop that is followed by a
 * word (a title), not by another initial; a person is cited by surname (two authors joined, three
 * or more as "et al."), an organisation by its name. The year is the first one after the authors.
 */
export function shortCite(text: string): string {
  const end = text.search(/\.\s(?!et al)(?![A-Z]\.)(?=[^\s(;])/);
  const authors = end < 0 ? text : text.slice(0, end);
  const rest = end < 0 ? "" : text.slice(end);
  const year = /\b(19|20)\d{2}\b/.exec(rest)?.[0];
  let who: string;
  if (authors.includes(",")) {
    const people = authors
      .split(";")
      .map((p) => p.trim())
      .filter(Boolean);
    const surname = (p: string) =>
      (p.split(",")[0] ?? p)
        .trim()
        .split(/\s+/)
        .map((w) => tidy(w))
        .join(" ");
    const first = surname(people[0] ?? authors);
    who =
      /et al/.test(authors) || people.length > 2
        ? `${first} et al.`
        : people.length === 2
          ? `${first} & ${surname(people[1] ?? "")}`
          : first;
  } else {
    who = (authors.split(":")[0] ?? authors)
      .replace(/\.$/, "")
      .split(/\s+/)
      .map((w) => tidy(w, true))
      .join(" ");
  }
  return year ? `${who}, ${year}` : who;
}

/** The keys a text cites, in order, each once. `[P-4.3]` (a protocol rule) is not a citation. */
export function citedKeys(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\[([A-Z0-9][A-Z0-9-]*)\]/g)) {
    const k = m[1] ?? "";
    if (/[A-Z]/.test(k) && !out.includes(k)) out.push(k);
  }
  return out;
}

/** Where an entry lives on the docs' references page (the anchor `lib/markdown.tsx` gives it). */
export function refHref(key: string): string {
  return `/docs/references#ref-${key.toLowerCase()}`;
}
