/* ZS International — shared layout + UI behaviour */
(function () {
  const body = document.body;
  const BASE = body.dataset.base || "../";
  const VER = body.dataset.version || "v1"; // v1 | v2
  const PAGE = body.dataset.page || "";
  const C = ZS.company;
  ZS.base = BASE; ZS.version = VER;

  // ---------------------------------------------------------------- icons
  const P = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUR: '<path d="M7 17 17 7M8 7h9v9"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.6a1 1 0 0 0-.2-.6l-3.5-4.4A1 1 0 0 0 17.5 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
    roof: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
    beam: '<path d="M4 4h16M4 20h16M12 4v16"/><path d="M7 4v2M17 4v2M7 18v2M17 18v2"/>',
    tube: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
    paint: '<path d="M19 11h2a1 1 0 0 1 1 1v3a2 2 0 0 1-2 2h-6a2 2 0 0 0-2 2v2"/><rect x="2" y="3" width="17" height="8" rx="2"/>',
    machine: '<path d="M2 18h12M3 18v-4h6l2-4h4l3 3"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><path d="M18 13l3 5"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    building: '<path d="M3 21h18M5 21V8l7-5 7 5v13"/><path d="M9 21v-6h6v6M9 10h.01M15 10h.01"/>',
    spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7Z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
    cube: '<path d="m21 16-9 5-9-5V8l9-5 9 5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    ig: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    in: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
    yt: '<path d="M22.5 6.4a2.8 2.8 0 0 0-2-2C18.9 4 12 4 12 4s-6.9 0-8.5.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 5.6 2.8 2.8 0 0 0 2 2c1.6.4 8.5.4 8.5.4s6.9 0 8.5-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-5.6z"/><path d="m9.8 15.5 5.7-3.5-5.7-3.5z"/>',
    tt: '<path d="M16 3a5 5 0 0 0 5 5v4a9 9 0 0 1-5-1.5V16a6 6 0 1 1-6-6v4a2 2 0 1 0 2 2V3z"/>',
    x: '<path d="M4 4l16 16M20 4 4 20"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  };
  const WA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 0 1 2.2 12C2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9a9.7 9.7 0 0 1 2.9 6.9c0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2A11.8 11.8 0 0 0 12 0C5.5 0 .1 5.3.1 11.9c0 2.1.5 4.1 1.6 5.9L0 24l6.3-1.7a11.9 11.9 0 0 0 5.7 1.4C18.5 23.7 24 18.4 24 11.9c0-3.2-1.2-6.2-3.6-8.3z"/></svg>';
  ZS.icon = (n, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;
  ZS.waIcon = WA;
  document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = ZS.icon(el.dataset.icon)));
  ZS.socialLinks = () => [["fb", "Facebook", "facebook"], ["ig", "Instagram", "instagram"], ["tt", "TikTok", "tiktok"], ["in", "LinkedIn", "linkedin"], ["yt", "YouTube", "youtube"]].map(([icon, name, k]) => {
    const own = ((window.DB && DB.settings && (DB.settings().socials || {})[k]) || "").trim();
    return { icon, name, key: k, url: /^https?:\/\//.test(own) ? own : C.socials[k] };
  });
  ZS.img = (p) => (p && /^(data:|https?:|blob:)/.test(p) ? p : BASE + p);

  // ---------------------------------------------------------------- nav config
  const NAV = VER === "v2"
    ? [["index.html", "Home", "home"], ["shop.html", "Shop", "shop"], ["services.html", "Services", "services"], ["projects.html", "Projects", "projects"], ["studio.html", "3D Studio", "studio"], ["calculator.html", "Calculators", "calculator"], ["about.html", "About", "about"], ["contact.html", "Contact", "contact"]]
    : [["index.html", "Home", "home"], ["products.html", "Products", "products"], ["services.html", "Services", "services"], ["about.html", "About", "about"], ["contact.html", "Contact", "contact"]];

  const brand = (light) => `<a class="brand" href="index.html" aria-label="${C.name} home"><img src="${BASE}assets/img/logo/zs-mark.svg" alt="" width="52" height="43"><span class="brand-text"><b>ZS INTERNATIONAL</b><span>Limited · Kumasi</span></span></a>`;

  const header = document.getElementById("site-header");
  if (header) {
    const actions = VER === "v2"
      ? `<a class="icon-btn" href="track.html" title="Track an order" aria-label="Track an order">${ZS.icon("truck")}</a>
         <a class="icon-btn" href="cart.html" title="Cart" aria-label="Cart">${ZS.icon("cart")}<span class="count" data-cart-count hidden>0</span></a>
         <a class="btn btn-red" href="quote.html">Get a quote</a>`
      : `<a class="btn btn-red" href="contact.html#quote">Request a quote</a>`;
    header.outerHTML = `
      <div class="demo-ribbon">Demo preview of the ${VER === "v2" ? "Version 2 (website, online shop and management system)" : "Version 1 (company website)"} for ZS International. Prices and stock are sample data. <a href="${BASE}index.html">Back to the demo hub</a></div>
      <div class="topbar"><div class="container">
        <div class="tb-left"><a href="tel:${C.phoneIntl}">${ZS.icon("phone")}${C.phoneDisplay}</a><a class="tb-hide" href="mailto:${C.email}">${ZS.icon("mail")}${C.email}</a><span class="tb-hide">${ZS.icon("pin")}Kumasi – Ejisu Road, Kumasi</span></div>
        <div class="tb-right"><span class="tb-hide">${ZS.icon("clock")}Mon – Sat, 7:30 am – 5:30 pm</span>${VER === "v2" ? `<a href="guides.html">${ZS.icon("spark")}Help & guides</a><a href="account.html" id="tbAcct">${ZS.icon("user")}${ZS.acct && ZS.acct.me() ? "Hi, " + ZS.acct.me().name.split(" ")[0] : "Sign in / My orders"}</a>` : ""}</div>
      </div></div>
      <header class="header" id="hdr"><div class="container">
        ${brand()}
        <nav class="nav" id="nav">${NAV.map(([h, t, k]) => `<a href="${h}" class="${PAGE === k ? "active" : ""}">${t}</a>`).join("")}</nav>
        <div class="header-actions">${actions}<button class="icon-btn menu-btn" id="menuBtn" aria-label="Open menu" aria-expanded="false">${ZS.icon("menu")}</button></div>
      </div></header>`;
    const hdr = document.getElementById("hdr"), nav = document.getElementById("nav"), mb = document.getElementById("menuBtn");
    mb.addEventListener("click", () => { const o = nav.classList.toggle("open"); mb.innerHTML = ZS.icon(o ? "close" : "menu"); mb.setAttribute("aria-expanded", o); });
    addEventListener("scroll", () => hdr.classList.toggle("scrolled", scrollY > 10), { passive: true });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    const shopLinks = VER === "v2"
      ? `<li><a href="shop.html?cat=roofing">Roofing sheets</a></li><li><a href="shop.html?cat=structural">Structural steel</a></li><li><a href="shop.html?cat=purlins">Purlins & tubes</a></li><li><a href="shop.html?cat=paints">3TREES paints</a></li><li><a href="shop.html?cat=machinery">Machinery</a></li>`
      : `<li><a href="products.html#roofing">Roofing sheets</a></li><li><a href="products.html#structural">Structural steel</a></li><li><a href="products.html#purlins">Purlins & tubes</a></li><li><a href="products.html#paints">3TREES paints</a></li><li><a href="products.html#machinery">Machinery</a></li>`;
    const socials = `<div class="socials">${ZS.socialLinks().map((x) => `<a href="${x.url}" target="_blank" rel="noopener" aria-label="${x.name}" title="${x.name}">${ZS.icon(x.icon)}</a>`).join("")}</div>`;
    const newsletter = VER === "v2"
      ? `<h4>Newsletter</h4><p>Price updates, new colours and site tips, once a month.</p><form class="nl-form" data-newsletter style="display:flex;gap:.5rem;margin-top:.8rem"><input class="input" type="email" required placeholder="Your email" aria-label="Email" style="background:#0f1d44;border-color:#22336a;color:#fff"><button class="btn btn-red btn-sm">Join</button></form>`
      : `<h4>Visit us</h4><p>${C.address}</p><a class="link-arrow" style="color:#9db6ff" href="${C.mapLink}" target="_blank" rel="noopener">Get directions ${ZS.icon("arrow")}</a>`;
    footer.outerHTML = `
      <footer class="footer"><div class="container">
        <div class="footer-grid">
          <div>${brand()}<p style="margin-top:1.2rem;max-width:36ch">${C.about.split(", offering")[0]}. Steel, roofing, paints, machinery and steel structures under one roof.</p>${socials}</div>
          <div><h4>Products</h4><ul>${shopLinks}</ul></div>
          <div><h4>Company</h4><ul><li><a href="about.html">About us</a></li><li><a href="services.html">Services</a></li>${VER === "v2" ? '<li><a href="projects.html">Projects</a></li><li><a href="track.html">Track order</a></li><li><a href="guides.html">Help & guides</a></li>' : ""}<li><a href="contact.html">Contact</a></li>${VER === "v2" ? '<li><a href="delivery.html">Delivery & returns</a></li>' : ""}<li><a href="privacy.html">Privacy policy</a></li><li><a href="terms.html">Terms of service</a></li></ul></div>
          <div><h4>Contact</h4><ul><li><a href="tel:${C.phoneIntl}">${C.phoneDisplay}</a></li>${C.salesLines.map((s) => `<li><a href="tel:${s.intl}">${s.display}</a></li>`).join("")}<li><a href="mailto:${C.email}">${C.email}</a></li></ul><div style="margin-top:1.4rem">${newsletter}</div></div>
        </div>
        <div class="footer-bottom"><span>© ${new Date().getFullYear()} ${C.name}. All rights reserved.</span><span>${VER === "v2" ? `<a href="admin/index.html" style="margin-right:1.2rem">Staff login</a>` : ""}Website by TOPMAN CODE</span></div>
      </div></footer>
      <a class="wa-float" href="${ZS.waLink("Hello ZS International, I would like to make an enquiry.")}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${WA}</a>
      <div class="toasts" id="toasts"></div>`;
  }

  // ---------------------------------------------------------------- toast
  ZS.toast = (msg) => {
    let t = document.getElementById("toasts");
    if (!t) { t = document.createElement("div"); t.id = "toasts"; t.className = "toasts"; document.body.append(t); }
    const el = document.createElement("div"); el.className = "toast ok"; el.textContent = msg; t.append(el);
    setTimeout(() => { el.style.transition = "opacity .4s"; el.style.opacity = 0; setTimeout(() => el.remove(), 400); }, 3200);
  };

  // newsletter (v2) — stored locally, shown in admin
  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-newsletter]");
    if (!f) return;
    e.preventDefault();
    const email = f.querySelector("input[type=email]").value.trim();
    if (window.DB) DB.subscribe(email, PAGE || "footer");
    f.reset(); ZS.toast("Thanks! You're subscribed to the ZS newsletter.");
  });

  // ---------------------------------------------------------------- motion (restrained)
  ZS.animate = () => {
    if (!window.gsap || /noanim/.test(location.search) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll("[data-reveal]").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      if (el._zsDone) return; el._zsDone = true;
      gsap.to(el, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", delay: +(el.dataset.delay || 0),
        scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    });
    document.querySelectorAll("[data-count]").forEach((el) => {
      if (el._zsCount) return; el._zsCount = true;
      const end = +el.dataset.count, suf = el.dataset.suffix || "", o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString() + suf) });
    });
    const hero = document.querySelector(".hero-media:not([data-slides]) img");
    if (hero) gsap.to(hero, { yPercent: 8, scale: 1.06, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  };
  // ---------------------------------------------------------------- slideshows (hero + galleries)
  ZS.slides = (root) => {
    const figs = [...root.querySelectorAll(":scope > figure")];
    if (figs.length < 2 || root._zsSlides) return; root._zsSlides = true;
    const host = root.closest("section") || root.parentElement;
    const dots = host.querySelector("[data-dots]"), cap = host.querySelector("[data-caption]");
    let i = 0, timer;
    const show = (n) => {
      i = (n + figs.length) % figs.length;
      figs.forEach((f, k) => f.classList.toggle("on", k === i));
      if (dots) [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i));
      if (cap) cap.textContent = figs[i].querySelector("figcaption")?.textContent || "";
      const im = figs[(i + 1) % figs.length].querySelector("img"); if (im) im.loading = "eager";
      figs.forEach((f, k) => { const v = f.querySelector("video"); if (!v) return; if (k === i) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); });
    };
    if (dots) dots.innerHTML = figs.map((_, k) => `<button type="button" aria-label="Show slide ${k + 1}"></button>`).join("");
    dots?.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { show([...dots.children].indexOf(b)); restart(); } });
    host.querySelector("[data-prev]")?.addEventListener("click", () => { show(i - 1); restart(); });
    host.querySelector("[data-next]")?.addEventListener("click", () => { show(i + 1); restart(); });
    const restart = () => { clearInterval(timer); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => !document.hidden && show(i + 1), +(root.dataset.interval || 6000)); };
    show(0); restart();
  };
  const initSlides = () => document.querySelectorAll("[data-slides]").forEach(ZS.slides);
  if (document.readyState !== "loading") setTimeout(initSlides); else addEventListener("DOMContentLoaded", initSlides);
  ZS.initSlides = initSlides;

  document.documentElement.classList.add("js-anim");
  addEventListener("load", ZS.animate);
})();

/* Match the panel behind a real product photo to the photo's own backdrop,
   so a contained (uncropped) image blends in instead of showing bars. */
(function () {
  function tint(img) {
    if (!img.src.includes("/real/") || img.dataset.tinted) return;
    const go = () => {
      try {
        const c = document.createElement("canvas"); c.width = c.height = 1;
        const x = c.getContext("2d"); x.drawImage(img, 2, 2, 6, 6, 0, 0, 1, 1);
        const d = x.getImageData(0, 0, 1, 1).data;
        img.style.backgroundColor = `rgb(${d[0]},${d[1]},${d[2]})`;
        if (img.parentElement) img.parentElement.style.backgroundColor = img.style.backgroundColor;
        img.dataset.tinted = 1;
      } catch (e) {}
    };
    img.complete && img.naturalWidth ? go() : img.addEventListener("load", go, { once: true });
  }
  const scan = (root) => root.querySelectorAll && root.querySelectorAll('img[src*="/real/"]').forEach(tint);
  document.addEventListener("DOMContentLoaded", () => {
    scan(document);
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.tagName === "IMG") tint(n); else scan(n); }))).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  });
})();

/* Product image carousel: render, real photo and a close-up of the render.
   ZS.gallery(product, imgFn, alt) returns HTML; ZS.bindGallery(root) wires it. */
ZS.galleryImages = (p) => {
  const list = [{ src: p.image }];
  if (p.photo) list.push({ src: p.photo, cover: true });
  (p.gallery || []).forEach((s) => list.push({ src: s, cover: true }));
 
  return list;
};
ZS.gallery = (p, img, alt) => {
  const ims = ZS.galleryImages(p);
  const slides = ims.map((m, k) => `<figure class="gal-slide${m.cover ? " cover" : ""}${m.zoom ? " zoom" : ""}"><img src="${img(m.src)}" alt="${alt}${m.cover ? ", photo" : m.zoom ? ", close-up" : ""}" ${k ? 'loading="lazy"' : ""}></figure>`).join("");
  if (ims.length < 2) return `<div class="gal single"><div class="gal-track">${slides}</div></div>`;
  return `<div class="gal" tabindex="0" aria-roledescription="carousel"><div class="gal-track">${slides}</div>
    <button type="button" class="gal-btn prev" aria-label="Previous image">&#8249;</button><button type="button" class="gal-btn next" aria-label="Next image">&#8250;</button>
    <div class="gal-dots">${ims.map((_, k) => `<button type="button" aria-label="Image ${k + 1}"${k ? "" : ' class="on"'}></button>`).join("")}</div></div>`;
};
ZS.bindGallery = (root) => {
  const g = root.querySelector(".gal:not(.single)"); if (!g || g._b) return; g._b = 1;
  const track = g.querySelector(".gal-track"), dots = [...g.querySelectorAll(".gal-dots button")], n = dots.length; let i = 0;
  const go = (k) => { i = (k + n) % n; track.style.transform = `translateX(${-100 * i}%)`; dots.forEach((d, j) => d.classList.toggle("on", j === i)); };
  g.querySelector(".prev").onclick = () => go(i - 1); g.querySelector(".next").onclick = () => go(i + 1);
  dots.forEach((d, j) => (d.onclick = () => go(j)));
  g.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") go(i - 1); if (e.key === "ArrowRight") go(i + 1); });
  let x0 = null; g.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  g.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
};

/* Show / hide toggle on every password field (works for fields added later too). */
(() => {
  const eye = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const shut = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.9 9.9 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  const css = document.createElement("style");
  css.textContent = ".pw-wrap{position:relative;display:block}.pw-wrap input{width:100%;padding-right:3rem!important}.pw-eye{position:absolute;right:.35rem;top:50%;transform:translateY(-50%);width:38px;height:38px;display:grid;place-items:center;border:0;background:none;color:#6b7380;border-radius:8px;cursor:pointer}.pw-eye:hover{color:#0a1a3f;background:rgba(10,26,63,.06)}.pw-eye:focus-visible{outline:2px solid #2563eb}";
  document.head.append(css);
  const enhance = (root) => (root.querySelectorAll ? root.querySelectorAll('input[type="password"]:not([data-pw])') : []).forEach((inp) => {
    inp.dataset.pw = "1";
    const wrap = document.createElement("span"); wrap.className = "pw-wrap";
    inp.parentNode.insertBefore(wrap, inp); wrap.append(inp);
    const b = document.createElement("button"); b.type = "button"; b.className = "pw-eye"; b.innerHTML = eye; b.setAttribute("aria-label", "Show password"); b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => { const show = inp.type === "password"; inp.type = show ? "text" : "password"; b.innerHTML = show ? shut : eye; b.setAttribute("aria-label", show ? "Hide password" : "Show password"); b.setAttribute("aria-pressed", String(show)); inp.focus(); });
    wrap.append(b);
  });
  const start = () => { enhance(document); new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && enhance(n.matches?.('input[type="password"]') ? n.parentNode : n)))).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", start) : start();
})();

/* "Follow us" rows (contact page): labelled buttons that open each platform in a new tab */
(() => {
  const fill = () => document.querySelectorAll("[data-socials]").forEach((el) => {
    el.innerHTML = ZS.socialLinks().map((x) => `<a href="${x.url}" target="_blank" rel="noopener">${ZS.icon(x.icon)}<span>${x.name}</span></a>`).join("");
  });
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", fill) : fill();
})();
