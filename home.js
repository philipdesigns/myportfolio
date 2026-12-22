/* =========================================================
   home.js – only for index.html
   1. Settings you can change     6. Particle-network hero background
   2. Language toggle (EN / FR)   7. Project filter tabs
   3. Hero headline word reveal   8. Before/after slider
   4. Live local time             9. Count-up numbers + marquee
   5. Active nav link            10. Parallax + contact form
   ========================================================= */
(() => {
  const { $, $$, reduced, store } = window.Site;

  /* ---------- 1. SETTINGS ---------- */
  const TIMEZONE = "Africa/Lagos";   // shown next to "Available for freelancing"
  const FORM_ENDPOINT = "";          // paste your Formspree/Web3Forms URL here, e.g. "https://formspree.io/f/abcdwxyz"

  /* ---------- 3. Split a heading into words so each can animate ---------- */
  function splitWords(el) {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    text.split(/\s+/).forEach((word, i) => {
      const outer = document.createElement("span");
      outer.className = "word";
      outer.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span");
      inner.style.setProperty("--i", i);
      inner.textContent = word;
      outer.appendChild(inner);
      el.appendChild(outer);
      el.appendChild(document.createTextNode(" "));
    });
  }

  /* ---------- 2. Language toggle ---------- */
  const langBtn = $("#lang-toggle");
  const translatable = $$("[data-i18n]");
  translatable.forEach((el) => (el.dataset.en = el.textContent.trim())); // remember English
  let lang = "en";
  function applyLang(next) {
    lang = next;
    document.documentElement.lang = next;
    translatable.forEach((el) => {
      const text = next === "en" ? el.dataset.en : (I18N[next]?.[el.dataset.i18n] ?? el.dataset.en);
      el.textContent = text;
      if (el.hasAttribute("data-split")) splitWords(el);
    });
    if (langBtn) {
      langBtn.textContent = next === "en" ? "FR" : "EN";
      langBtn.setAttribute("aria-label", next === "en" ? "Passer en français" : "Switch to English");
    }
    store.set("lang", next);
  }
  langBtn?.addEventListener("click", () => applyLang(lang === "en" ? "fr" : "en"));
  const savedLang = store.get("lang");
  if (savedLang === "fr") applyLang("fr");
  else $$("[data-split]").forEach(splitWords);     // 3. initial English headline

  /* ---------- 4. Live local time ---------- */
  const timeEl = $("#local-time");
  function tick() {
    if (!timeEl) return;
    try {
      timeEl.textContent = new Intl.DateTimeFormat([], {
        hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TIMEZONE,
      }).format(new Date());
    } catch { timeEl.textContent = ""; }
  }
  tick();
  setInterval(tick, 20000);

  /* ---------- 5. Highlight the nav link of the section in view ---------- */
  const navLinks = $$('.nav__links a[href^="#"]');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => sectionObserver.observe(s));

  /* ---------- 6. Particle network behind the hero ---------- */
  (function network() {
    const canvas = $("#hero-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, pts = [], rgb = "217,255,91", running = false;

    const readColor = () => {
      const hex = getComputedStyle(document.documentElement).getPropertyValue("--accent-text").trim().replace("#", "");
      if (hex.length === 6) rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",");
    };
    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, (w * h) / 16000));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      }));
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        if (!reduced) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},.8)`; ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(${rgb},${(1 - d / 130) * 0.35})`;
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
          }
        }
      }
    }
    function loop() { draw(); if (running && !reduced) requestAnimationFrame(loop); }

    readColor(); resize();
    addEventListener("resize", resize);
    document.addEventListener("themechange", () => { readColor(); draw(); });
    // only animate while the hero is on screen (saves battery)
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      if (running) loop();
    }).observe(canvas);
  })();

  /* ---------- 7. Project filter tabs ---------- */
  const chips = $$(".filters .chip");
  const cards = $$("#projects .project");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    const filter = chip.dataset.filter;
    chips.forEach((c) => {
      c.classList.toggle("is-active", c === chip);
      c.setAttribute("aria-pressed", String(c === chip));
    });
    cards.forEach((card) => {
      const show = filter === "all" || card.dataset.category.split(" ").includes(filter);
      card.hidden = !show;
      if (show) { card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop"); }
    });
  }));

  /* ---------- 8. Before / after slider ---------- */
  $$(".compare").forEach((box) => {
    const input = $("input", box);
    const update = () => box.style.setProperty("--pos", input.value + "%");
    input.addEventListener("input", update);
    update();
  });

  /* ---------- 9a. Count-up numbers ---------- */
  function countUp(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix ?? "+";
    const start = performance.now(), duration = 1200;
    (function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    })(start);
  }
  const statObserver = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { countUp(e.target); statObserver.unobserve(e.target); }
  }), { threshold: 0.6 });
  $$("[data-count]").forEach((el) => statObserver.observe(el));

  /* ---------- 9b. Seamless testimonial marquee ---------- */
  $$(".marquee__track[data-source]").forEach((track) => {
    const originals = [...track.children];
    for (let copy = 0; copy < 3; copy++) {
      originals.forEach((child) => {
        const clone = child.cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
      });
    }
  });

  /* ---------- 10a. Gentle parallax on the hero ---------- */
  const parallaxEls = $$("[data-parallax]");
  if (parallaxEls.length && !reduced) {
    let busy = false;
    addEventListener("scroll", () => {
      if (busy) return;
      busy = true;
      requestAnimationFrame(() => {
        const y = scrollY;
        if (y < innerHeight * 1.5) {
          parallaxEls.forEach((el) => (el.style.transform = `translate3d(0, ${y * parseFloat(el.dataset.parallax)}px, 0)`));
        }
        busy = false;
      });
    }, { passive: true });
  }

  /* ---------- 10b. Contact form ---------- */
  const form = $("#contact-form");
  const status = $("#form-status");
  const submitBtn = form?.querySelector('button[type="submit"]');
  const say = (msg, isError) => {
    status.textContent = msg;
    status.classList.toggle("error", !!isError);
  };
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.elements["_gotcha"].value) return;          // hidden field filled = a bot

    let valid = true;
    $$("input, textarea", form).filter((f) => f.name !== "_gotcha").forEach((field) => {
      const ok = field.value.trim() !== "" && field.checkValidity();
      field.classList.toggle("invalid", !ok);
      if (!ok) valid = false;
    });
    if (!valid) return say("Please fill in every field with valid information.", true);

    submitBtn.classList.add("is-loading");
    say("Sending…");
    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
        });
        if (!res.ok) throw new Error("Request failed");
        say("Thank you! Your message has been sent.");
      } else {
        await new Promise((r) => setTimeout(r, 800));    // pretend to send
        say("Demo mode: nothing was sent. Add your form URL to FORM_ENDPOINT in js/home.js.");
      }
      form.reset();
    } catch {
      say("Sorry, something went wrong. Please try again or email me directly.", true);
    } finally {
      submitBtn.classList.remove("is-loading");
    }
  });
})();
