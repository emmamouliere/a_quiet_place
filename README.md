# A Quiet Place — OCD Thought Reflection Journal (MVP)

A calm, private space to capture intrusive thoughts with structure, and review
them weekly instead of scrolling through an unstructured notes app.

This MVP implements the **core loop** end-to-end:

> Log a thought -> see it grouped into its week -> browse past weeks -> reflect
> weekly -> see patterns over time -> light, calm gamification throughout.

---

## What's built

### 1. Log a thought (`/src/screens/LogThoughtScreen.tsx`)
- Free-text capture, auto-focused, minimal friction.
- **Ripple intensity selector** (1-5) - the app's signature interaction.
  A single circular surface where the *distance from center* of a tap/click
  determines the rating, rendered as five concentric rings that fill in like
  a ripple. (Five overlapping circular buttons were tried first and turned
  out to make outer rings unclickable - see "Bugs found & fixed" below.)
- Multi-select feeling tags, with custom tag creation, persisted to the DB.
- Theme tags with a **local, offline, keyword-based** suggestion - typing a
  thought live-suggests a theme as a dismissible chip. No data leaves the
  device for this; see `src/lib/themeSuggestion.ts` for the full (transparent,
  inspectable) keyword logic.
- Collapsible context section: location (presets + custom), stress/tiredness/
  hunger sliders (1-5), optional notes. All optional, so logging stays fast -
  only the thought text and intensity are required to save.

### 2. Weekly inbox (`/src/screens/WeeklyInboxScreen.tsx`)
- All thoughts auto-grouped by week (Sunday-Saturday), newest first.
- Each week shows count and average intensity at a glance.

### 3. Week detail (`/src/screens/WeekDetailScreen.tsx`)
- Every thought in the week, with timestamp, intensity dots, feeling/theme/
  location tags.
- A "Reflect on this week" entry point appears once a week is no longer the
  current week.

### 4. Weekly reflection (`/src/screens/WeeklyReflectionScreen.tsx`)
- Summary: thought count, average intensity, most common feelings/themes.
- The four reflection prompts from the brief, shown as a checklist for the
  person to think through.
- A free-text reflection field, saved per week, editable on revisit.

### 5. Patterns / history (`/src/screens/HistoryScreen.tsx`)
- Totals at a glance (thoughts, average intensity, reflections).
- Thoughts-per-week bar chart (last 8 weeks).
- Most-common-themes bar chart.
- A scrollable list of past written reflections.

### 6. Gamification (`/src/lib/badges.ts`, `/src/components/BadgeToast.tsx`)
- Streak tracking: consecutive weeks reflected, computed from real week-key
  comparisons (verified in testing: reflecting on two consecutive weeks
  correctly produces `currentStreak: 2`).
- Five milestone badges (first entry, first reflection, 4 weeks, 10 weeks,
  100 thoughts), unlocked via a single calm modal - soft glow, no confetti,
  no sound, no streak-loss pressure. Designed to feel like an acknowledgment,
  not a notification.

### 7. Local-first storage
- All data lives in **IndexedDB** via Dexie, entirely on-device. Nothing is
  sent to a server. Refreshing the page does not lose data.
- No analytics, no network calls except loading the Google Fonts stylesheet
  on first load (can be self-hosted/inlined if even that's undesired).

---

## Deliberately out of scope for this pass (per our scope conversation)

These were explicitly deferred to keep the first pass tight and well-tested,
not forgotten:

- **App lock (Face ID / PIN).** There is no real biometric API on the web.
  See "Porting to native" below for how this slots in cleanly.
- **Theme editing & merging.** Themes can be created and applied; renaming
  and merging two themes into one is straightforward to add on top of the
  existing `Theme.mergedInto` field already in the schema (it's there,
  unused, waiting for a small UI).
- **Export as JSON/CSV.** The data model is simple and flat (see
  `src/lib/types.ts`), so this is a short follow-up - straightforward to add
  as a button in a Settings screen using `db.thoughts.toArray()` etc.
- **Notifications for weekly reminders.** Needs either a native push setup
  or the Notifications API (web) with a service worker; deferred since it's
  orthogonal to the core data loop.

## Bugs found & fixed during build (so you know the foundation was tested, not assumed)

1. **Ripple selector hit-testing.** The first version stacked five
   overlapping circular `<button>`s. Because they share a center, the
   smallest (innermost) button's bounding box sat *inside* every other
   ring's box, so it intercepted clicks meant for the outer rings - outer
   rings were effectively unclickable. Fixed by making the whole stage a
   single pointer surface and computing the selected level from the radius
   of the click point, with a separate visually-hidden radio group for
   keyboard/screen-reader users. Verified with automated clicks at five
   different radii, each correctly resolving to its intended level.
2. Two unused-import/unused-variable TypeScript errors caught by the
   project's strict build (`tsc -b`) before shipping.

All core flows (log -> week grouping -> reflection -> streak -> patterns) were
exercised with Playwright end-to-end, including direct IndexedDB inspection
to confirm streak math, not just visual screenshots.

---

## Porting to native (React Native + Expo)

This was built as a web app (TypeScript + React + Vite) because that's what
can actually run and be tested in this environment - but it was built to
port cleanly:

- **Storage**: swap Dexie (IndexedDB) for `expo-sqlite` or
  `react-native-sqlite-storage`. The schema in `src/lib/types.ts` and the
  query shapes in `src/hooks/useData.ts` translate almost directly.
- **App lock**: add `expo-local-authentication` for Face ID/Touch ID, with
  a PIN screen (plain React state + SecureStore for the PIN hash) as
  fallback, gating the root navigator the way the spec describes - "App lock
  on launch."
- **Notifications**: `expo-notifications`, scheduling a local weekly
  reminder once a person has logged at least one thought.
- **Components**: the ripple selector, pills, cards, and screens are plain
  React with CSS; the logic (state, handlers) ports as-is, only the
  `<div>`/CSS layer becomes `<View>`/`StyleSheet` or a library like
  `nativewind`. Framer Motion animations become `react-native-reanimated`
  equivalents - the ripple "fill" animation in particular maps well to
  `Animated.View` with shared values.

---

## Running it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build, output in dist/
```
