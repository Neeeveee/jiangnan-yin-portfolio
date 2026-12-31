const i18n = window.PORTFOLIO_I18N;

if (i18n) {
  const storageKey = "portfolio-language";
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();
  const translatableAttributes = ["aria-label", "alt", "title", "content"];
  const languageHost = document.querySelector("[data-site-nav]") || document.querySelector(".detail-floating-nav");
  const languageButton = document.createElement("button");

  languageButton.className = "language-toggle";
  languageButton.type = "button";
  languageButton.setAttribute("aria-live", "polite");

  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || parent.closest("script, style, .language-toggle")) return NodeFilter.FILTER_REJECT;
      return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });

  while (walker.nextNode()) {
    const node = walker.currentNode;
    originalText.set(node, node.nodeValue);
    textNodes.push(node);
  }

  const attributeNodes = Array.from(document.querySelectorAll(translatableAttributes.map((name) => `[${name}]`).join(",")));
  attributeNodes.forEach((element) => {
    const values = {};
    translatableAttributes.forEach((name) => {
      if (element.hasAttribute(name)) values[name] = element.getAttribute(name);
    });
    originalAttributes.set(element, values);
  });

  const translateTextNode = (node, language) => {
    const source = originalText.get(node);
    const leading = source.match(/^\s*/)[0];
    const trailing = source.match(/\s*$/)[0];
    const content = source.trim().replace(/\s+/g, " ");
    node.nodeValue = `${leading}${i18n.translate(content, language)}${trailing}`;
  };

  const applyLanguage = (language) => {
    const nextLanguage = i18n.normalizeLanguage(language);
    document.documentElement.lang = nextLanguage === "zh" ? "zh-CN" : "en";
    document.body.dataset.language = nextLanguage;

    textNodes.forEach((node) => translateTextNode(node, nextLanguage));
    attributeNodes.forEach((element) => {
      const values = originalAttributes.get(element);
      Object.entries(values).forEach(([name, value]) => {
        element.setAttribute(name, i18n.translate(value, nextLanguage));
      });
    });

    languageButton.textContent = nextLanguage === "zh" ? "EN" : "中";
    languageButton.setAttribute(
      "aria-label",
      nextLanguage === "zh" ? "Switch to English" : "切换至中文"
    );
    languageButton.setAttribute("aria-pressed", String(nextLanguage === "zh"));
    try {
      localStorage.setItem(storageKey, nextLanguage);
    } catch (_) {
      // The language still works when storage is unavailable.
    }
  };

  if (languageHost) {
    languageHost.appendChild(languageButton);
    languageButton.addEventListener("click", () => {
      applyLanguage(document.body.dataset.language === "zh" ? "en" : "zh");
    });
  }

  let savedLanguage = "en";
  try {
    savedLanguage = localStorage.getItem(storageKey) || "en";
  } catch (_) {
    savedLanguage = "en";
  }
  applyLanguage(savedLanguage);
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0, rootMargin: "0px 0px -10% 0px" }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const progressBar = document.querySelector(".progress-bar");
const siteNav = document.querySelector("[data-site-nav], .detail-floating-nav");

if (progressBar) {
  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    progressBar.style.width = `${progress}%`;
  };

  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
}

if (siteNav) {
  const caseNav = document.querySelector('.bee-cue-anchor-nav, .pets-anchor-nav, .coralline-anchor-nav, .earmura-anchor-nav');
  let lastScroll = Math.max(0, window.scrollY);
  let direction = 0;
  let distance = 0;
  const setNavHidden = (hidden) => {
    siteNav.classList.toggle("is-scroll-hidden", hidden);
    document.body.classList.toggle("site-nav-hidden", hidden);
  };
  const measureNav = () => {
    document.body.style.setProperty("--site-nav-height", `${siteNav.offsetHeight}px`);
    if (caseNav) document.body.style.setProperty("--case-nav-height", `${caseNav.offsetHeight}px`);
  };
  const updateSiteNav = () => {
    // Clamp overscroll so touch-device bounce cannot reverse the direction.
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const scroll = Math.min(maxScroll, Math.max(0, window.scrollY));
    const delta = scroll - lastScroll;
    const nextDirection = Math.sign(delta);
    siteNav.classList.toggle("is-scrolled", scroll > 18);
    if (nextDirection && nextDirection !== direction) distance = 0;
    distance += Math.abs(delta);
    if (nextDirection) direction = nextDirection;
    if (scroll <= siteNav.offsetHeight || (siteNav.contains(document.activeElement) || caseNav?.contains(document.activeElement))) {
      setNavHidden(false);
      distance = 0;
    } else if (distance >= 10) {
      setNavHidden(direction > 0);
      distance = 0;
    }
    lastScroll = scroll;
  };

  measureNav();
  const navResizeObserver = new ResizeObserver(measureNav);
  navResizeObserver.observe(siteNav);
  if (caseNav) {
    navResizeObserver.observe(caseNav);
    caseNav.addEventListener("focusin", () => setNavHidden(false));
  }
  siteNav.addEventListener("focusin", () => setNavHidden(false));
  updateSiteNav();
  window.addEventListener("scroll", updateSiteNav, { passive: true });
}

// Project contents rail: keep the cover clear, then follow the reading position.
const caseStudyNav = document.querySelector(".case-study-nav");
if (caseStudyNav) {
  const toggle = document.querySelector(".case-study-nav-toggle");
  const hero = document.querySelector("main > #top");
  const entries = Array.from(caseStudyNav.querySelectorAll('a[href^="#"]'))
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(entry => entry.section);
  const narrow = window.matchMedia("(max-width: 1099px)");
  const footerText = document.querySelector(".project-footer :is(a, p, strong, span)");
  const setOpen = open => {
    document.body.classList.toggle("case-nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  let scheduled = false;
  const updateContents = () => {
    scheduled = false;
    const offset = (siteNav?.offsetHeight || 62) + 24;
    const pastHero = !hero || hero.getBoundingClientRect().bottom <= offset + 40;
    // On desktop the rail steps aside before it would sit on top of the footer text.
    const meetsFooter = !narrow.matches && footerText
      && footerText.getBoundingClientRect().top < caseStudyNav.getBoundingClientRect().bottom + 32;
    const visible = pastHero && !meetsFooter;
    document.body.classList.toggle("case-nav-visible", visible);
    if (!visible) setOpen(false);
    let active = null;
    for (const entry of entries) {
      if (entry.section.getBoundingClientRect().top <= offset + 40) active = entry;
    }
    for (const entry of entries) {
      if (entry === active) entry.link.setAttribute("aria-current", "location");
      else entry.link.removeAttribute("aria-current");
    }
  };
  const scheduleContents = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateContents);
    }
  };
  document.body.classList.add("case-nav-ready");
  toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("case-nav-open")));
  caseStudyNav.addEventListener("click", event => {
    if (event.target.closest("a") && narrow.matches) {
      setOpen(false);
      toggle.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && document.body.classList.contains("case-nav-open")) {
      setOpen(false);
      toggle.focus({ preventScroll: true });
    }
  });
  narrow.addEventListener("change", () => { setOpen(false); scheduleContents(); });
  window.addEventListener("scroll", scheduleContents, { passive: true });
  window.addEventListener("resize", scheduleContents);
  new ResizeObserver(scheduleContents).observe(document.querySelector("main"));
  updateContents();
}

const curtain = document.querySelector(".hero-curtain");

if (curtain) {
  const strands = Array.from(curtain.querySelectorAll(".curtain-item"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const states = strands.map((strand) => ({
    strand,
    angle: reduceMotion ? 0 : -0.09,
    velocity: 0,
    length: Number.parseFloat(getComputedStyle(strand).height) || 320,
    centerX: 0,
    topY: 0,
  }));
  const pointer = {
    active: false,
    x: 0,
    y: 0,
    previousX: 0,
    velocityX: 0,
  };
  let lastTime = performance.now();
  // Hold the rightward lean while the curtain lettering appears.
  let introHold = reduceMotion ? 0 : 1100;
  let frameId = 0;

  const drawStrand = (state) => {
    state.strand.style.setProperty("--angle", `${(state.angle * 180 / Math.PI).toFixed(3)}deg`);
  };

  const measureCurtain = () => {
    states.forEach((state) => {
      const rect = state.strand.getBoundingClientRect();
      state.length = rect.height || state.length;
      state.centerX = rect.left + rect.width / 2;
      state.topY = rect.top;
    });
  };

  const animateCurtain = (time) => {
    const frameTime = Math.min(32, time - lastTime);
    const elapsed = frameTime / 16.67;
    lastTime = time;
    if (introHold > 0) {
      introHold -= frameTime;
      frameId = requestAnimationFrame(animateCurtain);
      return;
    }

    states.forEach((state) => {
      const bobY = state.topY + state.length;
      const horizontalDistance = pointer.x - state.centerX;
      const verticalDistance = pointer.y - bobY;
      const reachX = 112;
      const reachY = Math.max(130, state.length * 0.58);

      if (pointer.active && Math.abs(horizontalDistance) < reachX && Math.abs(verticalDistance) < reachY) {
        const proximityX = 1 - Math.abs(horizontalDistance) / reachX;
        const proximityY = 1 - Math.abs(verticalDistance) / reachY;
        const proximity = proximityX * proximityY;
        const direction = pointer.velocityX >= 0 ? 1 : -1;
        const brush = direction * proximity * Math.min(0.0075, Math.abs(pointer.velocityX) * 0.00042);
        const parting = (horizontalDistance < 0 ? -1 : 1) * proximity * 0.0012;

        state.velocity += brush + parting;
      }

      const gravity = -Math.sin(state.angle) * 0.0042;
      state.velocity += gravity * elapsed;
      state.velocity *= Math.pow(0.986, elapsed);
      state.angle += state.velocity * elapsed;
      state.angle = Math.max(-0.28, Math.min(0.28, state.angle));

      if (Math.abs(state.angle) < 0.0003 && Math.abs(state.velocity) < 0.0003) {
        state.angle = 0;
        state.velocity = 0;
      }

      drawStrand(state);
    });

    frameId = requestAnimationFrame(animateCurtain);
  };

  measureCurtain();
  states.forEach(drawStrand);
  frameId = requestAnimationFrame(animateCurtain);

  curtain.addEventListener("pointermove", (event) => {
    introHold = 0;
    pointer.active = true;
    pointer.velocityX = event.clientX - pointer.previousX;
    pointer.previousX = event.clientX;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });

  curtain.addEventListener("pointerenter", (event) => {
    pointer.active = true;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.previousX = event.clientX;
    pointer.velocityX = 0;
    measureCurtain();
  });

  curtain.addEventListener("pointerleave", () => {
    pointer.active = false;
    pointer.velocityX = 0;
  });

  window.addEventListener("resize", measureCurtain);
  window.addEventListener("scroll", measureCurtain, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(frameId);
    } else {
      lastTime = performance.now();
      measureCurtain();
      frameId = requestAnimationFrame(animateCurtain);
    }
  });
}

// Click-to-enlarge lightbox for diagrams and detail figures, site-wide.
(() => {
  const candidates = Array.from(document.querySelectorAll("figure img")).filter((img) => {
    const figure = img.closest("figure");
    return !(figure && (/hero/i.test(figure.className) || figure.hasAttribute("data-canvas") || figure.hasAttribute("data-no-lightbox")));
  });
  if (!candidates.length) return;

  const overlay = document.createElement("div");
  overlay.className = "lightbox-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-hidden", "true");

  const overlayImg = document.createElement("img");
  overlayImg.alt = "";

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "lightbox-close";
  closeButton.setAttribute("aria-label", "Close enlarged image");
  closeButton.textContent = "\u00d7";

  overlay.append(closeButton, overlayImg);
  document.body.appendChild(overlay);

  let lastFocused = null;

  const closeLightbox = () => {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    overlayImg.src = "";
    document.body.classList.remove("lightbox-open");
    if (lastFocused) lastFocused.focus();
  };

  const openLightbox = (img) => {
    lastFocused = document.activeElement;
    overlayImg.src = img.currentSrc || img.src;
    overlayImg.alt = img.alt || "";
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    closeButton.focus();
  };

  const enableLightbox = (img) => {
    if (img.classList.contains("is-zoomable")) return;
    img.classList.add("is-zoomable");
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.addEventListener("click", () => openLightbox(img));
    img.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(img);
      }
    });
  };

  const maybeEnable = (img) => {
    if (img.naturalWidth >= 700 || img.naturalHeight >= 500) enableLightbox(img);
  };

  candidates.forEach((img) => {
    if (img.complete && img.naturalWidth) {
      maybeEnable(img);
    } else {
      img.addEventListener("load", () => maybeEnable(img), { once: true });
    }
  });

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeLightbox();
  });
  closeButton.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay.classList.contains("is-open")) closeLightbox();
  });
})();


// Whiteboard-style canvas for large diagrams (pets case study blueprint and journey map).
// The diagram is drawn on a <canvas> with pre-scaled copies, so panning and zooming stay smooth and sharp.
// Drag or two-finger scroll to pan, pinch (or Ctrl/Cmd + wheel) to zoom.
(() => {
  const canvases = Array.from(document.querySelectorAll("[data-canvas]"));
  if (!canvases.length) return;

  canvases.forEach((root) => {
    const viewport = root.querySelector(".diagram-canvas__viewport");
    const img = root.querySelector(".diagram-canvas__img");
    const label = root.querySelector("[data-zoom-label]");
    const expandBtn = root.querySelector("[data-expand]");
    const hint = root.querySelector(".diagram-canvas__hint");
    if (!viewport || !img) return;
    if (hint && window.matchMedia("(pointer: coarse)").matches) hint.textContent = "Drag to move. Pinch to zoom.";

    const board = document.createElement("canvas");
    board.className = "diagram-canvas__board";
    board.setAttribute("aria-hidden", "true");
    viewport.appendChild(board);
    const ctx = board.getContext("2d");

    const DESIGN = 0.5; // image is exported at 2x; 100% = design size
    let W = 1, H = 1, vw = 0, vh = 0, dpr = 1;
    let levels = [];
    let scale = 0.1, x = 0, y = 0, contain = 0.1;
    let zoomTarget = null, ax = 0, ay = 0;
    let anim = null;
    let vx = 0, vy = 0, gliding = false;
    let raf = 0;
    let ready = false;

    const minScale = () => contain * 0.3;
    const maxScale = () => 1.25;
    const clampScale = (s) => Math.min(maxScale(), Math.max(minScale(), s));

    // Halved copies of the image, so small zoom levels stay crisp instead of shimmering.
    const buildLevels = () => {
      W = img.naturalWidth;
      H = img.naturalHeight;
      levels = [{ src: img, s: 1 }];
      let src = img, w = W, h = H;
      while (w > 500) {
        const nw = Math.round(w / 2), nh = Math.round(h / 2);
        const c = document.createElement("canvas");
        c.width = nw;
        c.height = nh;
        const cx = c.getContext("2d");
        cx.imageSmoothingEnabled = true;
        cx.imageSmoothingQuality = "high";
        cx.drawImage(src, 0, 0, nw, nh);
        levels.push({ src: c, s: nw / W });
        src = c; w = nw; h = nh;
      }
    };

    const measure = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = viewport.clientWidth;
      vh = viewport.clientHeight;
      board.width = Math.max(1, Math.round(vw * dpr));
      board.height = Math.max(1, Math.round(vh * dpr));
      board.style.width = `${vw}px`;
      board.style.height = `${vh}px`;
      contain = Math.min((vw - 64) / W, (vh - 64) / H);
    };

    const bound = () => {
      const w = W * scale, h = H * scale;
      const keepX = Math.min(w, vw) * 0.25;
      const keepY = Math.min(h, vh) * 0.25;
      x = Math.min(vw - keepX, Math.max(keepX - w, x));
      y = Math.min(vh - keepY, Math.max(keepY - h, y));
    };

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, board.width, board.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const need = scale * dpr;
      let level = levels[0];
      for (const l of levels) if (l.s >= need) level = l;
      const w = W * scale, h = H * scale;
      ctx.fillStyle = "rgba(28, 31, 26, 0.05)";
      ctx.fillRect(x + 3, y + 8, w, h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(level.src, x, y, w, h);
      ctx.strokeStyle = "rgba(28, 31, 26, 0.12)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      if (label) label.textContent = `${Math.round((scale / DESIGN) * 100)}%`;
      const grid = Math.min(80, Math.max(12, 22 * (scale / (contain * 0.7))));
      root.style.backgroundSize = `${grid}px ${grid}px`;
      root.style.backgroundPosition = `${x}px ${y}px`;
    };

    const zoomAround = (next, cx, cy) => {
      const r = next / scale;
      x = cx - (cx - x) * r;
      y = cy - (cy - y) * r;
      scale = next;
    };

    const tick = (now) => {
      raf = 0;
      let more = false;
      if (anim) {
        const t = Math.min(1, (now - anim.t0) / anim.ms);
        const e = 1 - Math.pow(1 - t, 3);
        scale = anim.s0 + (anim.s1 - anim.s0) * e;
        x = anim.x0 + (anim.x1 - anim.x0) * e;
        y = anim.y0 + (anim.y1 - anim.y0) * e;
        if (t < 1) more = true; else anim = null;
      } else if (zoomTarget !== null) {
        const next = scale + (zoomTarget - scale) * 0.2;
        if (Math.abs(zoomTarget - next) / zoomTarget < 0.002) {
          zoomAround(zoomTarget, ax, ay);
          zoomTarget = null;
        } else {
          zoomAround(next, ax, ay);
          more = true;
        }
      }
      if (gliding) {
        vx *= 0.92;
        vy *= 0.92;
        x += vx;
        y += vy;
        if (Math.hypot(vx, vy) > 0.3) more = true; else gliding = false;
      }
      bound();
      draw();
      if (more) request();
    };
    const request = () => { if (ready && !raf) raf = requestAnimationFrame(tick); };

    const zoomTo = (target, cx, cy) => {
      anim = null;
      zoomTarget = clampScale(target);
      ax = cx;
      ay = cy;
      request();
    };
    const zoomBy = (factor, cx, cy) => zoomTo((zoomTarget ?? scale) * factor, cx, cy);

    const animateTo = (s1, x1, y1, ms = 320) => {
      zoomTarget = null;
      gliding = false;
      anim = { s0: scale, x0: x, y0: y, s1, x1, y1, t0: performance.now(), ms };
      request();
    };

    // Opening view: the whole diagram sits small in the middle of the board.
    const homeView = () => {
      const s = contain * (root.classList.contains("is-expanded") ? 0.9 : 0.7);
      return { s, x: (vw - W * s) / 2, y: (vh - H * s) / 2 };
    };
    const home = (animated) => {
      const v = homeView();
      if (animated) animateTo(v.s, v.x, v.y);
      else { anim = null; zoomTarget = null; scale = v.s; x = v.x; y = v.y; request(); }
    };

    const local = (event) => {
      const rect = viewport.getBoundingClientRect();
      return { cx: event.clientX - rect.left, cy: event.clientY - rect.top };
    };
    const middle = () => ({ cx: vw / 2, cy: vh / 2 });

    root.querySelector("[data-zoom-in]")?.addEventListener("click", () => { const m = middle(); zoomBy(1.6, m.cx, m.cy); });
    root.querySelector("[data-zoom-out]")?.addEventListener("click", () => { const m = middle(); zoomBy(1 / 1.6, m.cx, m.cy); });
    root.querySelector("[data-fit]")?.addEventListener("click", () => home(true));

    // Two-finger trackpad scroll (or mouse wheel) pans; only a pinch, or Ctrl/Cmd + wheel, zooms.
    // Browsers report a trackpad pinch as a wheel event with ctrlKey set.
    viewport.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();
        gliding = false;
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? vh : 1;
        let dx = event.deltaX * unit;
        let dy = event.deltaY * unit;
        if (event.ctrlKey || event.metaKey) {
          const { cx, cy } = local(event);
          zoomBy(Math.exp(-Math.max(-50, Math.min(50, dy)) * 0.012), cx, cy);
          return;
        }
        if (event.shiftKey && !dx) { dx = dy; dy = 0; }
        anim = null;
        zoomTarget = null;
        x -= dx;
        y -= dy;
        request();
      },
      { passive: false }
    );

    // Desktop Safari reports a trackpad pinch as gesture events instead of ctrl + wheel.
    // Touch screens also fire these, but there the pointer handlers below do the pinch.
    let gestureScale = 1;
    viewport.addEventListener("gesturestart", (event) => {
      event.preventDefault();
      gestureScale = zoomTarget ?? scale;
    });
    viewport.addEventListener("gesturechange", (event) => {
      event.preventDefault();
      if (pointers.size) return;
      const { cx, cy } = local(event);
      zoomTo(gestureScale * event.scale, cx, cy);
    });

    viewport.addEventListener("dblclick", (event) => {
      const { cx, cy } = local(event);
      zoomBy(2, cx, cy);
    });

    // Drag with momentum; two-finger pinch on touch screens.
    const pointers = new Map();
    let pinch = null;
    let lastMove = 0;

    viewport.addEventListener("pointerdown", (event) => {
      if (event.button > 0) return;
      viewport.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      viewport.classList.add("is-dragging");
      anim = null;
      zoomTarget = null;
      gliding = false;
      vx = vy = 0;
      if (pointers.size === 2) {
        const [a, b] = Array.from(pointers.values());
        pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, scale };
      }
    });

    viewport.addEventListener("pointermove", (event) => {
      const prev = pointers.get(event.pointerId);
      if (!prev) return;
      const now = { x: event.clientX, y: event.clientY };
      pointers.set(event.pointerId, now);
      if (pointers.size === 1) {
        const dx = now.x - prev.x, dy = now.y - prev.y;
        x += dx;
        y += dy;
        vx = 0.7 * dx + 0.3 * vx;
        vy = 0.7 * dy + 0.3 * vy;
        lastMove = performance.now();
        request();
      } else if (pointers.size === 2 && pinch) {
        const [a, b] = Array.from(pointers.values());
        const rect = viewport.getBoundingClientRect();
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        zoomAround(clampScale(pinch.scale * (dist / pinch.dist)), (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top);
        request();
      }
    });

    const release = (event) => {
      if (!pointers.has(event.pointerId)) return;
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinch = null;
      if (!pointers.size) {
        viewport.classList.remove("is-dragging");
        if (event.type === "pointerup" && performance.now() - lastMove < 60 && Math.hypot(vx, vy) > 1.5) {
          gliding = true;
          request();
        }
      }
    };
    viewport.addEventListener("pointerup", release);
    viewport.addEventListener("pointercancel", release);

    viewport.addEventListener("keydown", (event) => {
      const step = 120;
      const m = middle();
      if (event.key === "+" || event.key === "=") zoomBy(1.6, m.cx, m.cy);
      else if (event.key === "-" || event.key === "_") zoomBy(1 / 1.6, m.cx, m.cy);
      else if (event.key === "0" || event.key === "!") home(true);
      else if (event.key === "ArrowLeft") animateTo(scale, x + step, y, 200);
      else if (event.key === "ArrowRight") animateTo(scale, x - step, y, 200);
      else if (event.key === "ArrowUp") animateTo(scale, x, y + step, 200);
      else if (event.key === "ArrowDown") animateTo(scale, x, y - step, 200);
      else if (event.key === "Escape" && root.classList.contains("is-expanded")) toggleExpand();
      else return;
      event.preventDefault();
    });

    const placeholder = document.createComment("diagram-canvas");
    const toggleExpand = () => {
      const expanded = !root.classList.contains("is-expanded");
      if (expanded) {
        root.parentNode.insertBefore(placeholder, root);
        document.body.appendChild(root);
      } else if (placeholder.parentNode) {
        placeholder.parentNode.insertBefore(root, placeholder);
        placeholder.remove();
      }
      root.classList.toggle("is-expanded", expanded);
      document.body.classList.toggle("canvas-open", expanded);
      if (expandBtn) {
        expandBtn.setAttribute("aria-pressed", String(expanded));
        expandBtn.setAttribute("aria-label", expanded ? "Close full screen" : "Open full screen");
        expandBtn.textContent = expanded ? "Close" : "Full screen";
      }
      requestAnimationFrame(() => {
        measure();
        home(false);
        if (expanded) viewport.focus();
        else root.scrollIntoView({ block: "center" });
      });
    };
    expandBtn?.addEventListener("click", toggleExpand);

    let lastW = 0, lastH = 0;
    const onResize = () => {
      if (!ready) return;
      if (viewport.clientWidth === lastW && viewport.clientHeight === lastH) return;
      const first = lastW === 0;
      lastW = viewport.clientWidth;
      lastH = viewport.clientHeight;
      measure();
      if (first || root.classList.contains("is-expanded")) home(false);
      else home(false);
    };

    const start = () => {
      buildLevels();
      ready = true;
      root.classList.add("is-ready");
      onResize();
    };
    if (img.complete && img.naturalWidth) start();
    else img.addEventListener("load", start, { once: true });
    if ("ResizeObserver" in window) new ResizeObserver(onResize).observe(viewport);
    else window.addEventListener("resize", onResize);
  });
})();

// Pets case study, Final Outcome: two-floor route map and waiting-room slider.
(() => {
  const t = (text) => {
    const lang = document.body.dataset.language || "en";
    return window.PORTFOLIO_I18N ? window.PORTFOLIO_I18N.translate(text, lang) : text;
  };

  // 01 Arrival: hover or select a route or zone; the rest of the building recedes.
  document.querySelectorAll("[data-floor-map]").forEach((map) => {
    const routes = Array.from(map.querySelectorAll(".fm-route"));
    const zones = Array.from(map.querySelectorAll(".fm-zone"));
    const lifts = Array.from(map.querySelectorAll(".fm-lift"));
    const routeButtons = Array.from(map.querySelectorAll("[data-route-btn]"));
    const floorButtons = Array.from(map.querySelectorAll("[data-floor-btn]"));
    const notes = Array.from(map.querySelectorAll("[data-note]"));
    const zoneName = map.querySelector("[data-fm-zone]");
    const zoneRoutes = map.querySelector("[data-fm-zone-routes]");
    const names = { pet: "Pet", owner: "Owner", staff: "Staff", emergency: "Emergency" };
    let pinned = null;

    const showNote = (key) => notes.forEach((note) => { note.hidden = note.dataset.note !== key; });

    const highlight = (active, zone) => {
      map.classList.toggle("has-focus", active.length > 0);
      routes.forEach((route) => route.classList.toggle("is-on", active.includes(route.dataset.route)));
      [...zones, ...lifts].forEach((el) => {
        const used = (el.dataset.routes || "").split(" ").filter(Boolean);
        el.classList.toggle("is-used", used.some((name) => active.includes(name)));
      });
      zones.forEach((el) => el.classList.toggle("is-active", el === zone));
    };

    const showRoute = (name) => {
      highlight(name ? [name] : [], null);
      showNote(name || "default");
    };

    const showZone = (zone) => {
      const used = (zone.dataset.routes || "").split(" ").filter(Boolean);
      highlight(used, zone);
      zoneName.textContent = t(zone.dataset.label);
      zoneRoutes.textContent = used.length
        ? (document.body.dataset.language === "zh"
          ? `${t("Used by")}：${used.map((name) => t(names[name])).join("、")}`
          : `${t("Used by")}: ${used.map((name) => t(names[name])).join(", ")}`)
        : t("Kept off every through-route.");
      showNote("zone");
    };

    const restore = () => showRoute(pinned);

    routeButtons.forEach((button) => {
      const name = button.dataset.routeBtn;
      button.addEventListener("mouseenter", () => showRoute(name));
      button.addEventListener("focus", () => showRoute(name));
      button.addEventListener("mouseleave", restore);
      button.addEventListener("blur", restore);
      button.addEventListener("click", () => {
        pinned = pinned === name ? null : name;
        routeButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.routeBtn === pinned)));
        restore();
      });
    });

    zones.forEach((zone) => {
      zone.addEventListener("mouseenter", () => showZone(zone));
      zone.addEventListener("mouseleave", restore);
      zone.addEventListener("click", () => showZone(zone));
    });

    floorButtons.forEach((button) => {
      button.addEventListener("click", () => {
        map.dataset.show = button.dataset.floorBtn;
        floorButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      });
    });
  });

  // 02 Waiting: before/after slider driven by a native range input (drag, tap or arrow keys).
  document.querySelectorAll("[data-compare]").forEach((figure) => {
    const range = figure.querySelector(".pets-compare__range");
    if (!range) return;
    const update = () => figure.style.setProperty("--pos", `${range.value}%`);
    range.addEventListener("input", update);
    update();
  });

  // 04 Ward: hover or select a zone of the zoning diagram to bring it forward.
  document.querySelectorAll("[data-ward-map]").forEach((map) => {
    const layers = Array.from(map.querySelectorAll("[data-zones]"));
    const buttons = Array.from(map.querySelectorAll("[data-ward-btn]"));
    const hits = Array.from(map.querySelectorAll("[data-ward-hit]"));
    const notes = Array.from(map.querySelectorAll("[data-note]"));
    let pinned = null;

    const show = (name) => {
      map.classList.toggle("has-focus", Boolean(name));
      layers.forEach((layer) => layer.classList.toggle("is-on", layer.dataset.zones.split(" ").includes(name)));
      notes.forEach((note) => { note.hidden = note.dataset.note !== (name || "default"); });
    };

    [...buttons, ...hits].forEach((el) => {
      const name = el.dataset.wardBtn || el.dataset.wardHit;
      el.addEventListener("mouseenter", () => show(name));
      el.addEventListener("mouseleave", () => show(pinned));
      el.addEventListener("click", () => {
        pinned = pinned === name ? null : name;
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.wardBtn === pinned)));
        show(pinned);
      });
    });
    buttons.forEach((button) => {
      button.addEventListener("focus", () => show(button.dataset.wardBtn));
      button.addEventListener("blur", () => show(pinned));
    });
  });
})();
