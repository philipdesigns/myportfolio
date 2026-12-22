/* =========================================================
   case-study.js – builds case-study.html from js/projects.js
   and adds an image lightbox (click to enlarge, arrows, Esc).
   ========================================================= */
(() => {
  const { $, $$ } = window.Site;
  const keys = Object.keys(PROJECTS);
  const params = new URLSearchParams(location.search);
  const slug = PROJECTS[params.get("p")] ? params.get("p") : keys[0];
  const p = PROJECTS[slug];

  document.title = `${p.title} – Philip`;
  if (p.summary) $('meta[name="description"]')?.setAttribute("content", p.summary);

  $("#cs-root").innerHTML = `
    <section class="container cs-hero">
      <a class="back" href="index.html#work">← Back to work</a>
      <h1>${p.title}</h1>
      <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
      ${p.summary ? `<p class="cs-lead">${p.summary}</p>` : ""}
    </section>

    <section class="container cs-gallery" aria-label="Project images">
      ${p.images.map((img, n) => `
        <button type="button" data-lightbox="${img}" data-caption="${p.title}" aria-label="Enlarge image ${n + 1}">
          <img src="images/${img}" alt="${p.title}" width="800" height="600" decoding="async" />
        </button>`).join("")}
    </section>
    <div style="height:80px"></div>`;

  /* ---------- Lightbox ---------- */
  const triggers = $$("[data-lightbox]");
  const box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Image viewer");
  box.innerHTML = `
    <button class="lightbox__btn lightbox__close" aria-label="Close">✕</button>
    <button class="lightbox__btn lightbox__prev" aria-label="Previous image">‹</button>
    <img alt="" />
    <button class="lightbox__btn lightbox__next" aria-label="Next image">›</button>
    <p class="lightbox__caption"></p>`;
  document.body.appendChild(box);
  const img = $("img", box), caption = $(".lightbox__caption", box), closeBtn = $(".lightbox__close", box);
  if (triggers.length < 2) {
    $(".lightbox__prev", box).hidden = true;
    $(".lightbox__next", box).hidden = true;
  }
  let current = 0, opener = null;

  function show(n) {
    current = (n + triggers.length) % triggers.length;
    const t = triggers[current];
    img.src = "images/" + t.dataset.lightbox;
    img.alt = $("img", t).alt;
    caption.textContent = t.dataset.caption;
  }
  function open(n) { opener = document.activeElement; show(n); box.classList.add("is-open"); closeBtn.focus(); }
  function close() { box.classList.remove("is-open"); opener?.focus(); }

  triggers.forEach((t, n) => t.addEventListener("click", () => open(n)));
  closeBtn.addEventListener("click", close);
  $(".lightbox__prev", box).addEventListener("click", () => show(current - 1));
  $(".lightbox__next", box).addEventListener("click", () => show(current + 1));
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  addEventListener("keydown", (e) => {
    if (!box.classList.contains("is-open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
})();