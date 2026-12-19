import { listCompletedEvents } from "./events.js";
import { escapeHTML, fmtDate, statusPill } from "./ui.js";

const FIRST = 6;

const rowHTML = (e) => `
  <div class="list-row">
    <div class="list-row-main">
      <div class="list-row-title">${escapeHTML(e.eventName)}</div>
      <div class="list-row-sub">${[e.brand, fmtDate(e.date), e.location].filter(Boolean).map(escapeHTML).join(" · ")}</div>
    </div>
    <div class="list-row-side">
      ${statusPill("completed")}
      ${e.positionsFilled ? `<span>${Number(e.positionsFilled)} ${e.positionsFilled === 1 ? "promoter" : "promoters"}</span>` : ""}
    </div>
  </div>`;

/** Every finished event on the site, so new accounts can see past work too.
 *  The section stays hidden if there are none or they can't be loaded. */
export async function mountCompletedEvents(host, section) {
  const events = await listCompletedEvents().catch(() => []);
  if (!events.length) return;
  const render = (list) => {
    host.innerHTML = `<div class="list">${list.map(rowHTML).join("")}</div>
      ${list.length < events.length ? `<button type="button" class="btn btn-secondary btn-sm mt-16">Show all ${events.length}</button>` : ""}`;
    host.querySelector("button")?.addEventListener("click", () => render(events));
  };
  render(events.slice(0, FIRST));
  section.classList.remove("hidden");
}
