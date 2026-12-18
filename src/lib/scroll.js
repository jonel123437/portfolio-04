let lenis = null;

export const setLenis = (instance) => {
  lenis = instance;
};

// Jumps go through Lenis so the two scrollers never fight; instant by default so pinned animations are skipped.
export function scrollToY(y, { smooth = false } = {}) {
  const top = Math.max(0, y);
  if (lenis) {
    lenis.scrollTo(
      top,
      smooth ? { duration: 1.2 } : { immediate: true, force: true },
    );
  } else {
    window.scrollTo({ top, behavior: smooth ? "smooth" : "auto" });
  }
}

export function scrollToSection(id) {
  if (id === "#hero") {
    scrollToY(0);
    return;
  }
  const el = document.querySelector(id);
  if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - 70);
}
