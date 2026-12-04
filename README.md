# Animations handoff — same-tab checkout A/B

Two drop-in animations from the prototype. Plain CSS + a few lines of JS, no libraries.
**Download:** green «Code» button → «Download ZIP», or `git clone`. Videos are in `videos/`.

Open `index.html` through any static server (ES modules don't load from `file://`) to see both.

Figma: Funnel branch `UxEnUwj9177edLmGTJDUY2`, section «B _design 03.12.2026» —
sets «Same-tab return · Loader» and «Same-tab return · S4 Not paid».

## Videos — `videos/`
Reference recordings of both animations, 60 fps, 1200×800 (2×), rendered frame by frame from the code in this folder:
`card-deck.mp4` / `.webm` (2.1 s: 300 ms empty, entrance, hold) and `plan-check.mp4` / `.webm`
(3.5 s: 1.8 s Checking, then Plan activated). For viewing only — build from the CSS/JS above.

## 1. Card deck «Fan» — `card-deck/`
The 4 tilted cards in the S4 illustration. First the stack appears as one piece, then it fans out.

| Phase | Time | What moves | Easing |
|---|---|---|---|
| wait | 0–120 ms | — | — |
| stack appears | 120–320 ms | container: opacity 0→1, scale .95→1 | cubic-bezier(.23,1,.32,1) |
| hold | 320–420 ms | — | — |
| fan out | 420–870 ms | cards: translate from the stack to their place (outer cards +40 ms) | cubic-bezier(.23,1,.32,1) |

- Files: `card-deck.css`, `card-deck.js`, `cards/card-1…4.png` (560×930, already tilted, transparent).
- Use: `deckMarkup(srcs)` → insert → `playDeck(deckElement)`. Put `CARD_EDGE_FILTER` in the page once
  (1px outline Opacity/Black 5% that follows the tilted card shape).
- Play **once**, when S4 opens. Do not replay after "I've already activated my plan".
- The animation waits until all 4 images are decoded (`.deck--wait`), so nothing pops in mid-motion.
- Size: set `--deck-max-h` on `.deck` — desktop 300px, tablet 180px, mobile 150px, phones under 700px tall 120px.
- Reduced motion: no movement, 200 ms fade in place.

## 2. Plan check mark with dots — `plan-check/`
The loader after returning from Shopify: spinner while the real status request runs, then "Plan activated".

| Phase | Time | What happens |
|---|---|---|
| checking | loop | 80px ring, 4px track Colors/Gray/200, teal-60 arc, 0.9 s per turn, linear; BiStore 28px Onyx/300 |
| ring fills | 0–350 ms | background + border → teal-60, ease-out |
| store icon out | 0–200 ms | opacity → 0, scale → .6 |
| check in | 150–550 ms | BiCheck 48px white, scale .3→1 cubic-bezier(.34,1.56,.64,1), opacity in 200 ms |
| dots | 250–950 ms | 8 dots every 45° fly from the centre 0→64px and fade out, ease-out. Odd: Vivid Pink/900 8px, even: teal-60 6px |
| texts | 0–350 ms | old text fades out 6px up (250 ms), new fades in from 6px below (250 ms, delay 100 ms); same height |

- Files: `plan-check.css`, `plan-check.js`.
- Use: `planCheckMarkup()` → insert → `markDone(pc)` when the plan is confirmed. Switch the class, don't re-render.
- Show "Plan activated" ~1.5–2 s, then go to Store type automatically.
- Show "Checking" only while the request is really running — no fake steps.
- Reduced motion: no spin, no dots, instant swap.

Colours are CSS variables at the top of `plan-check.css` (`--teal-60`, `--gray-200`, `--onyx-300`, `--white`,
`--pink-900`) — map them to your tokens.
