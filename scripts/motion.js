export function initMotion(reducedMotion) {
  const targets = [...document.querySelectorAll("[data-reveal]")];
  let observer;

  function reveal(target) {
    if (!target.classList.contains("waiting")) return;
    target.classList.remove("waiting");
    if (!reducedMotion.matches) target.classList.add("entering");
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
      if (target.getBoundingClientRect().top >= window.innerHeight) {
        target.classList.add("waiting");
        observer.observe(target);
      }
    }
  }

  document.addEventListener("focusin", event => {
    const target = event.target.closest("[data-reveal].waiting");
    if (target) reveal(target);
  });
  reducedMotion.addEventListener("change", bindReveals);
  bindReveals();

  const hero = document.querySelector(".hero");
  const photo = hero.querySelector(".hero-photo");
  const parallax = matchMedia("(min-width: 881px) and (prefers-reduced-motion: no-preference)");
  let frame = 0;

  function updateParallax() {
    frame = 0;
    const offset = parallax.matches && window.scrollY < hero.offsetHeight
      ? Math.min(28, Math.max(0, window.scrollY * .065))
      : 0;
    photo.style.setProperty("--photo-shift", offset.toFixed(2) + "px");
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
