/* Version 1 — company website (showcase + enquiries) */
window.V1 = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const img = ZS.img, I = ZS.icon;
  const C = ZS.company;

  const swatches = (p) => (p.options && p.options.colour ? `<div class="swatches">${p.options.colour.map((c) => `<i style="background:${ZS.colourById(c).hex}" title="${ZS.colourById(c).name}"></i>`).join("")}</div>` : "");

  const productCard = (p, i = 0) => `
    <article class="card p-card" data-reveal data-delay="${(i % 4) * 0.05}">
      <div class="card-media">${p.badge ? `<span class="badge">${p.badge}</span>` : ""}<img loading="lazy" src="${img(p.image)}" alt="${p.name}">${p.photo ? `<img class="card-photo" loading="lazy" src="${img(p.photo)}" alt="${p.name}, real photo">` : ""}</div>
      <div class="card-body">
        <div class="p-meta"><span>${ZS.catById(p.category).name}</span>${swatches(p)}</div>
        <h3>${p.name}</h3>
        <p>${p.short}</p>
        <div class="p-actions" style="margin-top:1.2rem">
          <button class="btn btn-ghost btn-sm" data-view="${p.id}">Details</button>
          <a class="btn btn-sm" href="contact.html?product=${p.id}#quote">Enquire</a>
        </div>
      </div>
    </article>`;

  const catCard = (c, i) => `
    <a class="cat-card" href="products.html#${c.id}" data-reveal data-delay="${(i % 3) * 0.06}">
      <img loading="lazy" src="${img(c.image)}" alt="">
      <span class="go">${I("arrowUR")}</span>
      <h3>${c.name}</h3><p>${c.blurb}</p>
    </a>`;

  const svcIcons = { rollforming: "roof", processing: "cog", structures: "building", machinery: "machine", paints: "paint", delivery: "truck" };
  const svcCard = (s, i) => `
    <div class="svc" data-reveal data-delay="${(i % 3) * 0.06}" style="background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.1)">
      <div class="ico" style="background:rgba(59,108,240,.15);color:#9db6ff">${I(svcIcons[s.id])}</div>
      <span class="num">0${i + 1}</span><h3 style="margin-top:.4rem">${s.name}</h3><p style="color:#a9b6d6">${s.text}</p>
    </div>`;

  const quote = (t) => `
    <div class="quote-card" data-reveal><div class="stars">★★★★★</div><p>“${t.text}”</p>
      <div class="who"><span class="av">${t.name[0]}</span><div><b>${t.name}</b><small>${t.role}</small></div></div></div>`;

  // ---------------------------------------------------------- product modal
  function modal() {
    let m = $("#pModal");
    if (m) return m;
    m = document.createElement("div"); m.className = "modal"; m.id = "pModal";
    m.innerHTML = `<div class="modal-box"><button class="icon-btn modal-close" aria-label="Close">${I("close")}</button><div class="modal-content"></div></div>`;
    document.body.append(m);
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest(".modal-close")) m.classList.remove("open"); });
    addEventListener("keydown", (e) => e.key === "Escape" && m.classList.remove("open"));
    return m;
  }
  function openProduct(id) {
    const p = ZS.byId(id), m = modal();
    const specs = Object.entries(p.specs || {}).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("");
    const opts = p.options || {};
    const optHtml = [
      opts.colour ? `<div><b class="lbl">Colours</b><div class="chips" style="margin-top:.5rem">${opts.colour.map((c) => { const o = ZS.colourById(c); return `<span class="chip"><i style="background:${o.hex}"></i>${o.name}</span>`; }).join("")}</div></div>` : "",
      opts.gauge ? `<div><b class="lbl">Gauges</b><div class="chips" style="margin-top:.5rem">${opts.gauge.map((g) => `<span class="chip">${g.label}</span>`).join("")}</div></div>` : "",
      opts.size ? `<div><b class="lbl">Sizes</b><div class="chips" style="margin-top:.5rem">${opts.size.map((g) => `<span class="chip">${g.label}</span>`).join("")}</div></div>` : "",
    ].join("");
    m.querySelector(".modal-content").innerHTML = `
      <div class="pm">
        <div class="pm-media">${ZS.gallery(p, img, p.name)}</div>
        <div class="pm-body">
          <span class="eyebrow">${ZS.catById(p.category).name}${p.brand ? " · " + p.brand : ""}</span>
          <h2 style="font-size:1.9rem">${p.name}</h2>
          <p class="muted">${p.desc}</p>
          <div style="display:grid;gap:1rem;margin:1.2rem 0">${optHtml}</div>
          <table class="spec">${specs}</table>
          <div class="flex gap wrap mt-2">
            <a class="btn btn-red" href="contact.html?product=${p.id}#quote">Request a quote</a>
            <a class="btn btn-wa" target="_blank" rel="noopener" href="${ZS.waLink(`Hello ZS International, I'm interested in ${p.name}. Please send me price and availability.`)}">${ZS.waIcon} WhatsApp</a>
          </div>
        </div>
      </div>`;
    ZS.bindGallery(m);
    m.classList.add("open");
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (b) openProduct(b.dataset.view); });

  // ---------------------------------------------------------- pages
  function home() {
    $("#cats").innerHTML = ZS.categories.map(catCard).join("") + `
      <a class="cat-card" href="services.html" data-reveal data-delay=".12"><img loading="lazy" src="${img("assets/img/photos/steel-erection.webp")}" alt=""><span class="go">${I("arrowUR")}</span><h3>Steel Structure Building</h3><p>Design, fabrication and erection of warehouses, factories and steel houses.</p></a>`;
    $("#colours").innerHTML = ZS.colours.map((c) => `<span class="chip"><i style="background:${c.hex}"></i>${c.name}</span>`).join("");
    $("#featured").innerHTML = ZS.products.filter((p) => p.featured).slice(0, 4).map(productCard).join("");
    $("#services").innerHTML = ZS.services.map(svcCard).join("");
    $("#quotes").innerHTML = ZS.testimonials.map(quote).join("");
    $("#waCta").href = ZS.waLink("Hello ZS International, I'd like a quotation.");
  }

  function products() {
    const wrap = $("#catalogue");
    wrap.innerHTML = ZS.categories.map((c) => `
      <section class="cat-block" id="${c.id}">
        <div class="section-head" style="margin-bottom:2rem"><div><span class="eyebrow">${c.name}</span><h2 class="mb-0" style="font-size:clamp(1.6rem,2.6vw,2.2rem)">${c.blurb}</h2></div></div>
        <div class="grid grid-4">${ZS.products.filter((p) => p.category === c.id).map(productCard).join("")}</div>
      </section>`).join("");
    const f = $("#filters");
    f.innerHTML = `<button class="filter active" data-f="all">All products</button>` + ZS.categories.map((c) => `<button class="filter" data-f="${c.id}">${c.name}</button>`).join("");
    f.addEventListener("click", (e) => {
      const b = e.target.closest(".filter"); if (!b) return;
      f.querySelectorAll(".filter").forEach((x) => x.classList.toggle("active", x === b));
      wrap.querySelectorAll(".cat-block").forEach((s) => (s.hidden = b.dataset.f !== "all" && s.id !== b.dataset.f));
      ZS.animate(); ScrollTrigger?.refresh();
    });
    $("#q").addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase().trim();
      wrap.querySelectorAll(".p-card").forEach((card) => (card.hidden = q && !card.textContent.toLowerCase().includes(q)));
      wrap.querySelectorAll(".cat-block").forEach((s) => (s.hidden = q && !s.querySelector(".p-card:not([hidden])")));
    });
    if (location.hash) { const b = f.querySelector(`[data-f="${location.hash.slice(1)}"]`); b && b.click(); }
    const v = new URLSearchParams(location.search).get("view"); if (v && ZS.byId(v)) setTimeout(() => openProduct(v), 300);
  }

  function services() {
    $("#svcList").innerHTML = ZS.services.map((s, i) => `
      <div class="split ${i % 2 ? "rev" : ""}" style="margin-bottom:clamp(3rem,7vw,6rem)">
        <div data-reveal><span class="num">0${i + 1}</span><h2 style="margin-top:.6rem">${s.name}</h2><p class="lead">${s.text}</p>
          <a class="btn btn-dark mt-1" href="contact.html?service=${s.id}#quote">Discuss your project ${I("arrow")}</a></div>
        <div class="frame" data-reveal data-delay=".08" style="aspect-ratio:4/3"><img loading="lazy" src="${img(s.image)}" alt="${s.name}"></div>
      </div>`).join("");
  }

  function contact() {
    $("#hours").innerHTML = C.hours.map(([d, h]) => `<div class="flex between" style="padding:.55rem 0;border-bottom:1px dashed var(--line)"><span>${d}</span><b>${h}</b></div>`).join("");
    // ---- spec-based quotation items
    const wrap = $("#qItems");
    const prodOptions = `<option value="">Choose a product or service</option>` + ZS.categories.map((c) => `<optgroup label="${c.name}">${ZS.products.filter((p) => p.category === c.id).map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}</optgroup>`).join("") + `<optgroup label="Services">${ZS.services.map((s) => `<option value="svc:${s.id}">${s.name}</option>`).join("")}</optgroup>`;
    const isRoof = (p) => p && p.category === "roofing";
    const specFields = (p) => {
      if (!p) return `<div class="field q-wide"><label>Details</label><input data-k="details" placeholder="Size, scope or anything we should know"></div>`;
      const o = p.options || {}; let h = "";
      if (o.colour) { const nm = "c_" + p.id + "_" + Math.random().toString(36).slice(2, 8); h += `<div class="field"><label>Colour <span class="q-sw-name">${ZS.colourById(o.colour[0]).name}</span></label><div class="q-sw" role="radiogroup">${o.colour.map((c, i) => { const col = ZS.colourById(c); return `<label title="${col.name}"><input type="radio" data-k="colour" name="${nm}" value="${col.name}" aria-label="${col.name}" ${i ? "" : "checked"}><i style="background:${col.hex}"></i></label>`; }).join("")}</div></div>`; }
      if (o.gauge) h += `<div class="field"><label>Gauge (thickness)</label><select data-k="gauge">${o.gauge.map((g) => `<option ${g.id === "0.40" ? "selected" : ""}>${g.label}</option>`).join("")}</select></div>`;
      if (o.size) h += `<div class="field"><label>Size</label><select data-k="size">${o.size.map((z) => `<option>${z.label}</option>`).join("")}</select></div>`;
      if (isRoof(p)) h += `<div class="field"><label>Number of sheets</label><input data-k="sheets" type="number" min="1" value="20"></div><div class="field"><label>Length per sheet (m)</label><input data-k="length" type="number" min="0.5" step="0.1" value="4.2"></div>`;
      else if (p.quoteOnly) h += `<div class="field"><label>Units</label><input data-k="qty" type="number" min="1" value="1"></div>`;
      else h += `<div class="field"><label>Quantity <small class="muted">(${p.unit})</small></label><input data-k="qty" type="number" min="1" value="1"></div>`;
      return h;
    };
    const addRow = (pid) => {
      const row = document.createElement("div"); row.className = "q-item";
      row.innerHTML = `<div class="q-top"><select data-k="product" aria-label="Product">${prodOptions}</select><button type="button" class="q-del" aria-label="Remove item">×</button></div><div class="q-spec"></div>`;
      wrap.append(row);
      const s = row.querySelector("select"), spec = row.querySelector(".q-spec");
      const draw = () => { spec.innerHTML = s.value.startsWith("svc:") ? specFields(null) : s.value ? specFields(ZS.byId(s.value)) : ""; };
      s.addEventListener("change", draw);
      spec.addEventListener("change", (e) => { if (e.target.matches('[data-k="colour"]')) { const n = spec.querySelector(".q-sw-name"); if (n) n.textContent = e.target.value; } });
      row.querySelector(".q-del").addEventListener("click", () => { if (wrap.children.length > 1) row.remove(); else { s.value = ""; draw(); } });
      if (pid) s.value = pid; draw();
    };
    const describe = () => [...wrap.children].map((row) => {
      const v = (k) => { const el = row.querySelector(`[data-k="${k}"]${k === "colour" ? ":checked" : ""}`); return el ? el.value : ""; };
      const id = v("product"); if (!id) return null;
      const name = id.startsWith("svc:") ? ZS.services.find((x) => "svc:" + x.id === id).name : ZS.byId(id).name;
      const parts = [v("colour"), v("gauge"), v("size")].filter(Boolean);
      if (v("sheets")) parts.push(`${v("sheets")} sheets × ${v("length")} m (${(+v("sheets") * +v("length")).toFixed(1)} m)`);
      else if (v("qty")) parts.push(`qty ${v("qty")}`);
      if (v("details")) parts.push(v("details"));
      return `${name}${parts.length ? " – " + parts.join(", ") : ""}`;
    }).filter(Boolean);
    const qp = new URLSearchParams(location.search);
    addRow(qp.get("product") || (qp.get("service") ? "svc:" + qp.get("service") : ""));
    $("#qAdd").addEventListener("click", () => addRow());
    $("#quoteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const items = describe();
      if (!items.length) { ZS.toast("Choose at least one product or service."); return; }
      const d = Object.fromEntries(new FormData(e.target));
      const list = JSON.parse(localStorage.getItem("zs_v1_enquiries") || "[]");
      const ref = "ENQ-" + String(Date.now()).slice(-6);
      list.unshift({ ref, name: d.name, phone: d.phone, email: d.email, location: d.location, product: items.join("; "), items, message: d.message, date: new Date().toISOString() });
      localStorage.setItem("zs_v1_enquiries", JSON.stringify(list));
      e.target.reset(); wrap.innerHTML = ""; addRow();
      $("#formDone").hidden = false; $("#formDone").querySelector("b").textContent = ref;
      $("#formDone").scrollIntoView({ behavior: "smooth", block: "center" });
      ZS.toast("Enquiry sent. Our sales team will call you back shortly.");
    });
    $("#waSend").addEventListener("click", () => {
      const d = Object.fromEntries(new FormData($("#quoteForm")));
      const items = describe();
      open(ZS.waLink(`Hello ZS International, I'd like a quotation.\nName: ${d.name || ""}\nPhone: ${d.phone || ""}\nDelivery to: ${d.location || ""}\n\n${items.length ? items.map((x, i) => `${i + 1}. ${x}`).join("\n") : "General enquiry"}${d.message ? "\n\n" + d.message : ""}`), "_blank");
    });
  }

  return { home, products, services, contact, openProduct, productCard };
})();
