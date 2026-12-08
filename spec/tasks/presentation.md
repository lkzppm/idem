# Presentation (`/presentation`, ADR-039)

Owns `app/presentation/*`, `components/presentation/*`, `lib/presentation/*`,
`lib/i18n/messages/presentation.ts`, `app/styles/presentation.css`.

## Done (2026-12-08)

- [x] Deck: 1280 × 720 frame scaled to fit; arrows, Space, Page Up/Down, Home/End, swipe; `#n` deep links; full screen (F) with the bar hiding while the pointer rests — `components/presentation/deck.tsx`, `lib/presentation/deck.ts` (tested)
- [x] Transitions: slide out the way the deck moves, halftone band sweep, staggered rise (`data-in`, `--i`), Interest running between the progress dots; reduced motion cross-fades
- [x] Sixteen slides in both languages, from `lib/i18n/messages/presentation.ts`
- [x] Looping figures: plain MCP vs IDEM (`net-scene.tsx`), canonicalization computed by `@idem/core` (`name-figure.tsx`), signed Data through an untrusted cache (`trust-figure.tsx`), scope (`scope-figure.tsx`), gap icons; landing's Sorter and StackFigure reused
- [x] Citations: `[KEY]` links to the docs' references, author–year footers, ABNT list on the last slide — `lib/presentation/cite.ts` (tested: keys exist, same sources in both languages, same matrix)
- [x] Results slide and hypothesis statuses computed from `lib/results/data.json`
- [x] Tab in the header (from 640 px up) and link in the footer; footer hidden on the route
- [x] Checked in headless WebKit at 1440 × 900 (both themes, en and pt) and at 390 × 844

## Pending

- [ ] Look at it in real Safari, in full screen, on a projector-sized display
- [ ] A portrait layout for phones (today the 16:9 frame is scaled down)
