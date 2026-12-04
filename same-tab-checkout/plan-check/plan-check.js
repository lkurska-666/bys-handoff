/* Plan-check mark: one markup for both phases. Switch to "Plan activated" with markDone(),
   never by re-rendering — the transition lives on the .is-done class. */

// BYS Design Library · react-icons/bi/BiStore
const STORE = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.148 2.971A2.008 2.008 0 0 0 17.434 2H6.566c-.698 0-1.355.372-1.714.971L2.143 7.485A.995.995 0 0 0 2 8a3.97 3.97 0 0 0 1 2.618V19c0 1.103.897 2 2 2h14c1.103 0 2-.897 2-2v-8.382A3.97 3.97 0 0 0 22 8a.995.995 0 0 0-.143-.515l-2.709-4.514zm.836 5.28A2.003 2.003 0 0 1 18 10c-1.103 0-2-.897-2-2 0-.068-.025-.128-.039-.192l.02-.004L15.22 4h2.214l2.55 4.251zM10.819 4h2.361l.813 4.065C13.958 9.137 13.08 10 12 10s-1.958-.863-1.993-1.935L10.819 4zM6.566 4H8.78l-.76 3.804.02.004C8.025 7.872 8 7.932 8 8c0 1.103-.897 2-2 2a2.003 2.003 0 0 1-1.984-1.749L6.566 4zM10 19v-3h4v3h-4zm6 0v-3c0-1.103-.897-2-2-2h-4c-1.103 0-2 .897-2 2v3H5v-7.142c.321.083.652.142 1 .142a3.99 3.99 0 0 0 3-1.357c.733.832 1.807 1.357 3 1.357s2.267-.525 3-1.357A3.99 3.99 0 0 0 18 12c.348 0 .679-.059 1-.142V19h-3z"></path></svg>`;
// BYS Design Library · react-icons/bi/BiCheck (same icon as in Figma)
const CHECK = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m10 15.586-3.293-3.293-1.414 1.414L10 18.414l9.707-9.707-1.414-1.414z"></path></svg>`;

export function planCheckMarkup({
  checking = { title: "Checking your plan…", body: "This takes a few seconds" },
  done = { title: "Plan activated", body: "Taking you to the next step…" },
} = {}) {
  return `
  <div class="pc">
    <div class="pc-mark" role="status" aria-label="${checking.title}">
      <span class="pc-ring"></span>
      <span class="pc-icon pc-icon--wait">${STORE}</span>
      <span class="pc-icon pc-icon--ok">${CHECK}</span>
      <span class="pc-burst">${"<i></i>".repeat(8)}</span>
    </div>
    <div class="pc-text">
      <div class="pc-swap pc-swap--wait"><h2 class="pc-title">${checking.title}</h2><p class="pc-body">${checking.body}</p></div>
      <div class="pc-swap pc-swap--ok"><h2 class="pc-title">${done.title}</h2><p class="pc-body">${done.body}</p></div>
    </div>
  </div>`;
}

/** Call when the real plan-status request says the plan is active.
    Keep "Plan activated" on screen ~1.5–2 s, then go to the next step (Store type). */
export function markDone(pc, label = "Plan activated") {
  pc.classList.add("is-done");
  pc.querySelector(".pc-mark").setAttribute("aria-label", label);
}

/** Back to "Checking" (e.g. a new check). */
export function markChecking(pc, label = "Checking your plan…") {
  pc.classList.remove("is-done");
  pc.querySelector(".pc-mark").setAttribute("aria-label", label);
}
