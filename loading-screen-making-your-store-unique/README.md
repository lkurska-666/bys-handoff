# Loading screen: "Making your store unique"

The step that customizes the store no longer waits for a click: the build starts by itself and this screen
shows until the store is ready, then the AutoDS step appears. Plain HTML, CSS and JS, no libraries.

**See it:** download the folder and open `index.html` in a browser. The buttons at the bottom switch between
1728, 1200, 768 and 390 and show the error.

| File | What |
| --- | --- |
| `index.html` | preview page only, not for production |
| `screen.html` | the loading screen itself |
| `styles.css` | styles, desktop to mobile |
| `loading-screen.js` | timeline, dot wave and the `LoadingScreen` functions you call |
| `loader-engine.js` | the clock that moves the parts |
| `images/` | banner and product pictures on the cards, screenshots of the AutoDS step |

## Connect it to the real build

```js
LoadingScreen.start();                      // when the build starts
LoadingScreen.finish();                     // when the store is really ready
LoadingScreen.fail();                       // when the build did not finish
LoadingScreen.onRetry = () => { /* restart the build */ };
LoadingScreen.onDone  = () => { /* transition is over, go to the AutoDS step */ };
```

Delete the block marked `DEMO ONLY` at the end of `loading-screen.js`: it only fakes the build.
The demo runs for 12 s, from opening to the moment the loader leaves. In the product the length follows your real `finish()` call.
Other timings: `screen.html#ready=0` (ready at once), `screen.html#ready=30` (slow), `screen.html#fail=6` (fails after 6 s). Reload the page after you change the part after `#`.
Still states: `screen.html#state=1` to `6`, `ready`, `failed`.

## Behaviour

| State | What happens |
| --- | --- |
| Steps 1-5 | 1.8 s each, by timer |
| Finishing up | starts at 9 s and holds until `finish()`, with a soft dot wave every 3 s |
| Ready early | remaining cards come at about 1 s each (not 1.8 s), no step is skipped. All the steps together never take less than 6 s, even if the store is ready at once |
| Failed | the title, subtitle, cards and dot wave fade out; "We couldn't finish your store", "This usually resolves on a second attempt." and "Try again" fade in at the same place. "Try again" starts the steps from the beginning |
| `prefers-reduced-motion` | fades only, no waves |

## Motion

| Element | Values |
| --- | --- |
| Older cards move down | 76 px, 0.65 s, ease-out |
| New card | starts 0.28 s later, opacity 0 to 1, scale 0.97 to 1, 0.65 s, ease-out |
| Icon to check | old icon blurs out 0.35 s, check blurs in 0.45 s, blur up to 6 px |
| Exit | 1.15 s after ready: opacity to 0, scale to 0.97, 0.4 s, ease-out |
| Next page | 1.45 s after ready: opacity 0 to 1, scale 0.97 to 1, 0.75 s, ease-out |

Ease-out is quartic, close to `cubic-bezier(0.25, 1, 0.5, 1)`; the exit and the icon colours use values in `loading-screen.js`.

## Visual values

- Card: 468 x 68, radius 20, gap 8, border `rgba(0,0,0,.1)`, inner offset 12 to the icon
- Active card `#FFFFFF` with text `#000000`; finished card `#F9FAFB` with text `#747474`
- Icon tile: 44 x 44, radius 12, `#009A7B`, white icon
- Card text 16/28 medium at every size
- Title 30/36 semibold at y 158, subtitle 16/28 `#595959` at y 202, cards from y 270 (768 and wider)
- Under 768: title 24/32 medium in one line at y 120 (56 under the header), title and subtitle left-aligned, subtitle at y 160, cards from y 248 (up to 32 px higher on screens shorter than 712 px, so all six cards fit; the error text is always at y 120) with 16 px side margins, one product photo, smaller toggle, full-width "Try again"
- Under 390: the toggle and the product photo are hidden so the 16 px text fits (not drawn in Figma)
- Figma is the source of truth: Funnel branch `LznbWiY26Yq6nsZrk2Z5iL`, section `12565:721`

## To confirm

- The error says "This usually resolves on a second attempt." Please confirm that a second attempt usually helps; if not, tell the designer and the text will change

## Not included

- The AutoDS step is a visual copy so the transition can be seen: its buttons do nothing and its screenshots are cut from the mockup. Use the real page and original images
- Poppins loads from Google Fonts
