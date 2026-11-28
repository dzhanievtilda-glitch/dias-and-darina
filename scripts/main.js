import { initMotion } from "./motion.js";
import { initPlayer } from "./player.js";
import { getMusicFile } from "./settings.js";

function initCountdown() {
  const event = document.querySelector("#event-start");
  const timer = document.querySelector("#countdown");
  const block = timer.closest(".countdown");
  const value = timer.querySelector(".countdown-value");
  const startsAt = Date.parse(event.dateTime);
  if (!Number.isFinite(startsAt) || !value) return;

  const formatters = ["day", "hour", "minute"].map(unit => new Intl.NumberFormat("ru", {
    style: "unit", unit, unitDisplay: "long"
  }));
  let lastMinute;

  function render() {
    const remainingMs = startsAt - Date.now();
    if (remainingMs <= 0) {
      block.classList.add("is-ended");
      block.querySelector("dt").textContent = "Событие";
      timer.removeAttribute("aria-label");
      timer.textContent = "Торжество началось";
      return false;
    }

    const totalMinutes = Math.floor(remainingMs / 60000);
    if (totalMinutes === lastMinute) return true;
    lastMinute = totalMinutes;

    const parts = [
      Math.floor(totalMinutes / 1440),
      Math.floor(totalMinutes / 60) % 24,
      totalMinutes % 60
    ];
    value.textContent = parts.map(part => String(part).padStart(2, "0")).join(":");
    timer.setAttribute("aria-label", parts.map((value, index) => formatters[index].format(value)).join(", "));
    return true;
  }

  const isUpcoming = render();
  block.hidden = false;
  if (isUpcoming) {
    const clock = setInterval(() => {
      if (!render()) clearInterval(clock);
    }, 1000);
  }
}

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

initCountdown();
initMotion(reducedMotion);
initPlayer(getMusicFile(document.documentElement.dataset.track));
