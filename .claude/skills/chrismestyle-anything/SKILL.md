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
4. **Keep it usable.** Decorations are `pointer-events: none`, never cover content (settled snow may rest in the empty space above a button, not on its label), keep text contrast at WCAG AA, and are disabled under `prefers-reduced-motion`. Light CPU only (CSS animations, small element count, no per-frame JS on weak targets such as watches; on the web, `snow.js` below is the one per-frame exception).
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
  addEventListener('DOMContentLoaded', startSnow); // from snow.js, loaded before this
}
```

```css
[data-season="christmas"] { --accent: #c62828; --accent-2: #2e7d32; --gold: #f9a825; }
@media (prefers-reduced-motion: reduce) { .xmas-snow { display: none; } }
```

## Snow that piles up (web)

For snow on a web page, copy [snow.js](snow.js) (next to this file) into the project and use it as is. Do not rewrite it from memory and do not fall back to falling dots, unless the user wants something simpler. It gives:

- irregular flakes with depth, flutter and wind gusts
- snow that builds up over time on the tops of buttons and follows their rounded corners
- a pointer that digs out only what it touches; undercut snow breaks into lumps that collide, slide, spill off the edge and settle on what is below
- a sideways sweep that rolls a snowball: it grows, can be pushed, and drops off the edge

To fit it to a page:

1. Edit only the `SNOW` object at the top: `targets`, and, if the page has them, `sticky` + `scroller`, `overlays` and `key`. Choose solid boxes with free space above them, not text links or icons.
2. Call `startSnow()` only when the gate is true and `<body>` exists. It creates its own canvas and does nothing under reduced motion.
3. Tune only if needed, in `startSnow`: `MAX` (deepest snow, px; lower it if it hides text), `RATE` (px per second), `DIG` (pointer radius), `BALL` (biggest snowball radius).
4. Debug in the console: `snow()` adds 15px, `snow(99)` fills, `snow(-99)` clears. It also turns the overlay on out of season. Tell the user about it.

What makes it look and feel real, if you port it to another stack or change it:

- **Store snow as a height per 2px column.** Loose snow is separate round lumps with gravity, friction and collisions. When a lump stops, add its area back to the columns; if there is no room, let it roll on. Never just drop a column straight down.
- **Conserve snow.** What is dug out becomes lumps, powder or snowball area.
- **No outlines and no bright rims**, they look like bubbles or ice. Use a soft blue shadow at the edge, light by depth and slope, and fine grain. White snow on a white page needs that blue tint.
- **Cache each pile as a picture** and redraw it only while it moves (about once a second otherwise). Redrawing every pile each frame cut the frame rate to about a quarter.
- **Size the canvas from its `clientWidth`**, not `innerWidth`: the scrollbar shifts the snow off the buttons.
- **Limit the depth under a close neighbor** so snow does not cover the label above it.

## Steps

1. Find the UI entry point and its theme tokens (CSS variables, theme file, palette).
2. Add the gate and the overlay per the rules above.
3. Verify both states: with the override on, the festive look shows; with it off (and by default outside the window), the UI is unchanged. Take a screenshot of each if a browser or simulator is available. For `snow.js`, run `snow(99)`, sweep the pointer sideways through a pile, and check that the snow sits exactly on the buttons and hides no labels.
4. Report: the window dates, the override, and which files changed.
