/* Card deck «Fan» entrance — plays once when S4 opens.
   Do NOT replay it after "I've already activated my plan" (the re-check returns to the same S4). */

/** Markup: 4 <img class="deck-card"> inside <div class="deck">, left card first. */
export function deckMarkup(srcs, alt = "") {
  return `<div class="deck" aria-hidden="true">${srcs
    .map((src) => `<img class="deck-card" src="${src}" alt="${alt}">`)
    .join("")}</div>`;
}

/** Start the entrance. Waits until every image is decoded, then lets the animation run. */
export function playDeck(deck) {
  // restart cleanly if it was played before
  deck.classList.remove("deck--in", "deck--wait");
  void deck.offsetWidth;
  deck.classList.add("deck--in", "deck--wait");
  const imgs = [...deck.querySelectorAll("img")];
  return Promise.all(imgs.map((img) => img.decode().catch(() => {}))).then(() =>
    deck.classList.remove("deck--wait")
  );
}

/** SVG filter for the 1px card outline (Opacity/Black 5%) that follows the tilted card shape.
    Put it once in the page (e.g. at the end of <body>). */
export const CARD_EDGE_FILTER = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <filter id="card-edge" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="grow"/>
    <feFlood flood-color="#000" flood-opacity=".05"/>
    <feComposite in2="grow" operator="in" result="edge"/>
    <feMerge><feMergeNode in="edge"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</svg>`;
