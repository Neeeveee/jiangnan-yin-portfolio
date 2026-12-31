// He Said It's Clean: a small demo of how the three values, and Finn's face, respond to each choice.
(() => {
  const root = document.querySelector("[data-clean-play]");
  if (!root) return;
  const MAX = 10;
  const buttons = [...root.querySelectorAll("[data-act]")];
  let state;

  const render = (note) => {
    ["anxiety", "cleanliness", "health"].forEach((key) => {
      root.querySelector(`[data-bar="${key}"]`).style.setProperty("--v", state[key] / MAX);
      root.querySelector(`[data-num="${key}"]`).textContent = state[key];
    });
    const look = state.health >= 4 ? 0 : state.health >= 2 ? 1 : state.health > 0 ? 2 : 3;
    root.querySelectorAll("[data-face]").forEach((el) => { el.hidden = Number(el.dataset.face) !== look; });
    root.querySelector("[data-day]").textContent = state.day;
    root.querySelectorAll("[data-note]").forEach((el) => { el.hidden = el.dataset.note !== note; });
    const over = state.health <= 0;
    buttons.forEach((button) => {
      const act = button.dataset.act;
      button.disabled = act !== "reset" && (over || (act === "meditate" && state.meditated));
    });
  };

  const change = (key, amount) => { state[key] = Math.min(MAX, Math.max(0, state[key] + amount)); };
  const reset = () => { state = { day: 1, anxiety: 5, cleanliness: 5, health: 5, streak: 0, meditated: false }; };

  root.addEventListener("click", (event) => {
    const act = event.target.closest("[data-act]")?.dataset.act;
    if (!act) return;
    let note = act;
    if (act === "reset") {
      reset();
      note = "start";
    } else if (act === "clean") {
      state.streak += 1;
      const tooMuch = state.streak >= 3;
      change("anxiety", -1);
      change("cleanliness", 2);
      change("health", tooMuch ? -2 : -1);
      if (tooMuch) note = "over";
    } else if (act === "skip") {
      state.streak = 0;
      change("anxiety", 1);
      change("cleanliness", -1);
      change("health", 1);
    } else {
      change("anxiety", -2);
      change("health", 0.5);
      state.meditated = true;
    }
    if (state.health <= 0) note = "end";
    else if (act === "clean" || act === "skip") {
      state.day += 1;
      state.meditated = false;
    }
    render(note);
  });

  reset();
  render("start");
})();

// The mirror: one face, aged by a slider.
(() => {
  const root = document.querySelector("[data-clean-aging]");
  root?.querySelector("input").addEventListener("input", (event) => { root.querySelector("[data-at]").dataset.at = event.target.value; });
})();

// Drawings and charts wait until they are on screen, then draw themselves once.
(() => {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const watch = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.remove("is-waiting");
    watch.unobserve(entry.target);
  }), { rootMargin: "0px 0px -18% 0px" });
  document.querySelectorAll("[data-draw]").forEach((el) => { el.classList.add("is-waiting"); watch.observe(el); });
})();
