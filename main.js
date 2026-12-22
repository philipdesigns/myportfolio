/* =========================================================
   main.js – shared by EVERY page (index, case-study, blog, 404)
   Contains: theme toggle, mobile menu, scroll progress,
   back-to-top, smooth scroll (Lenis), custom cursor,
   magnetic buttons, 3D tilt + spotlight, scroll reveal.
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };

  /* ---------- 1. Theme toggle (dark <-> light) ----------
     The saved choice is applied by a tiny script in <head> (no flash).
     To follow the visitor's system theme by default, see that script. */
  const themeBtn = $("#theme-toggle");
  function setTheme(theme, save) {
    root.dataset.theme = theme;
    if (save) store.set("theme", theme);
    themeBtn?.setAttribute("aria-pressed", String(theme === "light"));
    document.dispatchEvent(new CustomEvent("themechange"));
  }
  themeBtn?.setAttribute("aria-pressed", String(root.dataset.theme === "light"));
  themeBtn?.addEventListener("click", () =>
    setTheme(root.dataset.theme === "light" ? "dark" : "light", true)
  );

  /* ---------- 2. Mobile hamburger menu ---------- */
  const menuBtn = $(".nav__toggle");
  const closeMenu = () => {
    document.body.classList.remove("menu-open");
    menuBtn?.setAttribute("aria-expanded", "false");
  };
  menuBtn?.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$(".nav__links a").forEach((a) => a.addEventListener("click", closeMenu));
  addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---------- 3. Smooth scrolling (Lenis, loaded from a CDN) ----------
     If the CDN is blocked/offline the site simply uses normal scrolling. */
  let lenis = null;
  if (window.Lenis && !reduced) {
    lenis = new Lenis();
    window.__lenis = lenis;
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollToTarget = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: -64 });
    else if (target === 0) scrollTo({ top: 0, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth" });
  };
  // Anchor links (#about …) go through Lenis when it is active
  if (lenis) {
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href") === "#") return;
      const el = $(a.getAttribute("href"));
      if (el) { e.preventDefault(); scrollToTarget(el); history.pushState(null, "", a.getAttribute("href")); }
    });
  }

  /* ---------- 4. Scroll progress bar + back-to-top button ---------- */
  const bar = $("#progress");
  const toTop = $("#to-top");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = root.scrollHeight - innerHeight;
      const y = scrollY;
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      toTop?.classList.toggle("is-visible", y > 600);
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop?.addEventListener("click", () => scrollToTarget(0));

  /* ---------- 5. Custom cursor (mouse devices only) ---------- */
  const ring = $(".cursor");
  const dot = $(".cursor-dot");
  if (finePointer && ring && dot) {
    root.classList.add("has-cursor");
    let tx = 0, ty = 0, rx = 0, ry = 0;
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      root.classList.add("cursor-live");
    });
    document.addEventListener("mouseleave", () => root.classList.remove("cursor-live"));
    (function follow() {
      rx += (tx - rx) * 0.18;           // lerp = glide toward the mouse
      ry += (ty - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(follow);
    })();
    const hoverables = 'a, button, summary, .compare, [data-tilt], .chip';
    document.addEventListener("pointerover", (e) => ring.classList.toggle("is-hover", !!e.target.closest(hoverables)));
  }

  /* ---------- 6. Magnetic buttons, 3D tilt, spotlight ---------- */
  if (finePointer) {
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - r.left - r.width / 2) * 0.25 + "px");
        el.style.setProperty("--my", (e.clientY - r.top - r.height / 2) * 0.25 + "px");
      });
      el.addEventListener("pointerleave", () => {
        el.style.removeProperty("--mx"); el.style.removeProperty("--my");
      });
    });
    $$("[data-tilt], [data-spotlight]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty("--x", x + "px");
        el.style.setProperty("--y", y + "px");
        if (el.hasAttribute("data-tilt") && !reduced) {
          el.style.setProperty("--ry", (x / r.width - 0.5) * 8 + "deg");
          el.style.setProperty("--rx", -(y / r.height - 0.5) * 8 + "deg");
        }
      });
      el.addEventListener("pointerleave", () => {
        el.style.removeProperty("--rx"); el.style.removeProperty("--ry");
      });
    });
  }

  /* ---------- 7. Fade-in when scrolled into view ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    }),
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- 8. Footer year + "loaded" flag (starts the hero text reveal) ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
  setTimeout(() => document.body.classList.add("loaded"), reduced ? 0 : 750);

  // Let other scripts use the helpers
  window.Site = { $, $$, reduced, finePointer, store, scrollToTarget };
})();
