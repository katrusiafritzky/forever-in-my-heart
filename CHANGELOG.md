# Changelog

## 0.1.1 — Phase 1 audit corrections (2026-12-14)

- Fix web hydration: `app/+html.tsx` now renders SDK 58 `useServerDocumentContext()` `headNodes` / `bodyNodes` so client JS loads.
- Membership placeholder shows approved Forever / Forever Plus prices (read-only; payments still off).
- Align module names: My Forever Keepsakes, Gift a Membership, Membership and Pricing; trees entitlement copy clarified.
- Web tab icon glyph fallback; FeatureLink web underline reset.
- Docs: TESTING, KNOWN_ISSUES, DECISIONS, PHASE_1_AUDIT updates.

## 0.1.0 — Phase 1 Foundation (complete — 2026-12-14)

Merged to `main` via [PR #1](https://github.com/katrusiafritzky/forever-in-my-heart/pull/1). Next: Phase 2 voice record → save → reopen → play → export (after founder approval).

- Scaffold Expo SDK 58 (React Native) with Expo Router and TypeScript at repo root.
- Brand tokens: Signature Sage, Deep Forest, Warm Ivory, Muted Gold, Warm Charcoal; optional Dusty Rose unused in UI chrome.
- Exact copy: Forever in My Heart; Your Story Matters.; Because love never says goodbye. (no ®).
- Welcome screen with local demo, accessibility entry, Our Story link; sign-in disabled stub.
- Home with quick-record stub, synthetic recent memories, feature shortcuts, local-only backup status.
- Tabs: Home, Memories, Create, Loved Ones, Account.
- Settings: text size, high contrast, reduced motion (AsyncStorage); captions / privacy / account deletion stubs.
- Our Story mission + consented-story placeholder.
- Placeholder routes for all remaining blueprint screens.
- Modular `MemoryRepository` with `SyntheticMemoryRepository`.
- Docs: README, DEVELOPMENT_PROGRESS, CHANGELOG, DECISIONS, TESTING, KNOWN_ISSUES, `.env.example`.
- Cursor rule for non-negotiables; blueprint and wireframes copied under `docs/` and `design/`.
