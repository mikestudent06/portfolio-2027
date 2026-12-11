/**
 * Scroll to a home section. Long jumps across the 3D scroll track would scrub the
 * whole animation, so they "teleport" behind a short veil instead.
 */
export function scrollToSection(id: string, reduceMotion: boolean) {
  const el = id === "accueil" ? null : document.getElementById(id);
  if (id !== "accueil" && !el) return;
  const top = el ? el.getBoundingClientRect().top + scrollY : 0;
  const far = Math.abs(top - scrollY) > innerHeight * 2.5;
  const hash = id === "accueil" ? location.pathname : `#${id}`;
  history.replaceState(null, "", hash);

  const jumped = () => window.dispatchEvent(new Event("mm:jumped"));
  if (!far || reduceMotion) {
    scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    // Smooth scrolls fire scroll events (and so triggers) on the way; this is a safety net.
    setTimeout(jumped, reduceMotion ? 0 : 900);
    return;
  }
  const html = document.documentElement;
  html.classList.add("warp");
  setTimeout(() => {
    scrollTo({ top, behavior: "auto" });
    requestAnimationFrame(jumped);
    // Inside the 3D track the scene needs a moment to catch up with the jump.
    setTimeout(() => html.classList.remove("warp"), id === "accueil" ? 650 : 120);
  }, 280);
}
