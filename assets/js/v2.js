/* Version 2 — online shop, checkout, tracking, calculators */
window.V2 = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const img = ZS.img, I = ZS.icon, C = ZS.company, M = ZS.money;
  const qs = new URLSearchParams(location.search);
  const S = () => DB.settings();
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const viewer = () => import(new URL(ZS.base + "assets/js/viewer3d.js?v=" + (document.currentScript?.src.split("v=")[1] || Date.now()), location.href).href);
  const HAS3D = ["h-beam", "i-beam", "c-purlin", "z-purlin", "angle-bar", "flat-bar", "square-tube", "rect-tube", "round-pipe", "steel-plate", "roof-ibr", "roof-longspan", "roof-corrugated", "roof-selflock", "roof-steptile"];

  // ---------------------------------------------------------------- helpers
  const priceFrom = (p) => Math.round(p.price * Math.min(...[...(p.options?.gauge || [{ f: 1 }])].map((g) => g.f)) * Math.min(...[...(p.options?.size || [{ f: 1 }])].map((s) => s.f)));
  const stockTag = (p) => {
    if (p.quoteOnly) return `<span class="stock">Available on order</span>`;
    if (p.stock <= 0) return `<span class="stock out">Out of stock</span>`;
    if (p.stock <= p.reorder) return `<span class="stock low">Low stock</span>`;
    return `<span class="stock">In stock</span>`;
  };
  const swatches = (p) => (p.options?.colour ? `<div class="swatches">${p.options.colour.map((c) => `<i style="background:${ZS.colourById(c).hex}" title="${ZS.colourById(c).name}"></i>`).join("")}</div>` : "");
  const defaultOpt = (p) => {
    const o = {};
    if (p.options?.colour) o.colour = p.options.colour[0];
    if (p.options?.gauge) o.gauge = (p.options.gauge.find((g) => g.id === "0.40") || p.options.gauge[0]).id;
    if (p.options?.size) o.size = p.options.size[Math.min(1, p.options.size.length - 1)].id;
    return o;
  };
  const isRoof = (p) => p.category === "roofing" && !p.quoteOnly;

  const card = (p, i = 0) => `
    <article class="card p-card" data-reveal data-delay="${(i % 4) * 0.05}">
      <a href="product.html?id=${p.id}" class="card-media" style="display:block">${p.badge ? `<span class="badge">${p.badge}</span>` : ""}<img loading="lazy" src="${img(p.image)}" alt="${esc(p.name)}">${p.photo ? `<img class="card-photo" loading="lazy" src="${img(p.photo)}" alt="${esc(p.name)}, real photo">` : ""}</a>
      <div class="card-body">
        <div class="p-meta"><span>${ZS.catById(p.category).name}</span>${swatches(p)}</div>
        <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
        <div class="flex between center p-foot" style="margin:.7rem 0 1rem">
          ${p.quoteOnly ? `<div class="p-price" style="margin:0"><b style="font-size:1.05rem">Price on request</b></div>` : `<div class="p-price" style="margin:0"><span>from</span><b>${M(priceFrom(p))}</b><span>${p.unit}</span></div>`}
        </div>
        <div class="flex between center" style="margin-bottom:1rem">${stockTag(p)}${HAS3D.includes(p.id) ? `<span class="badge grey">${I("cube")} 3D</span>` : ""}</div>
        <div class="p-actions">
          <a class="btn btn-ghost btn-sm" href="product.html?id=${p.id}">${p.quoteOnly ? "Details" : "Configure"}</a>
          ${p.quoteOnly ? `<a class="btn btn-sm" href="quote.html?product=${p.id}">Get quote</a>` : `<button class="btn btn-sm" data-quick="${p.id}">${isRoof(p) ? "Add" : "Add to cart"}</button>`}
        </div>
      </div>
    </article>`;
  ZS.v2card = card;

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-quick]"); if (!b) return;
    const p = ZS.byId(b.dataset.quick);
    if (isRoof(p)) { location.href = `product.html?id=${p.id}`; return; }
    DB.addToCart(p.id, defaultOpt(p), 1);
    ZS.toast(`${p.name} added to cart`);
  });

  function announce() {
    const a = S().announcement;
    if (!a) return;
    const el = document.createElement("div"); el.className = "announce"; el.innerHTML = `<b>●</b> ${esc(a)}`;
    const hdr = $(".topbar"); hdr && hdr.after(el);
  }

  // ---------------------------------------------------------------- home
  async function home() {
    announce();
    const feat = ZS.products.filter((p) => p.featured && p.active !== false).slice(0, 4);
    $("#featured").innerHTML = feat.map(card).join("");
    $("#cats").innerHTML = ZS.categories.map((c, i) => `<a class="cat-card" href="shop.html?cat=${c.id}" data-reveal data-delay="${(i % 3) * 0.06}" style="min-height:260px"><img loading="lazy" src="${img(c.image)}" alt=""><span class="go">${I("arrowUR")}</span><h3>${c.name}</h3><p>${ZS.products.filter((p) => p.category === c.id).length} products</p></a>`).join("") + `<a class="cat-card" href="quote.html?product=svc:structures" data-reveal data-delay=".12" style="min-height:260px"><img loading="lazy" src="${img("assets/img/photos/steel-erection.webp")}" alt=""><span class="go">${I("arrowUR")}</span><h3>Steel Structures</h3><p>Design, fabrication & erection</p></a>`;
    $("#quotes").innerHTML = ZS.testimonials.map((t) => `<div class="quote-card" data-reveal><div class="stars">★★★★★</div><p>“${t.text}”</p><div class="who"><span class="av">${t.name[0]}</span><div><b>${t.name}</b><small>${t.role}</small></div></div></div>`).join("");
    $("#faq").innerHTML = ZS.faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("");
    $("#projects").innerHTML = ZS.projects.slice(0, 3).map((p) => `<a class="proj" href="projects.html" data-reveal><img loading="lazy" src="${img(p.image)}" alt=""><div><span class="badge">${p.type}</span><h3>${p.title}</h3><small>${p.stats}</small></div></a>`).join("");
  }

  // ---------------------------------------------------------------- 3D studio
  const STUDIO = ["h-beam", "i-beam", "angle-bar", "flat-bar", "steel-plate", "c-purlin", "z-purlin", "square-tube", "rect-tube", "round-pipe", "roof-ibr", "roof-longspan", "roof-corrugated", "roof-selflock", "roof-steptile"];
  async function studio() {
    announce();
    const { mountViewer, SCHEMAS } = await viewer();
    const groups = ZS.categories.map((c) => [c, ZS.products.filter((p) => p.category === c.id && p.active !== false && STUDIO.includes(p.id))]).filter(([, ps]) => ps.length);
    const list = $("#studioList"), root = $("#studioViewer"), foot = $("#studioFoot");
    let cur = STUDIO.includes(qs.get("m")) ? qs.get("m") : "h-beam";
    list.innerHTML = groups.map(([c, ps]) => `<div class="studio-grp"><small>${c.name}</small>${ps.map((p) => `<button data-m="${p.id}"><img src="${img(p.image)}" alt=""><span>${esc(p.name)}</span></button>`).join("")}</div>`).join("");
    const open = (id) => {
      cur = id; const p = ZS.products.find((x) => x.id === id);
      $$("button", list).forEach((b) => b.classList.toggle("on", b.dataset.m === id));
      root.innerHTML = ""; spec = ""; mountViewer(root, id, p.category === "roofing" ? { colour: "brick" } : {});
      foot.innerHTML = `<div><b>${esc(p.name)}</b><small>${p.price ? `From ${ZS.money(p.price)} ${esc(p.unit || "")}` : "Price on request"}</small></div><div class="flex wrap" style="gap:.6rem"><a class="btn btn-ghost" id="stQuote" href="quote.html?product=${p.id}&spec=1">Ask for a quote</a><a class="btn btn-red" href="product.html?id=${p.id}">Order this ${I("arrow")}</a></div>`;
      history.replaceState(null, "", `studio.html?m=${id}`);
    };
    let spec = "";
    const FIN = { black: "Hot-rolled", galv: "Galvanised", bright: "Bright", primer: "Red-oxide primed" };
    root.addEventListener("v3d:change", (e) => {
      const d = e.detail, def = SCHEMAS[cur]; if (!def) return;
      const parts = Object.entries(def.params).map(([k, q]) => k === "L" ? `${q[0]} ${(d.values[k] / 1000).toFixed(2)} m` : `${q[0]} ${d.values[k]}${k === "t" && def.type === "sheet" ? " mm" : " mm"}`);
      if (def.type === "sheet") parts.push(`Colour: ${ZS.colourById?.(d.colour)?.name || d.colour}`); else if (d.finish) parts.push(`Finish: ${FIN[d.finish] || d.finish}`);
      if (d.kgm) parts.push(`${d.kgm.toFixed(2)} kg/m`);
      spec = parts.join(" · ");
    });
    foot.addEventListener("click", (e) => { if (e.target.closest("#stQuote")) sessionStorage.setItem("zs_spec", JSON.stringify({ pid: cur, spec: spec + " (from 3D Studio)" })); });
    list.addEventListener("click", (e) => { const b = e.target.closest("button[data-m]"); if (b && b.dataset.m !== cur) open(b.dataset.m); });
    open(cur);
  }

  // ---------------------------------------------------------------- shop
  function shop() {
    announce();
    const all = ZS.products.filter((p) => p.active !== false);
    let cat = qs.get("cat") || "all", q = qs.get("q") || "", sort = "featured";
    const side = $("#catList");
    side.innerHTML = [["all", "All products", all.length], ...ZS.categories.map((c) => [c.id, c.name, all.filter((p) => p.category === c.id).length])]
      .map(([id, n, k]) => `<button data-c="${id}" class="${id === cat ? "on" : ""}"><span>${n}</span><small>${k}</small></button>`).join("");
    side.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; cat = b.dataset.c; $$("button", side).forEach((x) => x.classList.toggle("on", x === b)); draw(); history.replaceState(null, "", cat === "all" ? "shop.html" : `shop.html?cat=${cat}`); });
    $("#q").value = q; $("#q").addEventListener("input", (e) => { q = e.target.value; draw(); });
    $("#sort").addEventListener("change", (e) => { sort = e.target.value; draw(); });
    $("#inStock").addEventListener("change", draw);
    function draw() {
      let list = all.filter((p) => (cat === "all" || p.category === cat) && (!q || (p.name + p.short + p.sku).toLowerCase().includes(q.toLowerCase())));
      if ($("#inStock").checked) list = list.filter((p) => p.quoteOnly || p.stock > 0);
      const by = { featured: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0), low: (a, b) => (a.quoteOnly ? 1e9 : priceFrom(a)) - (b.quoteOnly ? 1e9 : priceFrom(b)), high: (a, b) => priceFrom(b) - priceFrom(a), name: (a, b) => a.name.localeCompare(b.name) };
      list.sort(by[sort]);
      $("#count").textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
      $("#grid").innerHTML = list.length ? list.map(card).join("") : `<div class="empty" style="grid-column:1/-1">${I("search")}<p>No products match your search.</p></div>`;
      ZS.animate();
    }
    draw();
  }

  // ---------------------------------------------------------------- product
  function sizeValues(id, size) {
    const n = parseFloat(size);
    if (!n) return {};
    return {
      "h-beam": { h: n, b: n, tw: Math.round(n * 0.045 + 2), tf: Math.round(n * 0.07 + 2) },
      "i-beam": { h: n, b: Math.round(n * 0.5), tw: +(n * 0.028 + 1).toFixed(1), tf: +(n * 0.042 + 0.5).toFixed(1) },
      "c-purlin": { h: n }, "z-purlin": { h: n }, "angle-bar": { a: n, t: Math.max(3, Math.round(n / 12)) },
      "square-tube": { w: n }, "rect-tube": { w: n, h: Math.round(n / 2) }, "round-pipe": { d: n }, "steel-plate": { t: n },
    }[id] || {};
  }

  async function product() {
    announce();
    const p = ZS.byId(qs.get("id")) || ZS.products[0];
    document.title = `${p.name} | ZS International Shop`;
    const opt = defaultOpt(p);
    let len = 4.2, sheets = 20, qty = 1;
    const rel = ZS.products.filter((x) => x.category === p.category && x.id !== p.id && x.active !== false).slice(0, 4);
    const specs = Object.entries(p.specs || {}).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("");
    $("#crumbCat").textContent = ZS.catById(p.category).name; $("#crumbCat").href = `shop.html?cat=${p.category}`; $("#crumbName").textContent = p.name;
    $("#pd").innerHTML = `
      <div class="pd-media">
        <div class="flex between center wrap gap"><div class="pd-tabs" id="pdTabs"><button class="on" data-t="photo">${I("image")} Photo</button>${HAS3D.includes(p.id) ? `<button data-t="3d">${I("cube")} Interactive 3D</button>` : ""}</div>
          ${HAS3D.includes(p.id) ? `<small class="muted">Adjust every dimension in 3D</small>` : ""}</div>
        <div class="pd-photo" id="pdPhoto">${ZS.gallery(p, img, esc(p.name))}</div>
        <div id="pdViewer" hidden></div>
        <div id="specNote" hidden class="panel" style="padding:1.1rem 1.3rem;display:flex;gap:1rem;align-items:center;justify-content:space-between;flex-wrap:wrap">
          <div><b>Custom specification</b><br><small class="muted">Sized something non-standard? Send these exact dimensions to our sales team.</small></div>
          <div class="flex gap"><button class="btn btn-ghost btn-sm" id="specQuote">Add to quote</button><a class="btn btn-wa btn-sm" id="specWa" target="_blank" rel="noopener">${ZS.waIcon} Send spec</a></div>
        </div>
      </div>
      <div>
        <span class="eyebrow">${ZS.catById(p.category).name}${p.brand ? " · " + p.brand : ""} · SKU ${p.sku}</span>
        <h1>${esc(p.name)}</h1>
        <p class="lead" style="font-size:1.05rem">${p.desc}</p>
        <div class="flex between center wrap gap" style="margin:1.4rem 0">
          ${p.quoteOnly ? `<div class="price-big" style="font-size:1.6rem">Price on request</div>` : `<div class="price-big" id="price"></div>`}
          ${stockTag(p)}
        </div>
        <div id="opts"></div>
        ${p.quoteOnly ? `<div class="buy-box"><p class="mb-0">This item is priced per project (tonnage or configuration). Request a quote and our sales team will reply within one working day.</p><div class="buy-row"><a class="btn btn-red" href="quote.html?product=${p.id}">Request a quote</a><a class="btn btn-wa" target="_blank" rel="noopener" href="${ZS.waLink(`Hello ZS International, I'd like a price for ${p.name}.`)}">${ZS.waIcon} WhatsApp</a></div></div>`
        : `<div class="buy-box">
            ${isRoof(p) ? `<div class="form-row"><div class="field"><label>Number of sheets</label><input class="input" type="number" min="1" id="sheets" value="${sheets}"></div><div class="field"><label>Length per sheet (m)</label><input class="input" type="number" min="1" max="15" step="0.1" id="len" value="${len}"></div></div><small class="muted" id="metres"></small>`
            : `<div class="flex between center"><b>Quantity</b><div class="qty"><button type="button" data-d="-1">−</button><input id="qty" type="number" min="1" value="1"><button type="button" data-d="1">+</button></div></div>`}
            <div class="flex between center"><span class="muted">Line total</span><b class="price-big" style="font-size:1.5rem" id="lineTotal"></b></div>
            <div class="buy-row"><button class="btn btn-red" id="add">${I("cart")} Add to cart</button><button class="btn btn-dark" id="buy">Buy now</button></div>
            <a class="link-arrow" target="_blank" rel="noopener" id="waAsk" style="font-size:.9rem">Ask about this on WhatsApp ${I("arrow")}</a>
          </div>`}
        <div class="assure"><span>${I("truck")} Next-day delivery in Kumasi</span><span>${I("ruler")} Cut to your exact length</span><span>${I("shield")} Secure Paystack or MoMo</span><span>${I("phone")} Advice: ${C.phoneDisplay}</span></div>
        <h3 class="mt-2">Specifications</h3><table class="spec">${specs}</table>
      </div>`;
    ZS.bindGallery($("#pd"));
    $("#related").innerHTML = rel.map(card).join("");

    // options
    const og = $("#opts");
    function drawOpts() {
      const o = p.options || {};
      og.innerHTML = [
        o.colour ? `<div class="opt-group"><b>Colour <span>${ZS.colourById(opt.colour).name}</span></b><div class="opts">${o.colour.map((c) => `<button type="button" class="opt-sw ${c === opt.colour ? "on" : ""}" data-k="colour" data-v="${c}" title="${ZS.colourById(c).name}" style="background:${ZS.colourById(c).hex}"></button>`).join("")}</div></div>` : "",
        o.gauge ? `<div class="opt-group"><b>Gauge (thickness) <span>${opt.gauge} mm</span></b><div class="opts">${o.gauge.map((g) => `<button type="button" class="opt ${g.id === opt.gauge ? "on" : ""}" data-k="gauge" data-v="${g.id}">${g.label}</button>`).join("")}</div></div>` : "",
        o.size && o.size.length > 1 ? `<div class="opt-group"><b>Size</b><div class="opts">${o.size.map((g) => `<button type="button" class="opt ${g.id === opt.size ? "on" : ""}" data-k="size" data-v="${g.id}">${g.label}</button>`).join("")}</div></div>` : "",
      ].join("");
    }
    drawOpts();
    let v3 = null;
    og.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"); if (!b) return;
      opt[b.dataset.k] = b.dataset.v; drawOpts(); calc();
      if (v3) { if (b.dataset.k === "colour") v3.setColour(b.dataset.v); if (b.dataset.k === "gauge") v3.set("t", +b.dataset.v); if (b.dataset.k === "size") Object.entries(sizeValues(p.id, b.dataset.v)).forEach(([k, val]) => v3.set(k, val)); }
    });

    function units() { return isRoof(p) ? Math.round(+$("#sheets").value * +$("#len").value * 10) / 10 : +$("#qty").value || 1; }
    function calc() {
      if (p.quoteOnly) return;
      const u = DB.unitPrice(p, opt);
      $("#price").innerHTML = `${M(u)} <small>${p.unit}</small>`;
      const n = units();
      if (isRoof(p)) $("#metres").textContent = `${$("#sheets").value} sheets × ${$("#len").value} m = ${n} m of sheet`;
      $("#lineTotal").textContent = M(u * n);
      $("#waAsk").href = ZS.waLink(`Hello ZS International, I'm interested in ${p.name} (${DB.optLabel(p, opt)}), ${isRoof(p) ? `${$("#sheets").value} sheets × ${$("#len").value} m` : `qty ${n}`}. Is it available?`);
    }
    if (!p.quoteOnly) {
      calc();
      $("#pd").addEventListener("input", (e) => { if (["sheets", "len", "qty"].includes(e.target.id)) calc(); });
      $$(".qty button").forEach((b) => b.addEventListener("click", () => { const i = $("#qty"); i.value = Math.max(1, +i.value + +b.dataset.d); calc(); }));
      const add = () => { const o = { ...opt }; if (isRoof(p)) { o.length = +$("#len").value; o.sheets = +$("#sheets").value; } DB.addToCart(p.id, o, units()); };
      $("#add").addEventListener("click", () => { add(); ZS.toast(`${p.name} added to cart`); });
      $("#buy").addEventListener("click", () => { add(); location.href = "checkout.html"; });
    }

    // 3D tab
    const tabs = $("#pdTabs");
    async function show3d() {
      $$("button", tabs).forEach((x) => x.classList.toggle("on", x.dataset.t === "3d"));
      $("#pdPhoto").hidden = true; $("#pdViewer").hidden = false; $("#specNote").hidden = false;
      if (!v3) {
        const { mountViewer } = await viewer();
        const values = { ...sizeValues(p.id, opt.size) }; if (opt.gauge) values.t = +opt.gauge;
        v3 = mountViewer($("#pdViewer"), p.id, { values, colour: opt.colour || "blue" });
        $("#pdViewer").addEventListener("v3d:change", (e) => {
          const d = e.detail, txt = Object.entries(d.values).map(([k, val]) => `${k}=${val}`).join(", ");
          $("#specWa").href = ZS.waLink(`Hello ZS International, please quote this custom ${p.name}: ${txt} (mm), approx ${d.kgm.toFixed(2)} kg/m${d.colour && p.category === "roofing" ? ", colour " + d.colour : ""}.`);
          $("#specQuote").onclick = () => { sessionStorage.setItem("zs_spec", JSON.stringify({ pid: p.id, spec: `${txt} mm · ${d.kgm.toFixed(2)} kg/m` })); location.href = `quote.html?product=${p.id}&spec=1`; };
        });
        v3.set("L", v3.values.L);
      }
    }
    tabs.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.t === "3d") return show3d();
      $$("button", tabs).forEach((x) => x.classList.toggle("on", x === b));
      $("#pdPhoto").hidden = false; $("#pdViewer").hidden = true; $("#specNote").hidden = true;
    });
    if (location.hash === "#3d" && HAS3D.includes(p.id)) show3d();
  }

  // ---------------------------------------------------------------- cart
  function totals(lines, zoneFee = 0, method = "") {
    const sub = lines.reduce((a, l) => a + l.line, 0);
    const fee = method === "paystack" && S().customerPaysFee !== false ? Math.round(sub * (S().paystackFee || 1.95)) / 100 : 0;
    return { sub, fee, delivery: zoneFee, total: Math.round((sub + fee + zoneFee) * 100) / 100 };
  }
  const lineHtml = (l, edit = true) => `
    <div class="line"><img src="${img(l.p.image)}" alt="">
      <div><h4>${esc(l.p.name)}</h4><small>${l.label || "Standard"}${l.opt.sheets ? ` · ${l.opt.sheets} sheets` : ""}</small><small>${M(l.price)} ${l.p.unit}</small>
        ${edit ? `<div class="flex center gap" style="margin-top:.6rem"><div class="qty" style="transform:scale(.85);transform-origin:left"><button data-k="${l.key}" data-d="-1">−</button><input data-k="${l.key}" type="number" value="${l.qty}" min="1"><button data-k="${l.key}" data-d="1">+</button></div><button class="rm" data-rm="${l.key}">Remove</button></div>` : `<small>Qty ${l.qty}</small>`}
      </div><b>${M(l.line)}</b></div>`;

  function cart() {
    const wrap = $("#cart");
    function draw() {
      const lines = DB.cartLines();
      if (!lines.length) { wrap.innerHTML = `<div class="empty">${I("cart")}<h3>Your cart is empty</h3><p>Browse roofing sheets, steel and paints in the shop.</p><a class="btn" href="shop.html">Go to shop</a></div>`; return; }
      const t = totals(lines);
      wrap.innerHTML = `<div class="co"><div><div class="flex between center"><h2 style="font-size:1.6rem" class="mb-0">${lines.length} item${lines.length > 1 ? "s" : ""}</h2><a class="link-arrow" href="shop.html">Continue shopping ${I("arrow")}</a></div>${lines.map((l) => lineHtml(l)).join("")}</div>
        <aside class="panel summary"><h3>Order summary</h3><div class="sum-row"><span>Subtotal</span><b>${M(t.sub)}</b></div><div class="sum-row"><span>Delivery</span><span class="muted">Calculated at checkout</span></div><div class="sum-row total"><span>Estimated total</span><span>${M(t.sub)}</span></div>
          <a class="btn btn-red btn-block mt-1" href="checkout.html">Proceed to checkout</a>
          <a class="btn btn-ghost btn-block mt-1" href="quote.html?from=cart">Request a formal quotation instead</a>
          <p class="muted" style="font-size:.82rem;margin:1rem 0 0">Pay with Paystack (card, MoMo, bank) or order on WhatsApp and pay straight to our MoMo number with no processing fee.</p></aside></div>`;
    }
    wrap.addEventListener("click", (e) => {
      const d = e.target.closest("[data-d]"), r = e.target.closest("[data-rm]");
      if (d) { const l = DB.cart().find((x) => x.key === d.dataset.k); DB.setQty(l.key, l.qty + +d.dataset.d); draw(); }
      if (r) { DB.removeFromCart(r.dataset.rm); draw(); }
    });
    wrap.addEventListener("change", (e) => { if (e.target.dataset.k) { DB.setQty(e.target.dataset.k, +e.target.value); draw(); } });
    draw();
  }

  // ---------------------------------------------------------------- checkout
  function checkout() {
    if (!DB.cartLines().length && qs.get("tour") === "checkout") { const p = ZS.byId("roof-ibr"); DB.addToCart(p.id, { colour: p.options.colour[0], gauge: "0.40", length: 4.2, sheets: 20 }, 84); setTimeout(() => ZS.toast("We added a sample item to your cart so you can follow the guide"), 900); }
    const lines = DB.cartLines();
    if (!lines.length) { $("#co").innerHTML = `<div class="empty">${I("cart")}<h3>Your cart is empty</h3><a class="btn" href="shop.html">Go to shop</a></div>`; return; }
    const st = S();
    $("#zone").innerHTML = st.deliveryZones.map((z, i) => `<option value="${i}">${z.zone} · ${z.fee ? M(z.fee) : "Free"}</option>`).join("");
    $("#zone").value = 2;
    $("#momoNum").textContent = st.momo.number; $("#momoName").textContent = st.momo.name;
    $("#lines").innerHTML = lines.map((l) => lineHtml(l, false)).join("");
    const method = () => $("input[name=pay]:checked").value;
    function draw() {
      const z = st.deliveryZones[+$("#zone").value];
      const t = totals(lines, z.fee, method());
      const alt = totals(lines, z.fee, "paystack");
      $("#sum").innerHTML = `<div class="sum-row"><span>Subtotal</span><b>${M(t.sub)}</b></div><div class="sum-row"><span>Delivery</span><b>${t.delivery ? M(t.delivery) : "Free"}</b></div>${t.fee ? `<div class="sum-row"><span>Paystack processing (${st.paystackFee}%)</span><b>${M(t.fee)}</b></div>` : ""}<div class="sum-row total"><span>Total</span><span>${M(t.total)}</span></div>`;
      $("#saveNote").innerHTML = `Pay direct and save <b>${M(alt.fee)}</b> in processing fees.`;
      $("#payBtn").innerHTML = method() === "paystack" ? `${I("shield")} Pay ${M(t.total)} securely` : `${ZS.waIcon} Place order on WhatsApp`;
      $("#payBtn").className = `btn btn-block ${method() === "paystack" ? "btn-red" : "btn-wa"}`;
      return t;
    }
    $("#co").addEventListener("change", draw); draw();
    const me = ZS.acct && ZS.acct.me();
    if (me) {
      const f = $("#coForm"), ad = me.addresses.find((x) => x.def) || me.addresses[0];
      f.name.value = me.name; f.phone.value = me.phone; f.email.value = me.email;
      if (ad) { f.town.value = ad.town; f.address.value = ad.address; const zi = st.deliveryZones.findIndex((z) => z.zone === ad.zone); if (zi >= 0) { $("#zone").value = zi; draw(); } }
      if (me.addresses.length > 1) { const pick = document.createElement("div"); pick.className = "field"; pick.innerHTML = `<label>Saved address</label><select class="input" id="adPick">${me.addresses.map((x) => `<option value="${x.id}" ${x === ad ? "selected" : ""}>${esc(x.label)}: ${esc(x.town)}</option>`).join("")}</select>`; $("#zone").closest(".panel").querySelector("h3").after(pick);
        $("#adPick").onchange = (e) => { const x = me.addresses.find((y) => y.id === e.target.value); f.town.value = x.town; f.address.value = x.address; const zi = st.deliveryZones.findIndex((z) => z.zone === x.zone); if (zi >= 0) $("#zone").value = zi; draw(); }; }
      const note = document.createElement("div"); note.className = "acct-note"; note.innerHTML = `${I("user")} Signed in as <b>${esc(me.name)}</b>. This order will be saved to your account.`; f.querySelector(".panel").prepend(note);
    } else {
      const note = document.createElement("div"); note.className = "acct-note"; note.innerHTML = `Have an account? <a href="account.html?next=checkout.html">Sign in</a> to fill this in and keep your receipt. Or check out as a guest.`; $("#coForm .panel").prepend(note);
    }

    $("#coForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target));
      const z = st.deliveryZones[+d.zone], t = draw(), m = method();
      const base = { accountId: me ? me.id : undefined, customerName: d.name, phone: d.phone, email: d.email, town: d.town, address: d.address, notes: d.notes, zone: z.zone,
        items: lines.map((l) => ({ pid: l.pid, name: l.p.name, label: l.label, opt: l.opt, qty: l.qty, price: l.price, unit: l.p.unit })),
        subtotal: t.sub, fee: t.fee, delivery: t.delivery, total: t.total };
      if (m === "paystack") {
        paystack(d, t.total, (ref) => {
          const o = DB.placeOrder({ ...base, channel: "Website · Paystack", payment: "Paystack (" + ref.method + ")", paystackRef: ref.reference, status: "Paid", paid: t.total });
          if (d.email) DB.mail(d.email, `Order ${o.id} confirmed – ZS International`, DB.orderEmail(o));
          DB.mail("sales@zsinternational.com.gh", `New paid order ${o.id} (${M(o.total)})`, DB.orderEmail(o), "Internal alert");
          location.href = `order.html?id=${o.id}`;
        });
      } else {
        const o = DB.placeOrder({ ...base, channel: "Website · WhatsApp", payment: st.momo.network + " (direct)", payTo: `${st.momo.network} ${st.momo.number} (${st.momo.name})`, status: "New", paid: 0 });
        if (d.email) DB.mail(d.email, `Order ${o.id} received – payment details inside`, DB.orderEmail(o));
        DB.mail("sales@zsinternational.com.gh", `New WhatsApp order ${o.id} awaiting payment`, DB.orderEmail(o), "Internal alert");
        const msg = `*New order ${o.id}*\nName: ${d.name}\nPhone: ${d.phone}\nDelivery: ${z.zone}${d.address ? ", " + d.address : ""}\n\n${o.items.map((i) => `• ${i.name}${i.label ? " (" + i.label + ")" : ""} × ${i.qty} = ${M(i.qty * i.price)}`).join("\n")}\n\nDelivery: ${M(o.delivery)}\n*Total: ${M(o.total)}*\n\nI will pay to ${st.momo.network} ${st.momo.number} with reference ${o.id}.`;
        window.open(`https://wa.me/${st.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
        location.href = `order.html?id=${o.id}&wa=1`;
      }
    });
  }

  function paystack(d, amount, done) {
    const key = S().paystackPublicKey;
    if (key && /^pk_(test|live)_/.test(key)) {
      const go = () => {
        const h = PaystackPop.setup({ key, email: d.email || "customer@zsinternational.com.gh", amount: Math.round(amount * 100), currency: "GHS", ref: "ZSPS" + Date.now(),
          callback: (r) => done({ reference: r.reference, method: "live checkout" }), onClose: () => ZS.toast("Payment window closed") });
        h.openIframe();
      };
      if (window.PaystackPop) return go();
      const s = document.createElement("script"); s.src = "https://js.paystack.co/v1/inline.js"; s.onload = go; document.head.append(s); return;
    }
    // demo popup that mirrors Paystack's checkout
    let m = $("#psModal");
    if (!m) { m = document.createElement("div"); m.className = "modal"; m.id = "psModal"; document.body.append(m); }
    let tab = "momo";
    const body = () => tab === "card"
      ? `<div class="field"><label>Card number</label><input class="input" value="4084 0840 8408 4081" readonly></div><div class="form-row"><div class="field"><label>Expiry</label><input class="input" value="12 / 30" readonly></div><div class="field"><label>CVV</label><input class="input" value="408" readonly></div></div>`
      : tab === "momo" ? `<div class="field"><label>Network</label><select class="input"><option>MTN Mobile Money</option><option>Telecel Cash</option><option>AirtelTigo Money</option></select></div><div class="field"><label>Mobile number</label><input class="input" value="${esc(d.phone)}"></div>`
      : `<p class="muted mb-0">Pay by bank transfer to a one-time Paystack account number. Confirmation is instant.</p>`;
    const draw = () => { m.innerHTML = `<div class="ps-box"><div class="ps-head"><div><b>ZS International Ltd</b><small>${esc(d.email || d.phone)}</small></div><div style="text-align:right"><small>Pay</small><b>${M(amount)}</b></div></div>
      <div class="ps-body"><div class="ps-tabs">${[["momo", "Mobile Money"], ["card", "Card"], ["bank", "Bank"]].map(([k, t]) => `<button data-tab="${k}" class="${k === tab ? "on" : ""}">${t}</button>`).join("")}</div>${body()}
      <button class="btn btn-block ps-pay" id="psPay">Pay ${M(amount)}</button><button class="btn btn-ghost btn-block btn-sm" id="psCancel">Cancel</button></div>
      <div class="ps-foot">${I("shield")} Secured by Paystack · <b>Demo mode</b>: add a Paystack public key in Admin → Settings to use live test checkout</div></div>`; $(".ps-foot svg", m).style.cssText = "width:12px;display:inline;vertical-align:-2px"; };
    draw(); m.classList.add("open");
    m.onclick = (e) => {
      const t = e.target.closest("[data-tab]"); if (t) { tab = t.dataset.tab; draw(); return; }
      if (e.target.id === "psCancel" || e.target === m) { m.classList.remove("open"); return; }
      if (e.target.closest("#psPay")) {
        const b = $("#psPay"); b.disabled = true; b.textContent = tab === "momo" ? "Approve the prompt on your phone…" : "Processing…";
        setTimeout(() => { b.textContent = "Payment successful ✓"; setTimeout(() => done({ reference: "T" + Date.now(), method: { momo: "Mobile Money", card: "Card", bank: "Bank" }[tab] }), 600); }, 1800);
      }
    };
  }

  // ---------------------------------------------------------------- confirmation
  function order() {
    const o = DB.order(qs.get("id"));
    if (!o) { $("#order").innerHTML = `<div class="empty"><h3>Order not found</h3><a class="btn" href="track.html">Track an order</a></div>`; return; }
    const st = S(), wa = !o.paid;
    $("#order").innerHTML = `
      <div class="panel" style="max-width:860px;margin:auto">
        <div class="flex center gap" style="margin-bottom:1rem"><span style="width:54px;height:54px;border-radius:50%;background:${wa ? "#fff6d6" : "#e7f6ee"};color:${wa ? "#8a6a00" : "var(--green-600)"};display:grid;place-items:center">${I(wa ? "clock" : "check")}</span>
          <div><span class="eyebrow" style="margin:0">${wa ? "Awaiting payment" : "Payment received"}</span><h2 class="mb-0" style="font-size:1.9rem">Thank you, ${esc(o.customerName.split(" ")[0])}. Order ${o.id} is in.</h2></div></div>
        ${wa ? `<div class="buy-box" style="margin:1.4rem 0"><b>Complete payment to confirm your order</b>
            <div class="kv"><div><small>${st.momo.network}</small><b>${st.momo.number}</b></div><div><small>Account name</small><b>${st.momo.name}</b></div><div><small>Reference</small><b>${o.id}</b></div><div><small>Amount</small><b>${M(o.total)}</b></div></div>
            <small class="muted">Or bank transfer: ${st.bank.name}, ${st.bank.account} (${st.bank.accountName}). Send your payment screenshot on WhatsApp and we will confirm and start processing.</small>
            <div class="buy-row"><a class="btn btn-wa" target="_blank" rel="noopener" href="${ZS.waLink(`Hello ZS International, I have paid ${M(o.total)} for order ${o.id}.`)}">${ZS.waIcon} I have paid, notify sales</a></div></div>` : ""}
        <div class="kv" style="margin:1.4rem 0"><div><small>Order</small><b>${o.id}</b></div><div><small>Payment</small><b>${esc(o.payment)}</b></div><div><small>Delivery</small><b>${esc(o.zone || o.town)}</b></div><div><small>Total</small><b>${M(o.total)}</b></div></div>
        ${o.items.map((i) => `<div class="sum-row" style="border-bottom:1px solid var(--line);padding:.8rem 0"><span>${esc(i.name)}<br><small class="muted">${esc(i.label || "")} · Qty ${i.qty}</small></span><b>${M(i.qty * i.price)}</b></div>`).join("")}
        <div class="sum-row" style="padding-top:.8rem"><span>Delivery</span><b>${o.delivery ? M(o.delivery) : "Free"}</b></div>${o.fee ? `<div class="sum-row"><span>Paystack processing</span><b>${M(o.fee)}</b></div>` : ""}<div class="sum-row total"><span>Total</span><span>${M(o.total)}</span></div>
        <div class="flex gap wrap mt-2"><a class="btn" href="track.html?id=${o.id}&phone=${encodeURIComponent(o.phone)}">${I("truck")} Track this order</a><a class="btn btn-ghost" href="invoice.html?id=${o.id}">View ${o.paid ? "receipt" : "invoice"}</a>${o.email ? `<button class="btn btn-ghost" id="mailPrev">${I("mail")} Preview the email we sent</button>` : ""}</div>
      </div>`;
    $("#mailPrev")?.addEventListener("click", () => mailPreview(DB.get("outbox", []).find((m) => m.subject.includes(o.id) && m.to === o.email)));
  }
  function mailPreview(m) {
    if (!m) return;
    let el = $("#mailModal"); if (!el) { el = document.createElement("div"); el.className = "modal"; el.id = "mailModal"; document.body.append(el); el.addEventListener("click", (e) => { if (e.target === el || e.target.closest(".modal-close")) el.classList.remove("open"); }); }
    el.innerHTML = `<div class="modal-box" style="width:min(680px,100%)"><button class="icon-btn modal-close">${I("close")}</button><div style="padding:1.4rem 1.6rem;border-bottom:1px solid var(--line);font-size:.88rem"><div><span class="muted">From:</span> ZS International &lt;orders@zsinternational.com.gh&gt;</div><div><span class="muted">To:</span> ${esc(m.to)}</div><div><span class="muted">Subject:</span> <b>${esc(m.subject)}</b></div></div><div style="padding:1.6rem;background:var(--steel-50)">${m.html}</div></div>`;
    el.classList.add("open");
  }
  ZS.mailPreview = mailPreview;

  // ---------------------------------------------------------------- tracking
  const FLOW = ["New", "Paid", "Processing", "Ready", "Out for delivery", "Delivered"];
  const LABEL = { New: "Order placed", Paid: "Payment confirmed", Processing: "Cutting & processing", Ready: "Ready for dispatch", "Out for delivery": "Out for delivery", Delivered: "Delivered" };
  function track() {
    const recent = DB.get("orders", []).filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").slice(-1)[0];
    if (recent) $("#hint").innerHTML = `Demo: try <a href="#" id="try" style="text-decoration:underline">${recent.id}</a> with phone ${recent.phone}`;
    $("#try")?.addEventListener("click", (e) => { e.preventDefault(); $("#tid").value = recent.id; $("#tphone").value = recent.phone; $("#tForm").requestSubmit(); });
    $("#tForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const o = DB.order($("#tid").value), ph = $("#tphone").value.replace(/\D/g, "");
      const out = $("#tResult");
      if (!o || (ph && !o.phone.replace(/\D/g, "").endsWith(ph.slice(-7)))) { out.innerHTML = `<div class="panel tc"><h3>We couldn't find that order</h3><p class="muted">Check the order number on your SMS, email or WhatsApp message, or call ${C.phoneDisplay}.</p></div>`; return; }
      if (o.status === "Cancelled") { out.innerHTML = `<div class="panel"><h3>${o.id} was cancelled</h3><p class="muted">Call ${C.phoneDisplay} if you have any questions.</p></div>`; return; }
      const idx = FLOW.indexOf(o.status), when = (s) => (o.timeline || []).find((t) => t.s === s)?.at;
      const fmt = (d) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "");
      out.innerHTML = `<div class="panel track-card">
        <div class="flex between center wrap gap"><div><span class="eyebrow" style="margin:0">Order ${o.id}</span><h2 class="mb-0" style="font-size:1.7rem">${LABEL[o.status]}</h2></div><span class="badge ${o.status === "Delivered" ? "green" : "yellow"}" style="font-size:.85rem;padding:.5rem .9rem">${o.status === "Delivered" ? "Completed" : idx >= 4 ? "Arriving today" : "In progress"}</span></div>
        <ol class="timeline">${FLOW.map((s, i) => `<li class="${i <= idx ? "done" : ""} ${i === idx ? "now" : ""}"><i></i>${LABEL[s]}<small>${fmt(when(s)) || (i <= idx ? "" : "Pending")}</small></li>`).join("")}</ol>
        <div class="kv"><div><small>Placed</small><b>${fmt(o.date)}</b></div><div><small>Delivery to</small><b>${esc(o.zone || o.town)}</b></div><div><small>Payment</small><b>${o.paid ? "Paid" : "Awaiting payment"}</b></div><div><small>Total</small><b>${M(o.total)}</b></div></div>
        <table class="tbl"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Amount</th></tr></thead><tbody>${o.items.map((i) => `<tr><td>${esc(i.name)}<br><small class="muted">${esc(i.label || DB.optLabel(ZS.byId(i.pid) || {}, i.opt))}</small></td><td class="r">${i.qty}</td><td class="r">${M(i.qty * i.price)}</td></tr>`).join("")}</tbody></table>
        <div class="flex gap wrap"><a class="btn btn-ghost btn-sm" href="invoice.html?id=${o.id}">Invoice / receipt</a><a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="${ZS.waLink(`Hello, I'm asking about order ${o.id}.`)}">${ZS.waIcon} Ask about this order</a></div></div>`;
    });
    if (qs.get("id")) { $("#tid").value = qs.get("id"); $("#tphone").value = qs.get("phone") || ""; $("#tForm").requestSubmit(); }
  }

  // ---------------------------------------------------------------- account (phone lookup)
  function account() {
    const A = ZS.acct, root = $("#acct");
    const fmtD = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    const badge = (st) => `<span class="badge ${st === "Delivered" ? "green" : st === "New" ? "yellow" : st === "Cancelled" ? "grey" : ""}">${st}</span>`;
    function guest(tab = "in", err = "") {
      root.innerHTML = `<div class="acct-auth">
        <div class="panel acct-card"><div class="tabs" id="aTabs"><button data-t="in" class="${tab === "in" ? "on" : ""}">Sign in</button><button data-t="up" class="${tab === "up" ? "on" : ""}">Create account</button></div>
          ${err ? `<div class="acct-err">${esc(err)}</div>` : ""}
          ${tab === "in" ? `<form class="form" id="aIn"><div class="field"><label>Email</label><input name="email" type="email" required autocomplete="email"></div><div class="field"><label>Password</label><input name="password" type="password" required autocomplete="current-password"></div><button class="btn btn-red btn-block">Sign in</button></form>
            <button class="btn btn-ghost btn-block mt-1" id="aDemo">${I("user")} Use the demo account</button>`
          : `<form class="form" id="aUp"><div class="form-row"><div class="field"><label>Full name</label><input name="name" required autocomplete="name"></div><div class="field"><label>Phone / WhatsApp</label><input name="phone" type="tel" required placeholder="024 000 0000" autocomplete="tel"></div></div>
            <div class="field"><label>Email</label><input name="email" type="email" required autocomplete="email"></div><div class="field"><label>Password</label><input name="password" type="password" required minlength="6" autocomplete="new-password"><small class="hint">At least 6 characters.</small></div>
            <label class="check"><input type="checkbox" name="newsletter" checked> Send me new stock, price updates and offers by email</label>
            <button class="btn btn-red btn-block">Create my account</button></form>`}</div>
        <div class="acct-why"><h3>Why create an account?</h3><ul class="ticks"><li>Every order, receipt and invoice in one place, ready to print</li><li>Saved delivery addresses, so checkout takes seconds</li><li>Order updates and receipts by email</li><li>Reorder the same materials for your next job in one click</li></ul>
          <div class="panel acct-look"><b>No account?</b><small>Find orders with the phone number you used.</small><form id="aLook" class="flex gap"><input class="input" id="aphone" type="tel" required placeholder="024 000 0000"><button class="btn btn-dark">Find</button></form><div id="aResult"></div></div></div></div>`;
      $("#aTabs").onclick = (e) => { const b = e.target.closest("button"); if (b) guest(b.dataset.t); };
      $("#aIn")?.addEventListener("submit", async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); try { await A.signIn(d.email, d.password); done("Signed in"); } catch (x) { guest("in", x.message); } });
      $("#aUp")?.addEventListener("submit", async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); try { await A.signUp(d); done("Account created. Welcome!"); } catch (x) { guest("up", x.message); } });
      $("#aDemo")?.addEventListener("click", async () => { await A.demo(); done("Signed in to the demo account"); });
      $("#aLook").addEventListener("submit", (e) => {
        e.preventDefault(); const ph = $("#aphone").value.replace(/\D/g, "").slice(-9);
        const list = DB.get("orders", []).filter((o) => o.phone.replace(/\D/g, "").endsWith(ph)).reverse();
        $("#aResult").innerHTML = list.length ? `<div class="acct-mini">${list.slice(0, 6).map((o) => `<a href="invoice.html?id=${o.id}"><b>${o.id}</b><span>${fmtD(o.date)}</span>${badge(o.status)}<span>${M(o.total)}</span></a>`).join("")}</div>` : `<p class="muted mb-0">No orders for that number.</p>`;
      });
    }
    function done(msg) { ZS.toast(msg); const t = $("#tbAcct"); if (t && A.me()) t.lastChild.textContent = "Hi, " + A.me().name.split(" ")[0]; const go = qs.get("next"); if (go && /^[a-z]+\.html/.test(go)) location.href = go; else member(); }
    function member(tab = "orders") {
      const m = A.me(); if (!m) return guest();
      const os = A.orders(m), paid = os.filter((o) => o.paid >= o.total), spent = os.reduce((a, o) => a + o.total, 0), owed = os.reduce((a, o) => a + Math.max(0, o.total - o.paid), 0);
      const T = { orders: "Orders", receipts: "Receipts & invoices", addresses: "Addresses", emails: "Emails & preferences" };
      root.innerHTML = `<div class="acct-head"><div class="acct-av">${esc(m.name[0])}</div><div><h2 class="mb-0">${esc(m.name)}</h2><small class="muted">${esc(m.email)} · ${esc(m.phone)} · Customer since ${fmtD(m.created)}</small></div><button class="btn btn-ghost btn-sm" id="aOut">Sign out</button></div>
        <div class="acct-kpis"><div><small>Orders</small><b>${os.length}</b></div><div><small>Total spent</small><b>${M(spent)}</b></div><div><small>Balance owed</small><b class="${owed ? "down" : ""}">${M(owed)}</b></div><div><small>Saved addresses</small><b>${m.addresses.length}</b></div></div>
        <div class="tabs" id="mTabs">${Object.entries(T).map(([k, v]) => `<button data-t="${k}" class="${k === tab ? "on" : ""}">${v}</button>`).join("")}</div>
        <div id="mBody" class="mt-2"></div>`;
      const body = $("#mBody");
      if (tab === "orders") body.innerHTML = os.length ? `<div class="acct-orders">${os.map((o) => `<div class="panel acct-order"><div class="acct-o-top"><div><b>${o.id}</b><small>${fmtD(o.date)} · ${esc(o.channel || "")}</small></div>${badge(o.status)}<b class="acct-o-total">${M(o.total)}</b></div>
          <div class="acct-o-items">${o.items.slice(0, 3).map((i) => `<span>${esc(i.name)} × ${i.qty}</span>`).join("")}${o.items.length > 3 ? `<span>+${o.items.length - 3} more</span>` : ""}</div>
          <div class="flex gap wrap"><a class="btn btn-sm" href="track.html?id=${o.id}&phone=${encodeURIComponent(o.phone)}">${I("truck")} Track</a><a class="btn btn-ghost btn-sm" href="invoice.html?id=${o.id}">${o.paid >= o.total ? "Receipt" : "Invoice"}</a><button class="btn btn-ghost btn-sm" data-re="${o.id}">Buy again</button></div></div>`).join("")}</div>`
        : `<div class="panel tc"><h3>No orders yet</h3><p class="muted">Orders you place while signed in appear here.</p><a class="btn" href="shop.html">Start shopping</a></div>`;
      if (tab === "receipts") body.innerHTML = `<div class="panel"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Document</th><th>Date</th><th>Order</th><th class="r">Amount</th><th></th></tr></thead><tbody>${os.map((o) => { const p = o.paid >= o.total; return `<tr><td><b>${p ? "Receipt RCT" : "Invoice INV"}-${o.id.split("-")[1]}</b></td><td>${fmtD(o.date)}</td><td>${o.id}</td><td class="r">${M(o.total)}</td><td class="r"><a class="btn btn-ghost btn-xs" href="invoice.html?id=${o.id}" target="_blank">View / print</a></td></tr>`; }).join("") || `<tr><td colspan="5" class="muted tc">No documents yet.</td></tr>`}</tbody></table></div><small class="muted">${paid.length} receipts, ${os.length - paid.length} open invoices. Each one opens ready to print or save as PDF.</small></div>`;
      if (tab === "addresses") {
        const zones = S().deliveryZones;
        body.innerHTML = `<div class="acct-addr">${m.addresses.map((a) => `<div class="panel"><div class="flex between center"><b>${esc(a.label)}</b>${a.def ? `<span class="badge green">Default</span>` : `<button class="link-btn" data-def="${a.id}">Make default</button>`}</div><p class="mb-0">${esc(a.address)}<br><span class="muted">${esc(a.town)} · ${esc(a.zone)}</span></p><button class="link-btn danger" data-del="${a.id}">Remove</button></div>`).join("")}
          <form class="panel form" id="adF"><b>Add an address</b><div class="form-row"><div class="field"><label>Label</label><input name="label" required placeholder="Site, Home, Office"></div><div class="field"><label>Delivery zone</label><select name="zone">${zones.map((z) => `<option>${z.zone}</option>`).join("")}</select></div></div>
            <div class="field"><label>Town / area</label><input name="town" required placeholder="e.g. Ejisu, Bantama"></div><div class="field"><label>Address or landmark</label><input name="address" required placeholder="GhanaPost GPS or nearest landmark"></div><button class="btn btn-sm">Save address</button></form></div>`;
        $("#adF").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const ad = [...m.addresses, { id: "AD" + Date.now(), ...d, def: !m.addresses.length }]; A.update({ addresses: ad }); ZS.toast("Address saved"); member("addresses"); };
      }
      if (tab === "emails") {
        const inbox = A.inbox(m);
        body.innerHTML = `<div class="acct-mail"><form class="panel form" id="prF"><b>Email preferences</b>
            <label class="check"><input type="checkbox" name="orderEmails" ${m.orderEmails ? "checked" : ""}> Order confirmations, receipts and delivery updates</label>
            <label class="check"><input type="checkbox" name="newsletter" ${m.newsletter ? "checked" : ""}> New stock, price updates and offers</label>
            <div class="field"><label>Name</label><input name="name" value="${esc(m.name)}"></div><div class="field"><label>Phone</label><input name="phone" value="${esc(m.phone)}"></div><button class="btn btn-sm">Save</button></form>
          <div class="panel"><b>Emails from ZS International</b><small class="muted" style="display:block;margin:.2rem 0 .8rem">Sent to ${esc(m.email)}</small>${inbox.length ? `<div class="acct-inbox">${inbox.slice(0, 12).map((x, k) => `<details${k ? "" : " open"}><summary><b>${esc(x.subject)}</b><small>${fmtD(x.at)}</small></summary><div class="acct-mailbody">${x.html}</div></details>`).join("")}</div>` : `<p class="muted mb-0">No emails yet. Place an order or turn on offers to receive them.</p>`}</div></div>`;
        $("#prF").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); A.update({ name: d.name, phone: d.phone, orderEmails: !!d.orderEmails, newsletter: !!d.newsletter });
          if (d.newsletter) DB.subscribe(m.email, "account"); else DB.set("subscribers", DB.get("subscribers", []).filter((x) => x.email !== m.email));
          ZS.toast("Preferences saved"); member("emails"); };
      }
      $("#mTabs").onclick = (e) => { const b = e.target.closest("button"); if (b) member(b.dataset.t); };
      $("#aOut").onclick = () => { A.signOut(); ZS.toast("Signed out"); const t = $("#tbAcct"); if (t) t.lastChild.textContent = "Sign in / My orders"; guest(); };
      body.onclick = (e) => {
        const re = e.target.closest("[data-re]"), def = e.target.closest("[data-def]"), del = e.target.closest("[data-del]");
        if (re) { const o = os.find((x) => x.id === re.dataset.re); o.items.forEach((i) => { if (ZS.byId(i.pid)) DB.addToCart(i.pid, i.opt || {}, i.qty); }); ZS.toast("Items added to your cart"); setTimeout(() => (location.href = "cart.html"), 600); }
        if (def) { A.update({ addresses: m.addresses.map((a) => ({ ...a, def: a.id === def.dataset.def })) }); member("addresses"); }
        if (del) { A.update({ addresses: m.addresses.filter((a) => a.id !== del.dataset.del) }); member("addresses"); }
      };
    }
    A.me() ? member(qs.get("tab") || "orders") : guest(qs.get("tab") === "up" ? "up" : "in");
  }

  // ---------------------------------------------------------------- quote builder
  function quote() {
    const rows = $("#qRows");
    const opts = `<option value="">Select product</option>` + ZS.categories.map((c) => `<optgroup label="${c.name}">${ZS.products.filter((p) => p.category === c.id).map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}</optgroup>`).join("") + `<optgroup label="Services">${ZS.services.map((s) => `<option value="svc:${s.id}">${s.name}</option>`).join("")}</optgroup>`;
    const add = (pid = "", spec = "", qty = "") => { const r = document.createElement("div"); r.className = "form-row"; r.style.gridTemplateColumns = "1.1fr 1.6fr .5fr auto"; r.style.alignItems = "start"; r.innerHTML = `<select class="input" name="pid">${opts}</select><textarea class="input q-spec-in" name="spec" rows="${spec.length > 40 ? 3 : 1}" placeholder="Size, gauge, colour, length">${esc(spec)}</textarea><input class="input" name="qty" placeholder="Qty" value="${esc(qty)}"><button type="button" class="icon-btn" aria-label="Remove line">${I("close")}</button>`; r.querySelector("select").value = pid; rows.append(r); };
    rows.addEventListener("click", (e) => { if (e.target.closest(".icon-btn") && rows.children.length > 1) e.target.closest(".form-row").remove(); });
    $("#addRow").addEventListener("click", () => add());
    if (qs.get("from") === "cart") DB.cartLines().forEach((l) => add(l.pid, l.label + (l.opt.sheets ? ` · ${l.opt.sheets} sheets` : ""), l.qty));
    else if (qs.get("product")) { const sp = qs.get("spec") ? JSON.parse(sessionStorage.getItem("zs_spec") || "{}") : {}; add(qs.get("product"), sp.spec || ""); }
    if (!rows.children.length) add();
    $("#qForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target), pids = f.getAll("pid"), specs = f.getAll("spec"), qtys = f.getAll("qty");
      const items = pids.map((pid, i) => ({ pid, name: pid.startsWith("svc:") ? ZS.services.find((s) => "svc:" + s.id === pid)?.name : ZS.byId(pid)?.name, spec: specs[i], qty: qtys[i] })).filter((i) => i.pid);
      const qts = DB.get("quotations", []); const id = "QT-" + (3310 + qts.length + 1);
      qts.unshift({ id, date: new Date().toISOString(), customerName: f.get("name"), phone: f.get("phone"), email: f.get("email"), items: items.map((i) => ({ ...i, price: 0 })), status: "Requested", note: f.get("message"), site: f.get("site") });
      DB.set("quotations", qts); DB.log("Website", `Quotation request ${id} from ${f.get("name")}`);
      if (f.get("email")) DB.mail(f.get("email"), `We received your quotation request ${id}`, `<p>Hello ${esc(f.get("name"))},</p><p>Thanks for your request <b>${id}</b>. Our sales team will send an itemised quotation within one working day.</p><ul>${items.map((i) => `<li>${esc(i.name)} ${esc(i.spec)} × ${esc(i.qty)}</li>`).join("")}</ul><p>ZS International Limited · 054 581 1111</p>`);
      $("#qDone").hidden = false; $("#qDone b").textContent = id; e.target.reset(); rows.innerHTML = ""; add();
      $("#qDone").scrollIntoView({ behavior: "smooth", block: "center" }); ZS.toast(`Quotation request ${id} sent`);
    });
  }

  // ---------------------------------------------------------------- calculators
  // 3D roof preview: dimetric view of the building with the sheets laid on each slope.
  function roofDrawing({ L, W, pitch, oh, type, cover, perSlope, sheets, sheetLen, hex, ridge }) {
    const t = Math.tan((pitch * Math.PI) / 180), Hw = 3;
    const ax = [Math.cos(0.30), Math.sin(0.30)], ay = [-Math.cos(0.72) * 0.78, Math.sin(0.72) * 0.78];
    const P = (x, y, z) => [x * ax[0] + y * ay[0], x * ax[1] + y * ay[1] - z];
    const mix = (h, k) => { const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)); return `rgb(${c})`; };
    const x0 = -oh, x1 = L + oh;
    // roof slopes as [y_a, z_a, y_b, z_b] from eave to ridge (or high edge)
    let slopes, ends;
    if (type === "gable") {
      const zr = Hw + (W / 2) * t, ze = Hw - oh * t;
      slopes = [{ ya: -oh, za: ze, yb: W / 2, zb: zr, back: true }, { ya: W + oh, za: ze, yb: W / 2, zb: zr }];
      ends = [[L, 0, Hw], [L, W / 2, zr], [L, W, Hw]];
    } else {
      const zh = Hw + W * t;
      slopes = [{ ya: -oh, za: zh + oh * t, yb: W + oh, zb: Hw - oh * t, mono: true }];
      ends = [[L, 0, zh], [L, W, Hw]];
    }
    const pts = [], prim = [];
    const poly = (arr, fill, extra = "") => { const q = arr.map((v) => P(...v)); pts.push(...q); prim.push(`<polygon points="${q.map((v) => v.join(",")).join(" ")}" fill="${fill}" ${extra}/>`); };
    const line = (A, B, stroke, w = 1, extra = "") => { const a = P(...A), b = P(...B); prim.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`); };
    // ground shadow
    poly([[-oh - 0.8, -oh - 0.8, 0], [L + oh + 0.8, -oh - 0.8, 0], [L + oh + 0.8, W + oh + 1.2, 0], [-oh - 0.8, W + oh + 1.2, 0]], "rgba(10,26,63,.06)");
    // walls: front long wall (y = W) and right end wall (x = L)
    poly([[0, W, 0], [L, W, 0], [L, W, Hw], [0, W, Hw]], "#efe9df", 'stroke="#d8cfbf" stroke-width=".04"');
    poly([[L, 0, 0], [L, W, 0], ...ends.slice().reverse()].map((v, k) => v), "#ddd5c6", 'stroke="#cbbfac" stroke-width=".04"');
    // door and windows on the front wall
    const door = Math.min(L * 0.5, L - 1.2);
    poly([[door - 0.45, W, 0], [door + 0.45, W, 0], [door + 0.45, W, 2.1], [door - 0.45, W, 2.1]], "#6b4a33");
    for (let x = 1.4; x < L - 1; x += 3) if (Math.abs(x - door) > 1.4) poly([[x - 0.6, W, 1.0], [x + 0.6, W, 1.0], [x + 0.6, W, 2.1], [x - 0.6, W, 2.1]], "#9fb6cf", 'stroke="#fff" stroke-width=".06"');
    // slopes with the sheets
    for (const sl of slopes) {
      const base = sl.back ? mix(hex, -0.28) : sl.mono ? mix(hex, -0.06) : hex;
      poly([[x0, sl.ya, sl.za], [x1, sl.ya, sl.za], [x1, sl.yb, sl.zb], [x0, sl.yb, sl.zb]], base);
      const n = Math.max(1, Math.round((x1 - x0) / cover));
      const step = (x1 - x0) / n, rib = Math.max(1, Math.round(cover / 0.2));
      for (let k = 0; k <= n; k++) {
        const x = x0 + k * step;
        if (k && k < n) line([x, sl.ya, sl.za], [x, sl.yb, sl.zb], mix(hex, -0.45), 0.05);
        if (k < n) for (let r = 1; r < rib; r++) { const xr = x + (r * step) / rib; line([xr, sl.ya, sl.za], [xr, sl.yb, sl.zb], mix(hex, sl.back ? -0.4 : 0.25), 0.025); }
      }
      line([x0, sl.ya, sl.za], [x1, sl.ya, sl.za], mix(hex, -0.5), 0.06);
    }
    if (type === "gable") { const zr = slopes[0].zb; line([x0 - 0.05, W / 2, zr + 0.04], [x1 + 0.05, W / 2, zr + 0.04], mix(hex, -0.55), 0.22, 'stroke-linecap="round"'); }
    // fit
    const xs = pts.map((v) => v[0]), ys = pts.map((v) => v[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const k = 520 / Math.max(maxX - minX, (maxY - minY) * 1.7), pad = 54;
    const T = (v) => [((v[0] - minX) * k + pad).toFixed(1), ((v[1] - minY) * k + pad).toFixed(1)];
    const vw = (maxX - minX) * k + pad * 2, vh = (maxY - minY) * k + pad * 2 + 34;
    const body = prim.join("").replace(/(points|x1|y1|x2|y2|stroke-width)="([^"]+)"/g, (m, at, v) => {
      if (at === "points") return `points="${v.split(" ").map((q) => T(q.split(",").map(Number)).join(",")).join(" ")}"`;
      if (at === "stroke-width") return `stroke-width="${(+v * k).toFixed(2)}"`;
      return m;
    }).replace(/x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/g, (m, a, b, c, d) => { const A = T([+a, +b]), B = T([+c, +d]); return `x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"`; });
    // dimension lines on the ground, outside the building
    const dim = (A, B, off, label) => {
      const a = T(P(...A)), b = T(P(...B)), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = (-dy / len) * off, ny = (dx / len) * off;
      const p1 = [+a[0] + nx, +a[1] + ny], p2 = [+b[0] + nx, +b[1] + ny], mx = (p1[0] + p2[0]) / 2 + nx * 0.9, my = (p1[1] + p2[1]) / 2 + ny * 0.9;
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      return `<g class="rd-dim"><line x1="${a[0]}" y1="${a[1]}" x2="${p1[0]}" y2="${p1[1]}"/><line x1="${b[0]}" y1="${b[1]}" x2="${p2[0]}" y2="${p2[1]}"/><line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" marker-start="url(#rdA)" marker-end="url(#rdA)"/><text x="${mx}" y="${my}" transform="rotate(${ang} ${mx} ${my})" dominant-baseline="middle" text-anchor="middle">${label}</text></g>`;
    };
    const dims = dim([0, W + oh + 0.4, 0], [L, W + oh + 0.4, 0], 18, `${L} m`) + dim([L + oh + 0.4, W, 0], [L + oh + 0.4, 0, 0], 18, `${W} m`);
    const cap = `${sheets} sheets${type === "gable" ? ` · ${perSlope} per slope` : ""} · ${sheetLen} m long · ${pitch}° pitch${ridge ? ` · ridge ${ridge.toFixed(1)} m` : ""}`;
    return `<svg viewBox="0 0 ${vw.toFixed(0)} ${vh.toFixed(0)}" class="roof-svg" role="img" aria-label="Roof preview: ${cap}"><defs><marker id="rdA" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9" fill="none" stroke="#4c5566" stroke-width="1.6"/></marker></defs>${body}${dims}<text class="rd-cap" x="${vw / 2}" y="${vh - 16}" text-anchor="middle">${cap}</text></svg>`;
  }
  const COVER = { "roof-ibr": 0.686, "roof-longspan": 1.0, "roof-corrugated": 0.762, "roof-selflock": 0.38, "roof-steptile": 1.0 };
  async function calculator() {
    const tabs = $("#cTabs");
    tabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("button", tabs).forEach((x) => x.classList.toggle("on", x === b)); $$("[data-pane]").forEach((p) => (p.hidden = p.dataset.pane !== b.dataset.p)); if (b.dataset.p === "steel") steel(); });
    // roofing
    const prof = $("#rProfile");
    prof.innerHTML = Object.keys(COVER).map((id) => `<option value="${id}">${ZS.byId(id).name}</option>`).join("");
    const gauge = $("#rGauge"), colour = $("#rColour");
    const syncOpts = () => { const p = ZS.byId(prof.value); gauge.innerHTML = p.options.gauge.map((g) => `<option value="${g.id}">${g.label}</option>`).join(""); gauge.value = p.options.gauge.find((g) => g.id === "0.40") ? "0.40" : p.options.gauge[0].id; colour.innerHTML = p.options.colour.map((c) => `<option value="${c}">${ZS.colourById(c).name}</option>`).join(""); };
    prof.addEventListener("change", syncOpts); syncOpts();
    let last = null;
    function roof() {
      const L = +$("#rL").value, W = +$("#rW").value, pitch = +$("#rP").value, oh = +$("#rO").value, type = $("#rType").value;
      const p = ZS.byId(prof.value), cover = COVER[p.id], cos = Math.cos((pitch * Math.PI) / 180);
      const slopes = type === "gable" ? 2 : 1;
      const rafter = (type === "gable" ? W / 2 + oh : W + 2 * oh) / cos;
      const sheetLen = Math.ceil(rafter * 10) / 10;
      const perSlope = Math.ceil((L + 2 * oh) / cover);
      const sheets = perSlope * slopes, metres = Math.round(sheets * sheetLen * 10) / 10;
      const area = metres * cover, ridge = type === "gable" ? L + 2 * oh : 0;
      const opt = { colour: colour.value, gauge: gauge.value, length: sheetLen, sheets };
      const unit = DB.unitPrice(p, opt), cost = unit * metres;
      last = { p, opt, metres };
      $("#rOut").innerHTML = `<span class="lbl" style="color:#9db6ff">Estimated roofing</span><div class="big">${sheets} sheets</div><div>${sheetLen} m each · ${p.name}, ${gauge.value} mm, ${ZS.colourById(colour.value).name}</div>
        <div><div class="rrow"><span>Total sheet length</span><b>${metres} m</b></div><div class="rrow"><span>Roof area covered</span><b>${area.toFixed(1)} m²</b></div>${ridge ? `<div class="rrow"><span>Ridge capping</span><b>${Math.ceil(ridge / 2.4)} × 2.4 m</b></div>` : ""}<div class="rrow"><span>Roofing screws (approx.)</span><b>${Math.ceil(area * 6 / 100) * 100}</b></div><div class="rrow"><span>Purlins at 1.2 m centres</span><b>${(Math.ceil(rafter / 1.2) + 1) * slopes} runs × ${(L + 2 * oh).toFixed(1)} m</b></div><div class="rrow" style="border:0"><span>Sheets cost</span><b style="font-size:1.3rem">${M(cost)}</b></div></div>
        <div class="flex gap wrap"><button class="btn btn-red" id="rAdd">${I("cart")} Add ${sheets} sheets to cart</button><a class="btn btn-ghost light" href="quote.html?product=${p.id}">Get a full quote</a></div>`;
      $("#rSvg").innerHTML = roofDrawing({ L, W, pitch, oh, type, cover, perSlope, sheets, sheetLen, hex: ZS.colourById(colour.value).hex, ridge });
    }
    $("#roofForm").addEventListener("input", roof); roof();
    $("#rOut").addEventListener("click", (e) => { if (e.target.closest("#rAdd")) { DB.addToCart(last.p.id, last.opt, last.metres); ZS.toast("Roofing sheets added to cart"); } });

    // paint
    const pp = $("#pProd"); pp.innerHTML = ZS.products.filter((p) => p.category === "paints" && /emulsion|exterior|gloss|primer/.test(p.id)).map((p) => `<option value="${p.id}">${p.name}</option>`).join("");
    function paint() {
      const L = +$("#pL").value, W = +$("#pW").value, H = +$("#pH").value, doors = +$("#pD").value, wins = +$("#pWi").value, coats = +$("#pC").value;
      const area = Math.max(0, 2 * (L + W) * H - doors * 1.9 - wins * 1.5) * coats;
      const p = ZS.byId(pp.value), cov = p.id === "paint-primer" || p.id === "paint-gloss" ? 12 : 10;
      const litres = Math.ceil(area / cov), big = p.options.size.reduce((a, s) => (s.f > a.f ? s : a)), bigL = parseFloat(big.label);
      const n = Math.max(1, Math.ceil(litres / bigL));
      $("#pOut").innerHTML = `<span class="lbl" style="color:#9db6ff">You'll need about</span><div class="big">${litres} litres</div><div>${n} × ${big.label} of ${p.name}</div><div><div class="rrow"><span>Paintable area × coats</span><b>${area.toFixed(1)} m²</b></div><div class="rrow"><span>Coverage used</span><b>${cov} m² per litre</b></div><div class="rrow" style="border:0"><span>Estimated cost</span><b style="font-size:1.3rem">${M(DB.unitPrice(p, { size: big.id }) * n)}</b></div></div><button class="btn btn-red" id="pAdd">${I("cart")} Add ${n} to cart</button>`;
      $("#pAdd").onclick = () => { DB.addToCart(p.id, { size: big.id }, n); ZS.toast("Paint added to cart"); };
    }
    $("#paintForm").addEventListener("input", paint); paint();

    // steel weight with live 3D
    let sv = null;
    async function steel() {
      if (sv) return;
      const sel = $("#sSec"); const ids = ["h-beam", "i-beam", "c-purlin", "z-purlin", "angle-bar", "flat-bar", "square-tube", "rect-tube", "round-pipe", "steel-plate"];
      sel.innerHTML = ids.map((id) => `<option value="${id}">${ZS.byId(id).name}</option>`).join("");
      const { mountViewer } = await viewer();
      let kgm = 0;
      const upd = () => { const t = kgm * +$("#sLen").value * +$("#sPcs").value; $("#sOut").innerHTML = `<span class="lbl" style="color:#9db6ff">Total weight</span><div class="big">${t >= 1000 ? (t / 1000).toFixed(2) + " t" : t.toFixed(1) + " kg"}</div><div><div class="rrow"><span>Weight per metre</span><b>${kgm.toFixed(2)} kg/m</b></div><div class="rrow"><span>Per piece (${$("#sLen").value} m)</span><b>${(kgm * +$("#sLen").value).toFixed(1)} kg</b></div><div class="rrow" style="border:0"><span>Truck loads (25 t)</span><b>${Math.max(1, Math.ceil(t / 25000))}</b></div></div><small style="color:#a9b6d6">Steel density 7,850 kg/m³. Drag the sliders on the model to match any section.</small>`; };
      const mount = () => { $("#sViewer").innerHTML = ""; sv = mountViewer($("#sViewer"), sel.value, { autoRotate: false }); };
      $("#sViewer").addEventListener("v3d:change", (e) => { kgm = e.detail.kgm; upd(); });
      sel.addEventListener("change", mount); $("#steelForm").addEventListener("input", upd);
      mount();
    }
    if (qs.get("tab")) tabs.querySelector(`[data-p="${qs.get("tab")}"]`)?.click();
  }

  // ---------------------------------------------------------------- invoice / receipt (shared with admin)
  const UOM = (u = "") => ({ "per metre": "M", "per sheet": "SHT", "per tonne": "TON", "per machine": "UNIT", "per 6 m length": "LEN 6 m", "per 4 L tin": "TIN 4 L", "per 20 L bucket": "BKT 20 L", "per 20 kg bucket": "BKT 20 kg", "per 20 kg pail": "PAIL 20 kg", "per 25 kg pail": "PAIL 25 kg" })[u] || u.replace(/^per /, "").toUpperCase() || "PCS";
  function words(n) {
    const a = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"], t = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
    const h = (x) => (x >= 100 ? a[Math.floor(x / 100)] + " hundred" + (x % 100 ? " and " : "") : "") + (x % 100 < 20 ? a[x % 100] : t[Math.floor(x % 100 / 10)] + (x % 10 ? "-" + a[x % 10] : ""));
    if (!n) return "zero"; const parts = []; [[1e9, "billion"], [1e6, "million"], [1e3, "thousand"], [1, ""]].forEach(([v, w]) => { const k = Math.floor(n / v) % 1000; if (k) parts.push(h(k) + (w ? " " + w : "")); });
    const last = Math.floor(n) % 1000; if (parts.length > 1 && last && last < 100) return parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1]; return parts.join(", ");
  }
  const inWords = (amt) => { const c = Math.floor(amt + 1e-6), p = Math.round((amt - c) * 100); return (words(c) + " Ghana cedi" + (c === 1 ? "" : "s") + (p ? ", " + words(p) + " pesewa" + (p === 1 ? "" : "s") : "") + " only").replace(/^./, (x) => x.toUpperCase()); };
  ZS.inWords = inWords;
  // Ghana VAT (VAT Act 2025): prices are tax-inclusive; NHIL 2.5% + GETFund 2.5% + VAT 15% on the net value = 20%
  ZS.taxSplit = (gross, st) => { const t = st.tax || {}; if (!t.registered) return null; const net = gross / 1.2; return { net, nhil: net * 0.025, getf: net * 0.025, vat: net * 0.15 }; };

  function invoice() {
    const o = DB.order(qs.get("id"));
    if (!o) { $("#inv").innerHTML = `<div class="empty"><h3>Document not found</h3></div>`; return; }
    const st = S(), paid = o.paid >= o.total, t = st.tax || {};
    const d = new Date(o.date), dt = (x) => x.toLocaleDateString("en-GB"), cust = (DB.get("customers", []).find((c) => c.id === o.customer)) || {};
    const no = o.id.split("-")[1], taxable = o.subtotal + (o.delivery || 0), tx = ZS.taxSplit(taxable, st);
    const lines = o.items.map((i) => { const p = ZS.byId(i.pid) || {}; return { ...i, sku: p.sku || "", uom: UOM(i.unit || p.unit) }; });
    $("#inv").innerHTML = `<div class="print-sheet inv2">
      <div class="inv-head"><div class="flex center gap"><img src="${img("assets/img/logo/zs-mark.svg")}" width="64" alt=""><div><b class="inv-co">ZS INTERNATIONAL LIMITED</b><small>${C.address}<br>${C.phoneDisplay} · ${C.email}</small>${t.tin ? `<small><b>TIN / VAT No.</b> ${esc(t.tin)}</small>` : ""}</div></div>
        <div class="inv-title"><h2>${paid ? "RECEIPT" : tx ? "TAX INVOICE" : "INVOICE"}</h2><span class="stamp ${paid ? "" : "due"}">${paid ? "PAID" : "DUE"}</span></div></div>
      <div class="inv-boxes">
        <div class="inv-box"><dl><dt>Client</dt><dd><b>${esc(o.customerName)}</b></dd><dt>Client ID</dt><dd>${esc(o.customer || "Walk-in")}</dd><dt>Phone</dt><dd>${esc(o.phone || "")}</dd>${cust.type ? `<dt>Account</dt><dd>${esc(cust.type)}</dd>` : ""}<dt>Served by</dt><dd>${esc(o.servedBy || ((o.channel || "").startsWith("Website") ? "Online shop" : "Sales desk"))}</dd></dl></div>
        <div class="inv-box"><dl><dt>${paid ? "Receipt no." : "Invoice no."}</dt><dd><b>${paid ? "RCT" : "INV"}-${no}</b></dd><dt>Order ref.</dt><dd>${o.id}</dd><dt>Date</dt><dd>${dt(d)}</dd><dt>Currency</dt><dd>GHS (Ghana cedi)</dd><dt>Point of sale</dt><dd>${esc(o.channel || "Showroom")}</dd><dt>Payment</dt><dd>${esc(o.payment)}</dd></dl></div>
      </div>
      <div class="tbl-wrap"><table class="tbl inv-tbl"><thead><tr><th>#</th><th>Item code</th><th>Description</th><th>UOM</th><th class="r">Qty</th><th class="r">Unit price</th><th class="r">Disc %</th><th class="r">Amount</th></tr></thead><tbody>
      ${lines.map((i, k) => `<tr><td>${k + 1}</td><td class="mono">${esc(i.sku)}</td><td><b>${esc(i.name)}</b>${i.label ? `<br><small class="muted">${esc(i.label)}</small>` : ""}</td><td>${esc(i.uom)}</td><td class="r">${i.qty.toLocaleString("en-GB")}</td><td class="r">${M(i.price)}</td><td class="r">${i.disc ? i.disc + "%" : "0"}</td><td class="r">${M(i.qty * i.price * (1 - (i.disc || 0) / 100))}</td></tr>`).join("")}
      ${o.delivery ? `<tr><td></td><td class="mono">DEL</td><td><b>Delivery</b><br><small class="muted">${esc(o.zone || o.town || "")}</small></td><td>TRIP</td><td class="r">1</td><td class="r">${M(o.delivery)}</td><td class="r">0</td><td class="r">${M(o.delivery)}</td></tr>` : ""}</tbody></table></div>
      <div class="inv-foot">
        <div class="inv-words"><small>Amount in words</small><b>${inWords(o.total)}</b>
          ${tx ? `<p class="muted">All prices include NHIL, GETFund levy and VAT.</p>` : ""}
          ${paid ? "" : `<div class="buy-box mt-1"><b>Payment details</b><small>${st.momo.network}: ${st.momo.number} (${st.momo.name})<br>${st.bank.name}: ${st.bank.account} (${st.bank.accountName})<br>Use <b>${o.id}</b> as your reference.</small></div>`}</div>
        <div class="inv-totals">
          ${tx ? `<div class="sum-row"><span>Net before tax</span><b>${M(tx.net)}</b></div><div class="sum-row"><span>NHIL 2.5%</span><b>${M(tx.nhil)}</b></div><div class="sum-row"><span>GETFund levy 2.5%</span><b>${M(tx.getf)}</b></div><div class="sum-row"><span>VAT 15%</span><b>${M(tx.vat)}</b></div>` : `<div class="sum-row"><span>Subtotal</span><b>${M(o.subtotal)}</b></div>${o.delivery ? `<div class="sum-row"><span>Delivery</span><b>${M(o.delivery)}</b></div>` : ""}`}
          ${o.fee ? `<div class="sum-row"><span>Paystack processing fee</span><b>${M(o.fee)}</b></div>` : ""}
          <div class="sum-row total"><span>Total${tx ? " (tax incl.)" : ""}</span><span>${M(o.total)}</span></div>
          <div class="sum-row"><span>Amount paid</span><b>${M(o.paid)}</b></div><div class="sum-row"><span>Balance due</span><b class="${o.total - o.paid > 0 ? "down" : ""}">${M(Math.max(0, o.total - o.paid))}</b></div></div>
      </div>
      <div class="inv-box inv-del"><b>Delivery address</b><dl><dt>Name</dt><dd>${esc(o.customerName)}</dd><dt>Contact</dt><dd>${esc(o.phone || "")}</dd><dt>Town / city</dt><dd>${esc(o.address || o.town || "Pick-up at yard")}</dd><dt>Zone</dt><dd>${esc(o.zone || "")}</dd><dt>Region</dt><dd>Ashanti</dd><dt>Country</dt><dd>Ghana</dd></dl></div>
      <div class="inv-sign"><div><span></span><small>Received by (name & signature)</small></div><div><span></span><small>For ZS International Limited</small></div></div>
      <p class="inv-terms">Goods remain the property of ZS International Limited until paid in full. Sheets cut to length cannot be returned. Check all items on delivery.</p>
      <div class="inv-print"><span>ZS International business system</span><span>Printed on ${new Date().toLocaleString("en-GB")} · Page 1 / 1</span></div></div>
      <div class="flex gap mt-2 no-print"><button class="btn" onclick="print()">Print / save as PDF</button><a class="btn btn-ghost" href="track.html?id=${o.id}&phone=${encodeURIComponent(o.phone)}">Track order</a></div>`;
  }

  // ---------------------------------------------------------------- simple pages
  function projects() { $("#projects").innerHTML = ZS.projects.map((p) => `<a class="proj" data-reveal href="quote.html"><img loading="lazy" src="${img(p.image)}" alt=""><div><span class="badge">${p.type}</span><h3>${p.title}</h3><small>${p.stats}</small></div></a>`).join(""); }
  function services() {
    $("#svcList").innerHTML = ZS.services.map((s, i) => `<div class="split ${i % 2 ? "rev" : ""}" style="margin-bottom:clamp(3rem,7vw,6rem)"><div data-reveal><span class="num">0${i + 1}</span><h2 style="margin-top:.6rem">${s.name}</h2><p class="lead">${s.text}</p><a class="btn btn-dark mt-1" href="quote.html?product=svc:${s.id}">Request this service ${I("arrow")}</a></div><div class="frame" data-reveal data-delay=".08" style="aspect-ratio:4/3"><img loading="lazy" src="${img(s.image)}" alt="${s.name}"></div></div>`).join("");
  }
  function orgTree(staff) {
    const kids = (id) => staff.filter((s) => s.reports === id);
    const node = (s) => `<li><div class="org-node ${s.reports ? "" : "top"}" data-dept="${s.dept}"><b>${esc(s.name)}</b><small>${esc(s.role)}</small></div>${kids(s.id).length ? `<ul>${kids(s.id).map(node).join("")}</ul>` : ""}</li>`;
    return `<ul>${staff.filter((s) => !s.reports).map(node).join("")}</ul>`;
  }
  ZS.orgTree = orgTree;
  function about() { $("#org").innerHTML = orgTree(DB.get("staff", [])); }
  function contact() {
    $("#hours").innerHTML = C.hours.map(([d, h]) => `<div class="flex between" style="padding:.55rem 0;border-bottom:1px dashed var(--line)"><span>${d}</span><b>${h}</b></div>`).join("");
    $("#cForm").addEventListener("submit", (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
      const list = DB.get("messages", []); list.unshift({ id: "MSG-" + Date.now().toString().slice(-6), at: new Date().toISOString(), ...d, status: "New" }); DB.set("messages", list);
      if (d.email) DB.mail(d.email, "Thanks for contacting ZS International", `<p>Hello ${esc(d.name)},</p><p>We received your message and will reply within one working day.</p><p>ZS International Limited</p>`);
      e.target.reset(); ZS.toast("Message sent. We'll reply within one working day.");
    });
  }

  return { home, studio, shop, product, cart, checkout, order, track, account, quote, calculator, invoice, projects, services, about, contact, announce, card };
})();
