---
name: chrismestyle-anything
description: Adds a Christmas look to any UI (web, app, game, watch face, etc.) that appears only during the Christmas season and disappears automatically the rest of the year. Use when the user asks for a Christmas, holiday, festive or seasonal theme, or invokes /chrismestyle-anything on a UI.
---

# chrismestyle-anything

Make the UI look like Christmas **only while it is Christmas**. Outside the window the UI must be pixel-identical to today: no leftover colors, elements, listeners or animation.

## Rules

1. **One gate, one place.** Add a single `isChristmas()` check (date-based, local time). Default window: **Dec 1 – Dec 26**. Keep the two dates as named constants so the user can change them.
2. **Everything festive hangs off the gate.** Never edit the base theme in place. Add the Christmas look as an overlay that is applied only when the gate is true:
   - Web: set `data-season="christmas"` on `<html>`; put all festive CSS under `[data-season="christmas"]` (override CSS variables first, then add decorations). Inject decoration elements (snow, lights) from JS only when the gate is true.
   - Other stacks (Unity, Unreal, Monkey C, native, etc.): one `ChristmasTheme` palette/asset set swapped in by the same date check. Never fork the screens.
3. **Test override.** Support forcing on/off without changing the system date: `?christmas=1` / `?christmas=0` on web, or a debug flag elsewhere. Say how to use it in the final message.
4. **Keep it usable.** Decorations are `pointer-events: none`, never cover content, keep text contrast at WCAG AA, and are disabled under `prefers-reduced-motion`. Light CPU only (CSS animations, small element count, no per-frame JS on weak targets such as watches).
5. **Match the existing design.** Reuse the app's tokens and components. Swap accents toward red `#c62828`, green `#2e7d32`, gold `#f9a825`, and snow white; keep the app's layout and typography. Pick 3–5 touches (palette, snow, a light garland on a header/border, a small icon or greeting), not everything.
6. **Don't ship new dependencies** for this.

## Web template

```js
const XMAS_START = [11, 1];  // Dec 1  [monthIndex, day]
const XMAS_END   = [11, 26]; // Dec 26
function isChristmas(d = new Date()) {
  const p = new URLSearchParams(location.search).get('christmas');
  if (p !== null) return p === '1';
  const t = d.getMonth() * 100 + d.getDate();
  return t >= XMAS_START[0] * 100 + XMAS_START[1] && t <= XMAS_END[0] * 100 + XMAS_END[1];
}
if (isChristmas()) {
  document.documentElement.dataset.season = 'christmas';
  // inject snow container here: <div class="xmas-snow" aria-hidden="true">…</div>
}
```

```css
[data-season="christmas"] { --accent: #c62828; --accent-2: #2e7d32; --gold: #f9a825; }
[data-season="christmas"] .xmas-snow { position: fixed; inset: 0; pointer-events: none; z-index: 9999; }
@media (prefers-reduced-motion: reduce) { [data-season="christmas"] .xmas-snow { display: none; } }
```

## Steps

1. Find the UI entry point and its theme tokens (CSS variables, theme file, palette).
2. Add the gate and the overlay per the rules above.
3. Verify both states: with the override on, the festive look shows; with it off (and by default outside the window), the UI is unchanged. Take a screenshot of each if a browser or simulator is available.
4. Report: the window dates, the override, and which files changed.
