/**
 * The router scrolls to the top after a search change, one frame after React commits.
 * Hold the previous position across that frame without locking the page afterwards.
 */

let holdUntil = 0;
let held = 0;

function apply() {
  if (performance.now() > holdUntil) return;
  if (Math.abs(window.scrollY - held) > 1) window.scrollTo({ top: held, left: 0, behavior: "instant" });
}

export function markScroll() {
  if (typeof window === "undefined") return;
  if (performance.now() < holdUntil) return;
  held = window.scrollY;
  holdUntil = performance.now() + 500;
  let frames = 0;
  const tick = () => {
    apply();
    frames += 1;
    if (frames < 10 && performance.now() < holdUntil) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function restoreScroll() {
  apply();
}

if (typeof window !== "undefined") {
  window.addEventListener(
    "scroll",
    () => {
      if (performance.now() < holdUntil) apply();
    },
    { passive: true },
  );
}
