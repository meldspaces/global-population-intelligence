/**
 * Hold the page still across a filter change.
 * The document keeps its height so the browser does not clamp scrollY.
 * A few frames correct the router's scroll-to-top. Touch scrolling is not locked.
 */

let holdUntil = 0;
let held = 0;
let releaseTimer = 0;

function apply() {
  if (performance.now() > holdUntil) return;
  if (Math.abs(window.scrollY - held) > 1) window.scrollTo({ top: held, left: 0, behavior: "instant" });
}

export function markScroll() {
  if (typeof window === "undefined") return;
  held = window.scrollY;
  const height = document.documentElement.scrollHeight;
  document.documentElement.style.minHeight = `${height}px`;
  holdUntil = performance.now() + 320;
  let frames = 0;
  const tick = () => {
    apply();
    frames += 1;
    if (frames < 3 && performance.now() < holdUntil) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  if (releaseTimer) window.clearTimeout(releaseTimer);
  releaseTimer = window.setTimeout(() => {
    const y = window.scrollY;
    document.documentElement.style.minHeight = "";
    const natural = document.documentElement.scrollHeight;
    if (y + 24 > natural) document.documentElement.style.minHeight = `${Math.ceil(y + window.innerHeight)}px`;
  }, 1200);
}

export function restoreScroll() {
  apply();
}
