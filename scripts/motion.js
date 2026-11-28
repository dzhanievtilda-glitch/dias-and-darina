export function initMotion(reducedMotion) {
  const targets = [...document.querySelectorAll("[data-reveal]")];
  const seen = new WeakSet();
  let observer;

  function reveal(target, animate = true) {
    const wasWaiting = target.classList.contains("waiting");
    seen.add(target);
    target.classList.remove("waiting");
    if (animate && wasWaiting && !reducedMotion.matches) target.classList.add("entering");
    else if (!animate) target.classList.remove("entering");
    observer?.unobserve(target);
  }

  function bindReveals() {
    observer?.disconnect();
    targets.forEach(target => target.classList.remove("waiting", "entering"));
    if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

    observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) reveal(target);
      }
    }, { rootMargin: "0px 0px -4% 0px" });

    for (const target of targets) {
      if (seen.has(target)) continue;
      if (target.getBoundingClientRect().top >= window.innerHeight) {
        target.classList.add("waiting");
        observer.observe(target);
      } else {
        seen.add(target);
      }
    }
  }

  document.addEventListener("focusin", event => {
    const target = event.target.closest("[data-reveal]");
    if (target) reveal(target, false);
  });
  reducedMotion.addEventListener("change", bindReveals);
  bindReveals();

  const hero = document.querySelector(".hero");
  const photo = hero.querySelector(".hero-photo");
  const parallax = matchMedia("(min-width: 881px) and (prefers-reduced-motion: no-preference)");
  let frame = 0;
  let previousShift;

  function updateParallax() {
    frame = 0;
    const offset = parallax.matches && window.scrollY < hero.offsetHeight
      ? Math.min(28, Math.max(0, window.scrollY * .065))
      : 0;
    const shift = offset.toFixed(1);
    if (shift === previousShift) return;
    previousShift = shift;
    photo.style.setProperty("--photo-shift", shift + "px");
  }

  function onScroll() {
    if (!frame) frame = requestAnimationFrame(updateParallax);
  }

  function bindParallax() {
    window.removeEventListener("scroll", onScroll);
    if (parallax.matches) window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  parallax.addEventListener("change", bindParallax);
  bindParallax();
}
