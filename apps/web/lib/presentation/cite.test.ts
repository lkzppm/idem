import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { presentation } from "@/lib/i18n/messages/presentation";
import { citedKeys, parseReferences, refHref, shortCite } from "./cite";

const refs = parseReferences(
  readFileSync(path.join(import.meta.dirname, "..", "..", "..", "..", "spec", "08-references.md"), "utf8"),
);

describe("citations on the slides", () => {
  it("parses the bibliography", () => {
    expect(refs.size).toBeGreaterThan(50);
    expect(refs.get("NDN-2014")?.text).toMatch(/^ZHANG, L\. et al\./);
  });

  it("gives author–year short forms", () => {
    expect(shortCite("ZHANG, L. et al. Named Data Networking. ACM, v. 44, 2014.")).toBe("Zhang et al., 2014");
    expect(shortCite("KUROSE, J. F.; ROSS, K. W. Redes de computadores e a Internet. 8. ed.")).toBe(
      "Kurose & Ross",
    );
    expect(shortCite("MODEL CONTEXT PROTOCOL. Specification 2026-07-28: Caching. 2026.")).toBe(
      "Model Context Protocol, 2026",
    );
    expect(shortCite("IETF. Agent Communication Protocols charter. Approved 8 Oct. 2026.")).toBe(
      "IETF, 2026",
    );
    expect(refs.get("CCN-2009")?.short).toBe("Jacobson et al., 2009");
    expect(refs.get("RFC8785")?.short).toBe("Rundgren et al., 2020");
    expect(refs.get("MCP-SEP-2549")?.short).toBe("McCaffrey, 2026");
    expect(refs.get("NDNCOMM-PANEL")?.short).toBe("Zhang et al., 2026");
    expect(refs.get("MCP-PROXY")?.short).toBe("MCP-PROXY, 2026");
    expect(refs.get("DYNAMICMCPBENCH")?.short).toMatch(/^Kamiński et al\., 20\d\d$/);
  });

  it("finds cited keys and skips protocol rules", () => {
    expect(citedKeys("a [NDN-2014] b [P-4.3] c [RICE][NDN-2014]")).toEqual(["NDN-2014", "RICE"]);
    expect(refHref("NDN-2014")).toBe("/docs/references#ref-ndn-2014");
  });

  it("cites only keys the bibliography defines [ADR-035]", () => {
    for (const locale of ["en", "pt"] as const) {
      const missing = citedKeys(JSON.stringify(presentation[locale])).filter((k) => !refs.has(k));
      expect(missing, locale).toEqual([]);
    }
  });

  it("cites the same sources, in the same order, in both languages", () => {
    const en = presentation.en as unknown as Record<string, unknown>;
    const pt = presentation.pt as unknown as Record<string, unknown>;
    for (const slide of Object.keys(en)) {
      expect(citedKeys(JSON.stringify(pt[slide])), slide).toEqual(citedKeys(JSON.stringify(en[slide])));
    }
  });

  it("draws the same state-of-the-art matrix in both languages", () => {
    const glyphs = (l: "en" | "pt") => presentation[l].sota.rows.map((r) => r.cells.map((c) => c[0]));
    expect(glyphs("pt")).toEqual(glyphs("en"));
  });
});
