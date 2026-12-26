const motion = matchMedia("(prefers-reduced-motion: reduce)");
let paused = false;
function sync() {
  if (!$(".motion")) return;
  $(".motion").hidden = motion.matches;
  document.body.classList.toggle("paused", paused);
  $(".motion").textContent = paused
    ? $(".motion").dataset.play
    : $(".motion").dataset.pause;
}
function setupMotion() {
  paused = read("pause") === "1";
  motion.addEventListener("change", sync);
  sync();
  if ($(".opening") && "IntersectionObserver" in window) {
    const opening = $(".opening");
    new IntersectionObserver(([e]) =>
      opening.classList.toggle("offscreen", !e.isIntersecting),
    ).observe(opening);
  }
}
