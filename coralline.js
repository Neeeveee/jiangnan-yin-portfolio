// Coralline case study: the take-apart product view and the prototype timeline.
// Without JavaScript the product stays open and the timeline still scrolls.
(() => {
  const explode = document.querySelector("[data-explode]");
  if (explode) {
    const stage = explode.querySelector(".coralline-explode__stage");
    const unit = explode.querySelector(".coralline-explode__unit");
    const toggle = explode.querySelector(".coralline-explode__toggle");
    const setOpen = (open) => {
      explode.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    // Leader lines are drawn from each part to its label, so they need the stage width.
    new ResizeObserver(([entry]) => stage.style.setProperty("--stage", `${entry.contentRect.width}px`)).observe(stage);
    explode.classList.add("is-ready");
    toggle.hidden = false;
    setOpen(false);
    const flip = () => {
      const open = !explode.classList.contains("is-open");
      setOpen(open);
      // Opening should never leave parts of the view below the fold.
      const box = stage.getBoundingClientRect();
      if (open && (box.top < 0 || box.bottom > window.innerHeight)) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        stage.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      }
    };
    toggle.addEventListener("click", flip);
    unit.addEventListener("click", flip);
  }

  // 3D model: the library and the model load only when the viewer is close to the screen.
  const viewer = document.querySelector("[data-viewer]");
  if (viewer && "IntersectionObserver" in window) {
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      // If anything fails to load, the still picture stays in place.
      const load = (src) => new Promise((resolve, reject) => {
        document.head.append(Object.assign(document.createElement("script"), { src, onload: resolve, onerror: reject }));
      });
      Promise.all([load("3d/coralline/model.js?v=20261228-copy1"), load("3d/coralline/viewer.js?v=20261228-copy1")])
        .then(() => window.startCorallineViewer(viewer))
        .catch((error) => console.warn("3D model not available:", error));
    }, { rootMargin: "600px" });
    near.observe(viewer);
  }

  // Restroom display: one state drives the alert, the readings and the filter steps.
  const app = document.querySelector("[data-app]");
  if (app) {
    const $ = (selector) => app.querySelector(selector);
    const press = (selector, active) => app.querySelectorAll(selector).forEach((el) => el.setAttribute("aria-pressed", String(el === active)));
    const moments = $(".coralline-app__moments");
    const bars = [...app.querySelectorAll(".coralline-dash__chart li")];
    let clearing = 0;

    const setReading = (value) => {
      const last = bars[bars.length - 1];
      last.style.setProperty("--v", value);
      last.classList.toggle("is-high", value > 40);
    };

    const setState = (state) => {
      clearInterval(clearing);
      app.dataset.state = state;
      app.querySelectorAll("[data-show]").forEach((el) => {
        el.hidden = !el.dataset.show.split(" ").includes(state);
      });
      const moment = state.startsWith("step") || state === "filterdone" ? "filter" : state === "waterdone" ? "water" : state === "boost" ? "fine" : state;
      press("[data-moment]", $(`[data-moment="${moment}"]`));
      let reading = state === "odor" ? 56 : 14;
      setReading(reading);
      if (state !== "odor") return;
      // The fan keeps running until the reading drops below 20, as in the Arduino code.
      clearing = setInterval(() => {
        reading -= 1;
        if (reading < 20) setState("fine");
        else setReading(reading);
      }, 350);
    };

    const clock = (date) => `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
    const tick = () => {
      const now = new Date();
      $("[data-clock]").textContent = clock(now);
      bars.forEach((bar, i) => { bar.querySelector("span").textContent = (now.getHours() - bars.length + 1 + i + 24) % 24; });
    };
    tick();
    setInterval(tick, 15000);
    $("[data-cleaned]").textContent = clock(new Date(Date.now() - 70 * 60000));

    app.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const { moment, go } = button.dataset;
      if (moment) setState(moment);
      if (go) {
        setState(go);
        // The pressed button is gone now, so keep keyboard focus on the display.
        $(".coralline-dash__view:not([hidden]) button")?.focus({ preventScroll: true });
      }
      if ("clean" in button.dataset) $("[data-cleaned]").textContent = clock(new Date());
    });
    moments.hidden = false;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Air lines: nearly flat while the air is fine, moving while the fan runs.
    const air = $(".coralline-dash__air");
    const lines = Array.from({ length: 13 }, () => air.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path")));
    let amp = 5, phase = 0, last = 0, frame = 0;
    const draw = (time) => {
      const running = ["odor", "boost"].includes(app.dataset.state);
      const dt = Math.min(50, time - last || 16);
      last = time;
      amp += ((running ? 30 : 5) - amp) * Math.min(1, dt / 500);
      phase += dt * (running ? 0.0022 : 0.0005);
      lines.forEach((line, i) => {
        let d = "";
        for (let x = 0; x <= 300; x += 15) {
          const y = 24 + i * 21 + Math.sin(x / 48 - phase + i * 0.22) * amp;
          d += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`;
        }
        line.setAttribute("d", d);
      });
      if (!reduce) frame = requestAnimationFrame(draw);
    };
    draw(0);
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !reduce) frame = requestAnimationFrame(draw);
    }).observe(air);
  }

  // Home app: one phone holds every screen. Only this phone reacts; the overview below stays still.
  const phone = document.querySelector("[data-phone]");
  if (phone) {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stage = phone.querySelector(".coralline-phone__stage");
    const tabs = ["air", "light", "care", "parts"];
    const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
    const view = (name) => phone.querySelector(`[data-view="${name}"]`);
    const depth = (name) => (tabs.includes(name) ? 0 : 1);
    const base = (name) => name.split("-")[0];
    let current = "air";
    let settle = () => {};

    // Where an object-fit: contain picture is really drawn, relative to the stage.
    const drawn = (img) => {
      const box = img.getBoundingClientRect();
      const origin = stage.getBoundingClientRect();
      const scale = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
      const width = img.naturalWidth * scale;
      const height = img.naturalHeight * scale;
      return { x: box.left - origin.left + (box.width - width) / 2, y: box.top - origin.top + (box.height - height) / 2, width, height };
    };

    const growBars = (root) => root.querySelectorAll(".coralline-phone__bar").forEach((bar) => {
      bar.animate([{ width: "0%" }, {}], { duration: 900, delay: 180, easing: ease, fill: "backwards", pseudoElement: "::before" });
    });

    const open = (name, { focus = false, thumb = null } = {}) => {
      if (name === current) return;
      settle();
      const from = view(current);
      const to = view(name);
      const last = current;
      current = name;
      to.hidden = false;
      phone.querySelectorAll(".coralline-phone__nav button").forEach((button) => {
        button.toggleAttribute("aria-current", button.dataset.to === to.dataset.tab);
        if (button.hasAttribute("aria-current")) button.setAttribute("aria-current", "page");
      });
      if (still.matches || !to.animate) {
        from.hidden = true;
        if (focus) to.querySelector("h4").focus({ preventScroll: true });
        return;
      }

      const swap = depth(last) && depth(name) && base(last) === base(name) && last.includes("-") && name.includes("-");
      const back = depth(name) < depth(last) && to.dataset.tab === from.dataset.tab;
      const push = depth(name) > depth(last) || (depth(last) && depth(name) && !swap);
      const sign = back || (!push && tabs.indexOf(to.dataset.tab) < tabs.indexOf(from.dataset.tab)) ? -1 : 1;

      // The tapped part travels from the list to its own page, and home again.
      const start = from.querySelector(".coralline-phone__pic") || thumb;
      const end = to.querySelector(".coralline-phone__pic") || (back && to.querySelector(`[data-to^="${base(last)}"] img`));
      const shared = start && end && start.naturalWidth && start.getAttribute("src") === end.getAttribute("src");
      const running = [];
      const run = (el, frames, options) => running.push(el.animate(frames, { duration: 480, easing: ease, fill: "both", ...options }));
      let flying = null;
      if (shared) {
        const a = drawn(start);
        const b = drawn(end);
        flying = end.cloneNode();
        flying.className = "coralline-phone__flying";
        flying.alt = "";
        flying.style.cssText = `width: ${b.width}px; height: ${b.height}px`;
        stage.append(flying);
        start.style.visibility = end.style.visibility = "hidden";
        run(flying, [{ transform: `translate(${a.x}px, ${a.y}px) scale(${a.width / b.width})` }, { transform: `translate(${b.x}px, ${b.y}px)` }], { duration: 560 });
      }

      from.inert = true;
      from.style.zIndex = back ? 2 : 1;
      to.style.zIndex = back ? 1 : 2;
      if (swap) {
        run(to, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
        const pill = name.endsWith("buy") ? ["translateX(0)", "translateX(100%)"] : ["translateX(100%)", "translateX(0)"];
        run(to.querySelector(".coralline-phone__modes"), pill.map((transform) => ({ transform })), { pseudoElement: "::before" });
      } else if (back || push) {
        run(back ? from : to, back ? [{ transform: "none" }, { transform: "translateX(100%)" }] : [{ transform: "translateX(100%)" }, { transform: "none" }]);
        run(back ? to : from, back ? [{ transform: "translateX(-28%)", opacity: 0.4 }, { transform: "none", opacity: 1 }] : [{ transform: "none", opacity: 1 }, { transform: "translateX(-28%)", opacity: 0.4 }]);
      } else {
        run(from, [{ transform: "none" }, { transform: `translateX(${-100 * sign}%)` }]);
        run(to, [{ transform: `translateX(${100 * sign}%)` }, { transform: "none" }]);
      }
      if (!back && !swap) {
        [...to.children].forEach((child, i) => run(child, [{ transform: `translateX(${18 * (i + 1) * sign}px)` }, { transform: "none" }], { duration: 480 + i * 30 }));
      }
      growBars(to);

      let settled = false;
      settle = () => {
        if (settled) return;
        settled = true;
        running.forEach((animation) => animation.cancel());
        flying?.remove();
        if (shared) start.style.visibility = end.style.visibility = "";
        from.hidden = true;
        from.inert = false;
        from.style.zIndex = to.style.zIndex = "";
      };
      const done = settle;
      Promise.all(running.map((animation) => animation.finished)).then(done, () => {});
      if (focus) to.querySelector("h4").focus({ preventScroll: true });
    };

    const water = () => {
      const img = view(current).querySelector('img[src*="part-soil"]');
      if (!img) return;
      const box = drawn(img);
      for (let i = 0; i < 6; i += 1) {
        const drop = document.createElement("span");
        drop.className = "coralline-phone__drop";
        drop.style.left = `${box.x + box.width * (0.2 + 0.12 * i)}px`;
        drop.style.top = `${box.y}px`;
        stage.append(drop);
        drop.animate([{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, offset: 0.25 }, { opacity: 0, transform: `translateY(${box.height * 0.32}px)` }], { duration: 620, delay: (i * 130) % 400, easing: "ease-in" }).finished.then(() => drop.remove(), () => drop.remove());
      }
      img.animate([0, 0, -3, 2.5, -1.5, 0].map((angle) => ({ transform: `rotate(${angle}deg)`, transformOrigin: "50% 100%" })), { duration: 1300, easing: "ease-in-out" });
    };

    // The used core lifts out, then the new one drops in.
    const change = () => view(current).querySelector(".coralline-phone__pic")?.animate([
      { transform: "none", opacity: 1, easing: "ease-in" },
      { transform: "translateY(-45%)", opacity: 0, offset: 0.4 },
      { transform: "translateY(-45%)", opacity: 0, offset: 0.5, easing: ease },
      { transform: "none", opacity: 1 },
    ], { duration: 1000 });

    const setDone = (action, done) => {
      // Each action has a before and an after text, shown wherever it applies.
      phone.querySelectorAll(`[data-${action}]`).forEach((el) => {
        el.hidden = (el.getAttribute(`data-${action}`) === "1") !== done;
        if (!el.hidden && !still.matches) el.animate([{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: ease });
      });
      if (action === "changed") phone.querySelectorAll("[data-life]").forEach((el) => el.style.setProperty("--v", done ? 100 : 73));
    };

    let counting = 0;
    const setMode = (mode) => {
      phone.dataset.mode = mode;
      const out = phone.querySelector("[data-home-reading]");
      const goal = mode === "boost" ? 6 : 12;
      clearInterval(counting);
      counting = setInterval(() => {
        const value = Number(out.textContent);
        if (value === goal) clearInterval(counting);
        else out.textContent = value + Math.sign(goal - value);
      }, 260);
    };

    phone.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button || button.dataset.busy) return;
      const { to, do: action, light } = button.dataset;
      if (to) return open(to, { focus: true, thumb: button.querySelector("img") });
      if (action) {
        const done = button.querySelector(`[data-${action}="1"]`).hidden;
        if (!still.matches && done && button.classList.contains("is-main")) {
          button.dataset.busy = "1";
          button.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 1100, easing: "ease-in-out", pseudoElement: "::after" }).finished.finally(() => {
            delete button.dataset.busy;
            setDone(action, true);
          });
          return;
        }
        setDone(action, done);
        if (done && !still.matches) ({ water, changed: change })[action]?.();
        return;
      }
      const group = [...button.parentElement.querySelectorAll("button")];
      group.forEach((el) => el.setAttribute("aria-pressed", String(el === button)));
      if (light) phone.style.setProperty("--light", light);
      if ("mode" in button.dataset) setMode(["auto", "sleep", "boost"][group.indexOf(button)]);
    });
    phone.querySelector("[data-level]").addEventListener("input", (event) => {
      phone.style.setProperty("--level", event.target.value / 100);
      phone.querySelector("[data-level-out]").textContent = `${event.target.value}%`;
    });
    document.querySelectorAll("[data-show-in-phone]").forEach((button) => button.addEventListener("click", () => {
      open(button.dataset.showInPhone);
      phone.scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" });
    }));

    // Overview: fit the board to the column, and draw each row of arrows as it comes into view.
    const flow = document.querySelector(".coralline-flow");
    const board = flow.querySelector(".coralline-flow__board");
    const narrow = window.matchMedia("(max-width: 768px)");
    new ResizeObserver(() => { board.style.zoom = narrow.matches ? "" : flow.clientWidth / 860; }).observe(flow);
    if (!still.matches) {
      const watcher = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("is-waiting");
        watcher.unobserve(entry.target);
      }), { threshold: 0.4 });
      flow.querySelectorAll(".coralline-flow__arrows g").forEach((row) => {
        row.classList.add("is-waiting");
        watcher.observe(row);
      });
    }
  }

  const timeline = document.querySelector("[data-timeline]");
  if (timeline) {
    const track = timeline.querySelector("ol");
    const controls = timeline.querySelector(".coralline-timeline__controls");
    const buttons = [...controls.querySelectorAll("button")];
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      controls.hidden = max < 2;
      buttons[0].disabled = track.scrollLeft < 2;
      buttons[1].disabled = track.scrollLeft > max - 2;
    };
    buttons.forEach((button) => button.addEventListener("click", () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
      const count = Math.max(1, Math.floor(track.clientWidth / step) - 1);
      track.scrollBy({ left: step * count * Number(button.dataset.step), behavior: reduce ? "auto" : "smooth" });
    }));
    track.addEventListener("scroll", update, { passive: true });
    new ResizeObserver(update).observe(track);
  }
})();
