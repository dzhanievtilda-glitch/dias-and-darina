export function initPlayer(file) {
  const player = document.querySelector(".music");
  const button = player.querySelector("button");
  const status = player.querySelector(".music-status");
  const audio = player.querySelector("audio");
  let requested = false;
  let attempt = 0;
  let isStarting = false;
  let statusTimeout;

  function update(state, message = "") {
    player.dataset.state = state;
    button.setAttribute("aria-pressed", String(state === "playing"));
    const label = {
      playing: "Поставить музыку на паузу",
      loading: "Отменить запуск музыки",
      paused: "Включить музыку"
    };
    button.setAttribute("aria-label", label[state]);
    status.textContent = message;
    clearTimeout(statusTimeout);
    if (message && state !== "loading") {
      statusTimeout = setTimeout(() => { status.textContent = ""; }, 4500);
    }
  }

  function showFailure() {
    if (!requested) return;
    requested = false;
    update("paused", "Музыку не удалось запустить");
  }

  function clearInteractionFallback() {
    document.removeEventListener("click", onFirstInteraction);
    document.removeEventListener("keydown", onFirstInteraction);
  }

  function onFirstInteraction(event) {
    if (!event.isTrusted || button.contains(event.target)) return;
    if (event.type === "keydown" && (event.ctrlKey || event.altKey || event.metaKey || event.key === "Escape")) return;
    void startPlayback();
  }

  async function startPlayback(automatic = false) {
    clearInteractionFallback();
    const currentAttempt = ++attempt;
    requested = true;
    isStarting = true;
    update("loading");
    if (!audio.getAttribute("src")) audio.src = file;
    else if (audio.error) audio.load();

    try {
      await audio.play();
    } catch {
      if (currentAttempt !== attempt || !requested) return;
      if (automatic) {
        requested = false;
        audio.pause();
        update("paused");
        document.addEventListener("click", onFirstInteraction);
        document.addEventListener("keydown", onFirstInteraction);
      } else {
        showFailure();
      }
    } finally {
      if (currentAttempt === attempt) isStarting = false;
    }
  }

  audio.addEventListener("playing", () => {
    if (requested) update("playing");
    else audio.pause();
  });
  audio.addEventListener("waiting", () => {
    if (requested) update("loading");
  });
  audio.addEventListener("pause", () => {
    if (!audio.paused) return;
    requested = false;
    update("paused");
  });
  audio.addEventListener("error", () => {
    if (!isStarting) showFailure();
  });

  button.addEventListener("click", () => {
    if (!file) {
      update("paused", "Музыка пока не добавлена");
      return;
    }

    if (requested || !audio.paused) {
      attempt++;
      requested = false;
      isStarting = false;
      clearInteractionFallback();
      audio.pause();
      update("paused");
      return;
    }

    void startPlayback();
  });

  player.hidden = false;
  if (file) void startPlayback(true);
  else update("paused");
}
