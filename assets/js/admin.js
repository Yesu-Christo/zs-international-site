/* ZS International — Business Management System (demo).
   Every screen reads and writes the same DB as the public shop, so an order placed on the website
   appears here instantly, and a price change here shows on the website on the next page load. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const I = ZS.icon, M = ZS.money, MK = (n) => "GH₵ " + Math.round(n).toLocaleString("en-GH");
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmtD = (d, t) => new Date(d).toLocaleDateString("en-GB", t ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", year: "numeric" });
  const n0 = (n) => Math.round(n).toLocaleString("en-GH");
  const st = (s) => `<span class="st ${esc(s)}">${esc(s)}</span>`;
  const STATUSES = ["New", "Paid", "Processing", "Ready", "Out for delivery", "Delivered", "Cancelled"];
  let charts = [];
  const killCharts = () => { charts.forEach((c) => c.destroy()); charts = []; };
  const PALETTE = ["#1c3faa", "#d52a2f", "#f5c518", "#1f8a4c", "#6b7380", "#3b6cf0", "#8b2a1a"];

  // ---------------------------------------------------------------- auth + roles
  const ROLES = {
    "System Administrator": "*",
    Management: ["help", "profile", "media", "dashboard", "analytics", "orders", "quotes", "customers", "products", "inventory", "jobs", "suppliers", "finance", "newsletter", "content", "messages", "organogram", "activity"],
    Sales: ["help", "profile", "dashboard", "orders", "pos", "quotes", "customers", "products", "messages"],
    "Inventory/Store": ["help", "profile", "dashboard", "inventory", "products", "jobs", "suppliers"],
    Procurement: ["help", "profile", "dashboard", "suppliers", "inventory", "products"],
    Finance: ["help", "profile", "dashboard", "analytics", "orders", "finance", "customers", "quotes"],
  };
  const me = () => JSON.parse(sessionStorage.getItem("zs_admin") || "null");
  const can = (r) => { const u = me(); if (!u) return false; const p = ROLES[u.role]; return p === "*" || p.includes(r); };
  // staff passwords: SHA-256 hashed in this demo; demo users that never set one use the demo password below
  const DEMO_PW = "demo1234";
  async function pwHash(s) { if (crypto.subtle) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("zs-staff:" + s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); } let h = 0; for (const c of "zs-staff:" + s) h = (h * 31 + c.charCodeAt(0)) | 0; return "w" + h; }
  const pwOk = async (u, pw) => (await pwHash(pw)) === (u.pass || (await pwHash(DEMO_PW)));
  const session = (u) => { const { pass, ...pub } = u; sessionStorage.setItem("zs_admin", JSON.stringify(pub)); };
  const saveUser = (id, patch) => { const all = DB.get("users", []); const u = all.find((x) => x.id === id); Object.assign(u, patch); DB.set("users", all); if (me() && me().id === id) session(u); return u; };
  const avatar = (u, cls = "av") => u.photo ? `<span class="${cls}" style="background:url('${u.photo}') center/cover"></span>` : `<span class="${cls}">${esc((u.name || "?")[0])}</span>`;
  const strong = (pw) => pw.length >= 8 && /\d/.test(pw) && /[a-z]/i.test(pw);
  function photoInput(input, cb) { input.onchange = () => { const f = input.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const c = document.createElement("canvas"), k = 160; c.width = c.height = k; const m = Math.min(img.width, img.height); c.getContext("2d").drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, k, k); cb(c.toDataURL("image/jpeg", 0.85)); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); }; }

  const NAV = [
    ["Overview", [["dashboard", "Dashboard", "spark"], ["analytics", "Sales analytics", "calc"]]],
    ["Sales", [["orders", "Orders", "cart"], ["pos", "New sale (POS)", "box"], ["quotes", "Quotations", "ruler"], ["customers", "Customers", "user"]]],
    ["Operations", [["products", "Products & prices", "beam"], ["inventory", "Inventory", "building"], ["jobs", "Processing jobs", "cog"], ["suppliers", "Suppliers & POs", "truck"]]],
    ["Finance", [["finance", "Finance", "shield"]]],
    ["Marketing", [["newsletter", "Newsletter & email", "mail"], ["media", "Gallery & media", "box"], ["content", "Website & socials", "spark"], ["messages", "Messages", "phone"]]],
    ["Company", [["organogram", "Organogram", "user"], ["profile", "My profile", "user"], ["users", "Users & roles", "shield"], ["activity", "Activity log", "clock"], ["settings", "Settings", "cog"], ["help", "Staff guides", "spark"]]],
  ];

  function login(msg = "") {
    const users = DB.get("users", []).filter((u) => u.active !== false);
    document.body.innerHTML = `<div class="login">
      <div class="login-art"><div class="flex center gap"><img src="../../assets/img/logo/zs-mark.svg" width="56" alt=""><div><b style="font-family:var(--font-display);font-size:1.1rem">ZS INTERNATIONAL</b><br><small style="letter-spacing:.2em;color:#8fa0c8">BUSINESS SYSTEM</small></div></div>
        <div><h1>Run the yard, the shop and the books from one screen.</h1><p>Orders, inventory, quotations, invoices, processing jobs, suppliers, finance and analytics, connected to the website in real time.</p></div>
        <small style="color:#6f7ea6">Demo build by TOPMAN CODE · data is sample data stored in this browser</small></div>
      <div class="login-form"><form id="lf">
        <div><h2 style="font-size:1.8rem;margin-bottom:.3rem">Sign in</h2><p class="muted mb-0">Use your staff email and password.</p></div>
        ${msg ? `<div class="login-err">${esc(msg)}</div>` : ""}
        <div class="field"><label>Email</label><input id="lem" name="email" class="input" type="email" required autocomplete="username"></div>
        <div class="field"><label>Password</label><input id="lpw" name="password" class="input" type="password" required autocomplete="current-password"></div>
        <button class="btn btn-red btn-block">Sign in</button>
        <div class="login-demo"><small class="muted">Demo: fill in a department's login (password <b>${DEMO_PW}</b> unless it was changed)</small><div class="role-pick">${users.map((u) => `<button type="button" data-em="${esc(u.email)}">${esc(u.role)}</button>`).join("")}</div></div>
        <a class="link-arrow" href="../index.html" style="justify-self:center">${I("arrow")} Back to the website</a></form></div></div>`;
    $(".login-demo").onclick = (e) => { const b = e.target.closest("[data-em]"); if (!b) return; $("#lem").value = b.dataset.em; $("#lpw").value = DEMO_PW; $$(".login-demo button").forEach((x) => x.classList.toggle("on", x === b)); };
    $("#lf").addEventListener("submit", async (e) => {
      e.preventDefault();
      const em = $("#lem").value.trim().toLowerCase(), pw = $("#lpw").value;
      const u = DB.get("users", []).find((x) => x.email.toLowerCase() === em);
      if (!u || !(await pwOk(u, pw))) { DB.log(em || "Unknown", "Failed sign-in attempt"); return login("Email or password is not correct."); }
      if (u.active === false) return login("This account has been deactivated. Ask the system administrator.");
      saveUser(u.id, { lastLogin: new Date().toISOString() }); session(u); DB.log(u.name, "Signed in");
      location.hash = u.mustChange ? "#profile" : "#dashboard"; shell();
      if (u.mustChange) setTimeout(() => ZS.toast("Please set a new password to replace the temporary one"), 400);
    });
  }

  function shell() {
    const u = me();
    const pending = DB.get("orders", []).filter((o) => o.status === "New").length;
    const low = DB.get("products", []).filter((p) => p.stock <= p.reorder).length;
    const msgs = DB.get("messages", []).filter((m) => m.status === "New").length + JSON.parse(localStorage.getItem("zs_v1_enquiries") || "[]").length;
    const badge = { orders: pending, inventory: low, messages: msgs };
    document.body.innerHTML = `<div class="adm">
      <aside class="adm-side" id="side"><div class="adm-brand"><img src="../../assets/img/logo/zs-mark.svg" alt=""><div><b>ZS INTERNATIONAL</b><small>Business system</small></div></div>
        <nav class="adm-nav">${NAV.map(([g, items]) => { const its = items.filter(([k]) => can(k)); return its.length ? `<h6>${g}</h6>` + its.map(([k, t, ic]) => `<a href="#${k}" data-r="${k}">${I(ic)}${t}${badge[k] ? `<span class="pill">${badge[k]}</span>` : ""}</a>`).join("") : ""; }).join("")}
          <h6>Website</h6><a href="../index.html" target="_blank">${I("arrowUR")}Open the shop</a></nav>
        <div class="adm-user"><a href="#profile" class="adm-me" title="My profile">${avatar(u)}<div><b>${esc(u.name)}</b><small>${esc(u.role)}</small></div></a><button id="out">Sign out</button></div></aside>
      <div class="adm-main"><div class="adm-top"><button class="icon-btn adm-menu" id="menu">${I("menu")}</button><h1 id="title"></h1><span class="sp"></span>
        <label class="search"><span>${I("search")}</span><input class="input" id="gq" placeholder="Search orders, customers, products"></label>
        <a class="btn btn-red btn-sm" href="#pos">+ New sale</a></div>
        <div class="adm-body" id="view"></div></div></div>
      <div class="drawer" id="drawer"><div class="drawer-box"><div class="drawer-head"><h3 id="dTitle"></h3><button class="icon-btn" id="dClose">${I("close")}</button></div><div class="drawer-body" id="dBody"></div></div></div>
      <div class="toasts" id="toasts"></div>`;
    $("#out").onclick = () => { DB.log(me().name, "Signed out"); sessionStorage.removeItem("zs_admin"); login(); };
    $("#menu").onclick = () => $("#side").classList.toggle("open");
    $("#dClose").onclick = closeDrawer; $("#drawer").onclick = (e) => e.target.id === "drawer" && closeDrawer();
    $("#gq").addEventListener("keydown", (e) => { if (e.key === "Enter") { sessionStorage.setItem("zs_q", e.target.value); location.hash = "#orders"; route(true); } });
    route();
  }
  const drawer = (title, html) => { $("#dTitle").innerHTML = title; $("#dBody").innerHTML = html; $("#drawer").classList.add("open"); };
  const closeDrawer = () => $("#drawer").classList.remove("open");

  function route(force) {
    if (!me()) return login();
    let r = location.hash.slice(1) || "dashboard";
    if (!can(r)) r = "dashboard";
    $$(".adm-nav a").forEach((a) => a.classList.toggle("on", a.dataset.r === r));
    ZS.products = DB.get("products", ZS.products);
    $("#side").classList.remove("open"); killCharts(); closeDrawer();
    const v = VIEWS[r]; $("#title").textContent = v.t; $("#view").innerHTML = ""; v.f($("#view")); scrollTo(0, 0);
  }
  addEventListener("hashchange", () => route());

  // ---------------------------------------------------------------- analytics core
  const orders = () => DB.get("orders", []);
  const live = (days) => { const from = Date.now() - days * 864e5; return orders().filter((o) => o.status !== "Cancelled" && new Date(o.date) >= from); };
  function stats(days) {
    const list = live(days), prev = orders().filter((o) => o.status !== "Cancelled" && new Date(o.date) >= Date.now() - 2 * days * 864e5 && new Date(o.date) < Date.now() - days * 864e5);
    const rev = list.reduce((a, o) => a + o.total, 0), prevRev = prev.reduce((a, o) => a + o.total, 0);
    const byP = {}, byC = {}, byCh = {};
    list.forEach((o) => { byCh[o.channel] = (byCh[o.channel] || 0) + o.total; o.items.forEach((i) => { const p = ZS.byId(i.pid); const k = i.pid; byP[k] = byP[k] || { pid: k, name: i.name, qty: 0, rev: 0, unit: p?.unit || "", cat: p?.category }; byP[k].qty += i.qty; byP[k].rev += i.qty * i.price; const c = ZS.catById(p?.category)?.name || "Other"; byC[c] = (byC[c] || 0) + i.qty * i.price; }); });
    const top = Object.values(byP).sort((a, b) => b.rev - a.rev);
    const daily = []; for (let d = days - 1; d >= 0; d--) { const day = new Date(); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() - d); const nx = +day + 864e5; daily.push({ label: day.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), v: list.filter((o) => +new Date(o.date) >= +day && +new Date(o.date) < nx).reduce((a, o) => a + o.total, 0) }); }
    return { list, rev, prevRev, count: list.length, prevCount: prev.length, aov: list.length ? rev / list.length : 0, top, byC, byCh, daily, customers: new Set(list.map((o) => o.customer)).size };
  }
  const delta = (a, b) => (b ? `<span class="d ${a >= b ? "up" : "down"}">${a >= b ? "▲" : "▼"} ${Math.abs(((a - b) / b) * 100).toFixed(1)}% vs previous period</span>` : `<span class="d muted">New period</span>`);
  function weekly(daily) { if (daily.length <= 45) return daily; const out = []; for (let i = 0; i < daily.length; i += 7) { const s = daily.slice(i, i + 7); out.push({ label: s[0].label, v: s.reduce((a, x) => a + x.v, 0) }); } return out; }
  function lineChart(el, data, label) {
    charts.push(new Chart(el, { type: "line", data: { labels: data.map((d) => d.label), datasets: [{ label, data: data.map((d) => d.v), borderColor: "#1c3faa", backgroundColor: "rgba(28,63,170,.08)", fill: true, tension: .35, pointRadius: 0, borderWidth: 2 }] },
      options: { maintainAspectRatio: false, animation: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => M(c.raw) } } }, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 8, color: "#6b7380" } }, y: { beginAtZero: true, grid: { color: "#eef1f5" }, border: { display: false }, ticks: { color: "#6b7380", callback: (v) => v >= 1e6 ? "₵" + (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + "M" : "₵" + (v >= 1000 ? v / 1000 + "k" : v) } } } } }));
  }
  function doughnut(el, obj) {
    const e = Object.entries(obj).sort((a, b) => b[1] - a[1]);
    charts.push(new Chart(el, { type: "doughnut", data: { labels: e.map((x) => x[0]), datasets: [{ data: e.map((x) => Math.round(x[1])), backgroundColor: PALETTE, borderWidth: 2, borderColor: "#fff" }] }, options: { maintainAspectRatio: false, animation: false, cutout: "64%", plugins: { legend: { position: "right", labels: { boxWidth: 10, usePointStyle: true, color: "#3b424d", font: { size: 12 } } }, tooltip: { callbacks: { label: (c) => `${c.label}: ${M(c.raw)}` } } } } }));
  }
  function barChart(el, labels, data, horizontal = true, color = "#1c3faa") {
    charts.push(new Chart(el, { type: "bar", data: { labels, datasets: [{ data, backgroundColor: color, borderRadius: 6, maxBarThickness: 26 }] }, options: { indexAxis: horizontal ? "y" : "x", maintainAspectRatio: false, animation: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => M(c.raw) } } }, scales: { x: { grid: { display: !horizontal, color: "#eef1f5" }, border: { display: false }, ticks: { color: "#6b7380", callback: horizontal ? (v) => "₵" + (v >= 1000 ? v / 1000 + "k" : v) : undefined } }, y: { grid: { display: horizontal ? false : true, color: "#eef1f5" }, ticks: { color: "#3b424d" } } } } }));
  }

  // ---------------------------------------------------------------- views
  const VIEWS = {};

  VIEWS.dashboard = { t: "Dashboard", f(v) {
    const s = stats(30), low = DB.get("products", []).filter((p) => p.stock <= p.reorder), pend = orders().filter((o) => ["New", "Paid", "Processing", "Ready", "Out for delivery"].includes(o.status));
    const unpaid = orders().filter((o) => o.status !== "Cancelled" && o.paid < o.total).reduce((a, o) => a + (o.total - o.paid), 0);
    const hour = new Date().getHours();
    v.innerHTML = `
      <div class="flex between center wrap gap"><div><h2 style="font-size:1.5rem;margin:0">Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${esc(me().name)}</h2><span class="muted">${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · last 30 days</span></div>
        <div class="toolbar"><a class="btn btn-ghost btn-sm" href="#analytics">${I("calc")} Full analytics & exports</a></div></div>
      ${low.length ? `<div class="alert">${I("box")}<span><b>${low.length} products</b> are at or below their reorder level: ${low.map((p) => esc(p.name)).join(", ")}.</span><a class="link-arrow" href="#inventory" style="margin-left:auto">Restock ${I("arrow")}</a></div>` : ""}
      <div class="kpis">
        <div class="kpi"><small>Revenue</small><b>${MK(s.rev)}</b>${delta(s.rev, s.prevRev)}</div>
        <div class="kpi"><small>Orders</small><b>${s.count}</b>${delta(s.count, s.prevCount)}</div>
        <div class="kpi"><small>Average order</small><b>${MK(s.aov)}</b><span class="d muted">${s.customers} customers bought</span></div>
        <div class="kpi"><small>Outstanding balances</small><b>${MK(unpaid)}</b><span class="d muted">${pend.length} orders in progress</span></div>
      </div>
      <div class="g3"><div class="crd"><div class="crd-h"><h3>Revenue, last 30 days</h3><small>All channels</small></div><div class="chart-box"><canvas id="c1"></canvas></div></div>
        <div class="crd"><div class="crd-h"><h3>Sales by channel</h3></div><div class="chart-box"><canvas id="c2"></canvas></div></div></div>
      <div class="g2"><div class="crd"><div class="crd-h"><h3>Best sellers</h3><a class="link-arrow" href="#analytics" style="font-size:.85rem">Details ${I("arrow")}</a></div>${s.top.slice(0, 9).map((t) => `<div class="bar-row"><span>${esc(t.name)}</span><span class="bar"><i style="width:${(t.rev / s.top[0].rev) * 100}%"></i></span><b>${MK(t.rev)}</b></div>`).join("")}</div>
        <div class="crd"><div class="crd-h"><h3>Orders needing action</h3><a class="link-arrow" href="#orders" style="font-size:.85rem">All orders ${I("arrow")}</a></div><div class="tbl-wrap"><table class="tbl"><tbody>${pend.slice(-7).reverse().map((o) => `<tr data-open="${o.id}"><td><b>${o.id}</b><br><small class="muted">${esc(o.customerName)}</small></td><td>${st(o.status)}</td><td><small class="muted">${esc(o.channel)}</small></td><td class="r"><b>${M(o.total)}</b></td></tr>`).join("")}</tbody></table></div></div></div>
      <div class="g2"><div class="crd"><div class="crd-h"><h3>Production floor</h3><a class="link-arrow" href="#jobs" style="font-size:.85rem">Jobs ${I("arrow")}</a></div>${DB.get("jobs", []).filter((j) => j.status !== "Done").map((j) => `<div class="flex between center" style="padding:.55rem 0;border-bottom:1px solid var(--line)"><div><b style="font-size:.9rem">${j.id} · ${esc(j.type)}</b><br><small class="muted">${esc(j.spec)}</small></div>${st(j.status)}</div>`).join("")}</div>
        <div class="crd"><div class="crd-h"><h3>Recent activity</h3><a class="link-arrow" href="#activity" style="font-size:.85rem">Log ${I("arrow")}</a></div>${DB.get("activity", []).slice(0, 7).map((a) => `<div style="padding:.5rem 0;border-bottom:1px solid var(--line);font-size:.88rem"><b>${esc(a.who)}</b> ${esc(a.what)}<br><small class="muted">${fmtD(a.at, 1)}</small></div>`).join("")}</div></div>`;
    lineChart($("#c1"), s.daily, "Revenue"); doughnut($("#c2"), s.byCh);
    v.onclick = (e) => { const r = e.target.closest("[data-open]"); if (r) openOrder(r.dataset.open); };
  } };

  // ---- analytics + exports
  VIEWS.analytics = { t: "Sales analytics", f(v) {
    let days = +(sessionStorage.getItem("zs_days") || 90);
    const draw = () => {
      killCharts(); const s = stats(days);
      const totalQty = s.top.reduce((a, t) => a + t.qty, 0);
      v.innerHTML = `
        <div class="flex between center wrap gap"><div class="tabs" id="per">${[[7, "7 days"], [30, "30 days"], [90, "90 days"], [180, "6 months"]].map(([d, t]) => `<button data-d="${d}" class="${d === days ? "on" : ""}">${t}</button>`).join("")}</div>
          <div class="toolbar"><button class="btn btn-dark btn-sm" id="xPdf">${I("arrowUR")} Export PDF</button><button class="btn btn-red btn-sm" id="xPpt">${I("arrowUR")} Export PowerPoint</button><button class="btn btn-ghost btn-sm" id="xXls">Excel</button><button class="btn btn-ghost btn-sm" id="xCsv">CSV</button></div></div>
        <div class="kpis"><div class="kpi"><small>Revenue</small><b>${MK(s.rev)}</b>${delta(s.rev, s.prevRev)}</div><div class="kpi"><small>Orders</small><b>${s.count}</b>${delta(s.count, s.prevCount)}</div><div class="kpi"><small>Average order value</small><b>${MK(s.aov)}</b></div><div class="kpi"><small>Website share</small><b>${s.rev ? Math.round(((s.byCh["Website · Paystack"] || 0) + (s.byCh["Website · WhatsApp"] || 0)) / s.rev * 100) : 0}%</b><span class="d muted">of revenue came online</span></div></div>
        <div class="crd"><div class="crd-h"><h3>Revenue trend</h3><small>${days > 45 ? "weekly totals" : "daily totals"}</small></div><div class="chart-box"><canvas id="a1"></canvas></div></div>
        <div class="g2"><div class="crd"><div class="crd-h"><h3>Top 8 products by revenue</h3></div><div class="chart-box"><canvas id="a2"></canvas></div></div><div class="crd"><div class="crd-h"><h3>Revenue by category</h3></div><div class="chart-box"><canvas id="a3"></canvas></div></div></div>
        <div class="crd"><div class="crd-h"><h3>Most sold products</h3><small>${s.top.length} products sold · ${n0(totalQty)} units</small></div><div class="tbl-wrap"><table class="tbl" id="topT"><thead><tr><th>#</th><th>Product</th><th>Category</th><th class="r">Units sold</th><th class="r">Revenue</th><th class="r">Share</th></tr></thead><tbody>${s.top.map((t, i) => `<tr><td>${i + 1}</td><td><b>${esc(t.name)}</b></td><td>${ZS.catById(t.cat)?.name || ""}</td><td class="r">${n0(t.qty)} <small class="muted">${t.unit.replace("per ", "")}</small></td><td class="r"><b>${M(t.rev)}</b></td><td class="r">${((t.rev / s.rev) * 100).toFixed(1)}%</td></tr>`).join("")}</tbody></table></div></div>`;
      lineChart($("#a1"), weekly(s.daily), "Revenue");
      const t8 = s.top.slice(0, 8); barChart($("#a2"), t8.map((t) => t.name.length > 26 ? t.name.slice(0, 25) + "…" : t.name), t8.map((t) => Math.round(t.rev)));
      doughnut($("#a3"), s.byC);
      $("#per").onclick = (e) => { const b = e.target.closest("button"); if (b) { days = +b.dataset.d; sessionStorage.setItem("zs_days", days); draw(); } };
      $("#xPdf").onclick = () => exportPdf(s, days); $("#xPpt").onclick = () => exportPpt(s, days); $("#xXls").onclick = () => exportXls(s, days);
      $("#xCsv").onclick = () => csv(`zs-top-products-${days}d.csv`, [["Rank", "Product", "Units", "Revenue (GHS)"], ...s.top.map((t, i) => [i + 1, t.name, t.qty, t.rev.toFixed(2)])]);
    };
    draw();
  } };

  const periodLabel = (d) => ({ 7: "Last 7 days", 30: "Last 30 days", 90: "Last 90 days", 180: "Last 6 months" }[d] || `Last ${d} days`);
  const canvasImg = (id) => $(id).toDataURL("image/png", 1);
  function exportPdf(s, days) {
    const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: "pt", format: "a4" }); const W = doc.internal.pageSize.getWidth();
    doc.setFillColor(10, 26, 63); doc.rect(0, 0, W, 86, "F");
    doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.text("ZS INTERNATIONAL LIMITED", 40, 40);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.text(`Sales performance report · ${periodLabel(days)} · generated ${new Date().toLocaleString("en-GB")}`, 40, 60);
    const k = [["Revenue", M(s.rev)], ["Orders", String(s.count)], ["Average order", M(s.aov)], ["Customers", String(s.customers)]];
    k.forEach(([l, val], i) => { const x = 40 + i * ((W - 80) / 4); doc.setDrawColor(223, 227, 233); doc.roundedRect(x, 106, (W - 80) / 4 - 10, 58, 6, 6); doc.setTextColor(107, 115, 128); doc.setFontSize(9); doc.text(l.toUpperCase(), x + 10, 124); doc.setTextColor(10, 26, 63); doc.setFontSize(14); doc.setFont("helvetica", "bold"); doc.text(val.replace("GH₵", "GHS"), x + 10, 148); doc.setFont("helvetica", "normal"); });
    doc.setTextColor(21, 24, 29); doc.setFontSize(12); doc.setFont("helvetica", "bold"); doc.text("Revenue trend", 40, 192);
    doc.addImage(canvasImg("#a1"), "PNG", 40, 200, W - 80, 170, undefined, "FAST");
    doc.text("Top products", 40, 396); doc.addImage(canvasImg("#a2"), "PNG", 40, 404, (W - 90) / 2, 180, undefined, "FAST");
    doc.text("Revenue by category", W / 2 + 5, 396); doc.addImage(canvasImg("#a3"), "PNG", W / 2 + 5, 404, (W - 90) / 2, 180, undefined, "FAST");
    doc.autoTable({ startY: 600, head: [["#", "Product", "Units", "Revenue (GHS)", "Share"]], body: s.top.slice(0, 12).map((t, i) => [i + 1, t.name, n0(t.qty), t.rev.toLocaleString("en-GH", { minimumFractionDigits: 2 }), ((t.rev / s.rev) * 100).toFixed(1) + "%"]),
      styles: { fontSize: 9, cellPadding: 5 }, headStyles: { fillColor: [10, 26, 63] }, alternateRowStyles: { fillColor: [246, 248, 250] }, margin: { left: 40, right: 40 } });
    const pages = doc.getNumberOfPages(); for (let p = 1; p <= pages; p++) { doc.setPage(p); doc.setFontSize(8); doc.setTextColor(150); doc.text(`ZS International · Kumasi – Ejisu Rd · page ${p} of ${pages}`, 40, doc.internal.pageSize.getHeight() - 20); }
    doc.save(`ZS-sales-report-${days}d.pdf`); DB.log(me().name, `Exported sales report PDF (${periodLabel(days)})`); ZS.toast("PDF report downloaded");
  }
  let logoCache = null;
  async function logoPng() {
    if (logoCache) return logoCache;
    const im = new Image(); im.src = "../../assets/img/logo/zs-mark.svg"; await im.decode();
    const c = document.createElement("canvas"); c.width = 480; c.height = 400; c.getContext("2d").drawImage(im, 0, 0, 480, 400);
    return (logoCache = c.toDataURL("image/png"));
  }
  async function exportPpt(s, days) {
    const pptx = new PptxGenJS(); pptx.layout = "LAYOUT_WIDE"; pptx.title = "ZS International sales report";
    const NAVY = "0A1A3F", RED = "D52A2F";
    let sl = pptx.addSlide(); sl.background = { color: NAVY };
    sl.addImage({ data: await logoPng(), x: 0.6, y: 0.6, w: 1.3, h: 1.08 });
    sl.addText("Sales performance report", { x: 0.6, y: 2.4, w: 11, h: 1, fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial" });
    sl.addText(`${periodLabel(days)} · ZS International Limited, Ejisu – Kumasi`, { x: 0.6, y: 3.4, w: 11, h: 0.5, fontSize: 18, color: "A9B6D6" });
    sl.addShape(pptx.ShapeType.rect, { x: 0.6, y: 4.1, w: 1.2, h: 0.08, fill: { color: RED } });
    sl = pptx.addSlide(); sl.addText("Headline numbers", { x: 0.5, y: 0.3, w: 12, h: 0.7, fontSize: 28, bold: true, color: NAVY });
    [["Revenue", M(s.rev)], ["Orders", String(s.count)], ["Average order", M(s.aov)], ["Customers", String(s.customers)]].forEach(([l, val], i) => {
      sl.addShape(pptx.ShapeType.roundRect, { x: 0.5 + i * 3.1, y: 1.4, w: 2.9, h: 1.6, fill: { color: "F6F8FA" }, line: { color: "DFE3E9" }, rectRadius: 0.1 });
      sl.addText(l.toUpperCase(), { x: 0.7 + i * 3.1, y: 1.55, w: 2.6, h: 0.4, fontSize: 12, color: "6B7380" });
      sl.addText(val, { x: 0.7 + i * 3.1, y: 2.0, w: 2.6, h: 0.7, fontSize: 24, bold: true, color: NAVY });
    });
    sl.addImage({ data: canvasImg("#a1"), x: 0.5, y: 3.3, w: 12.3, h: 3.8 });
    sl = pptx.addSlide(); sl.addText("What sold best", { x: 0.5, y: 0.3, w: 12, h: 0.7, fontSize: 28, bold: true, color: NAVY });
    sl.addImage({ data: canvasImg("#a2"), x: 0.5, y: 1.2, w: 6.4, h: 4.2 }); sl.addImage({ data: canvasImg("#a3"), x: 7.1, y: 1.2, w: 5.8, h: 4.2 });
    sl.addText(`Top product: ${s.top[0]?.name || "-"} (${M(s.top[0]?.rev || 0)}, ${((s.top[0]?.rev || 0) / (s.rev || 1) * 100).toFixed(1)}% of revenue)`, { x: 0.5, y: 5.8, w: 12, h: 0.6, fontSize: 16, color: "3B424D" });
    sl = pptx.addSlide(); sl.addText("Top 10 products", { x: 0.5, y: 0.3, w: 12, h: 0.7, fontSize: 28, bold: true, color: NAVY });
    sl.addTable([[{ text: "#", options: { bold: true, color: "FFFFFF", fill: { color: NAVY } } }, { text: "Product", options: { bold: true, color: "FFFFFF", fill: { color: NAVY } } }, { text: "Units", options: { bold: true, color: "FFFFFF", fill: { color: NAVY } } }, { text: "Revenue", options: { bold: true, color: "FFFFFF", fill: { color: NAVY } } }],
      ...s.top.slice(0, 10).map((t, i) => [String(i + 1), t.name, n0(t.qty), M(t.rev)])], { x: 0.5, y: 1.2, w: 12.3, colW: [0.6, 7, 2, 2.7], fontSize: 13, border: { type: "solid", color: "DFE3E9", pt: 0.5 }, rowH: 0.42 });
    pptx.writeFile({ fileName: `ZS-sales-report-${days}d.pptx` }); DB.log(me().name, `Exported sales report PowerPoint (${periodLabel(days)})`); ZS.toast("PowerPoint downloaded");
  }
  function exportXls(s, days) {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Rank", "Product", "Units", "Revenue (GHS)"], ...s.top.map((t, i) => [i + 1, t.name, t.qty, +t.rev.toFixed(2)])]), "Top products");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Order", "Date", "Customer", "Channel", "Status", "Total (GHS)", "Paid (GHS)"], ...s.list.map((o) => [o.id, o.date.slice(0, 10), o.customerName, o.channel, o.status, o.total, o.paid])]), "Orders");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Date", "Revenue (GHS)"], ...s.daily.map((d) => [d.label, d.v])]), "Daily revenue");
    XLSX.writeFile(wb, `ZS-sales-${days}d.xlsx`); ZS.toast("Excel workbook downloaded");
  }
  function csv(name, rows) { const b = new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click(); }

  // ---- orders
  VIEWS.orders = { t: "Orders", f(v) {
    let q = sessionStorage.getItem("zs_q") || "", fs = "all", fc = "all"; sessionStorage.removeItem("zs_q");
    v.innerHTML = `<div class="crd"><div class="crd-h"><div class="toolbar"><input class="input" id="oq" placeholder="Search order, customer, phone" value="${esc(q)}"><select id="ofs"><option value="all">All statuses</option>${STATUSES.map((s) => `<option>${s}</option>`).join("")}</select><select id="ofc"><option value="all">All channels</option>${["Website · Paystack", "Website · WhatsApp", "Walk-in", "Phone"].map((c) => `<option>${c}</option>`).join("")}</select></div><div class="toolbar"><button class="btn btn-ghost btn-sm" id="oCsv">Export CSV</button></div></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Channel</th><th>Status</th><th class="r">Total</th><th class="r">Balance</th></tr></thead><tbody id="ob"></tbody></table></div><small class="muted" id="oc"></small></div>`;
    const draw = () => { const l = orders().filter((o) => (fs === "all" || o.status === fs) && (fc === "all" || o.channel === fc) && (!q || `${o.id} ${o.customerName} ${o.phone}`.toLowerCase().includes(q.toLowerCase()))).reverse();
      $("#ob").innerHTML = l.slice(0, 150).map((o) => `<tr data-open="${o.id}"><td><b>${o.id}</b></td><td>${fmtD(o.date)}</td><td>${esc(o.customerName)}<br><small class="muted">${esc(o.phone)}</small></td><td><small>${esc(o.channel)}</small></td><td>${st(o.status)}</td><td class="r"><b>${M(o.total)}</b></td><td class="r">${o.total - o.paid > 0 && o.status !== "Cancelled" ? `<span class="down">${M(o.total - o.paid)}</span>` : "—"}</td></tr>`).join("");
      $("#oc").textContent = `Showing ${Math.min(150, l.length)} of ${l.length} orders`; v._l = l; };
    $("#oq").oninput = (e) => { q = e.target.value; draw(); }; $("#ofs").onchange = (e) => { fs = e.target.value; draw(); }; $("#ofc").onchange = (e) => { fc = e.target.value; draw(); };
    $("#oCsv").onclick = () => csv("zs-orders.csv", [["Order", "Date", "Customer", "Phone", "Channel", "Payment", "Status", "Total", "Paid"], ...v._l.map((o) => [o.id, o.date.slice(0, 10), o.customerName, o.phone, o.channel, o.payment, o.status, o.total, o.paid])]);
    v.onclick = (e) => { const r = e.target.closest("[data-open]"); if (r) openOrder(r.dataset.open); };
    draw();
  } };
  function openOrder(id) {
    const o = DB.order(id); if (!o) return;
    const wa = (txt) => `https://wa.me/233${o.phone.replace(/\D/g, "").replace(/^0/, "").replace(/^233/, "")}?text=${encodeURIComponent(txt)}`;
    drawer(`Order ${o.id} ${st(o.status)}`, `
      <div class="kv"><div><small>Customer</small><b>${esc(o.customerName)}</b><br><small>${esc(o.phone)}</small></div><div><small>Channel</small><b>${esc(o.channel)}</b></div><div><small>Payment</small><b>${esc(o.payment)}</b></div><div><small>Delivery</small><b>${esc(o.zone || o.town)}</b></div></div>
      <table class="tbl"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Amount</th></tr></thead><tbody>${o.items.map((i) => `<tr><td>${esc(i.name)}<br><small class="muted">${esc(i.label || DB.optLabel(ZS.byId(i.pid) || {}, i.opt || {}))}</small></td><td class="r">${i.qty}</td><td class="r">${M(i.qty * i.price)}</td></tr>`).join("")}
      <tr><td colspan="2">Delivery${o.fee ? " + processing" : ""}</td><td class="r">${M(o.delivery + (o.fee || 0))}</td></tr><tr><td colspan="2"><b>Total</b></td><td class="r"><b>${M(o.total)}</b></td></tr><tr><td colspan="2">Paid</td><td class="r">${M(o.paid)}</td></tr></tbody></table>
      <div class="form-row"><div class="field"><label>Update status</label><select class="input" id="oS">${STATUSES.map((s) => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}</select></div><div class="field"><label>Record payment (GH₵)</label><input class="input" id="oP" type="number" placeholder="${(o.total - o.paid).toFixed(2)}"></div></div>
      <div class="flex gap wrap"><button class="btn btn-sm" id="oSave">Save changes</button><a class="btn btn-ghost btn-sm" target="_blank" href="../invoice.html?id=${o.id}">${o.paid >= o.total ? "Receipt" : "Invoice"} / print</a><button class="btn btn-ghost btn-sm" id="oMail">${I("mail")} Email receipt</button><a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="${wa(`Hello ${o.customerName.split(" ")[0]}, your ZS International order ${o.id} is now: ${o.status}. Track it here: zsinternational.com.gh/track`)}">${ZS.waIcon} Update customer</a></div>
      <div><h4 style="font-family:var(--font-body);font-size:.9rem">Timeline</h4>${(o.timeline || []).map((t) => `<div class="flex between" style="padding:.4rem 0;border-bottom:1px dashed var(--line);font-size:.88rem"><span>${t.s}</span><small class="muted">${fmtD(t.at, 1)}</small></div>`).join("")}</div>
      ${o.notes ? `<div class="alert">${esc(o.notes)}</div>` : ""}`);
    $("#oSave").onclick = () => { const patch = {}; const s = $("#oS").value; if (s !== o.status) patch.status = s; const p = +$("#oP").value; if (p) patch.paid = Math.min(o.total, o.paid + p); if (p && o.status === "New") patch.status = "Paid"; if (Object.keys(patch).length) { DB.updateOrder(o.id, patch, me().name); ZS.toast("Order updated"); route(); openOrder(o.id); } };
    $("#oMail").onclick = () => { const m = DB.mail(o.email || "customer@example.com", `Your receipt for ${o.id}`, DB.orderEmail(DB.order(o.id))); ZS.toast(`Receipt emailed to ${m.to}`); };
  }

  // ---- POS
  VIEWS.pos = { t: "New sale (POS)", f(v) {
    const cart = [];
    const sellable = ZS.products.filter((p) => !p.quoteOnly && p.active !== false);
    v.innerHTML = `<div class="g3" style="align-items:start"><div class="crd"><div class="crd-h"><h3>Add items</h3></div>
      <div class="form-row pos-row"><div class="field"><label>Product</label><select class="input" id="pp">${ZS.categories.map((c) => `<optgroup label="${c.name}">${sellable.filter((p) => p.category === c.id).map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}</optgroup>`).join("")}</select></div><div class="field"><label id="o1l">Option</label><select class="input" id="o1"></select></div><div class="field"><label id="o2l">Colour</label><select class="input" id="o2"></select></div><div class="field"><label id="ql">Qty</label><input class="input" id="pq" type="number" value="1" min="1" step="0.1"></div><button class="btn btn-sm" id="padd" style="height:46px">Add</button></div>
      <div class="tbl-wrap mt-1"><table class="tbl"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Unit</th><th class="r">Amount</th><th></th></tr></thead><tbody id="pl"></tbody></table></div></div>
      <div class="crd"><div class="crd-h"><h3>Customer & payment</h3></div><form class="form" id="pf"><div class="field"><label>Customer</label><input class="input" list="cl" id="pc" placeholder="Walk-in customer"><datalist id="cl">${DB.get("customers", []).map((c) => `<option value="${esc(c.name)}">${esc(c.phone)}</option>`).join("")}</datalist></div><div class="field"><label>Phone</label><input class="input" id="pph" placeholder="024 000 0000"></div>
        <div class="field"><label>Payment method</label><select class="input" id="pm"><option>Cash</option><option>MTN MoMo</option><option>Telecel Cash</option><option>Bank transfer</option><option>Credit (30 days)</option></select></div>
        <div class="field"><label>Delivery</label><select class="input" id="pd">${DB.settings().deliveryZones.map((z, i) => `<option value="${i}">${z.zone} · ${M(z.fee)}</option>`).join("")}</select></div>
        <div id="ptot"></div><button class="btn btn-red btn-block">Complete sale & print receipt</button></form></div></div>`;
    const syncOpt = () => { const p = ZS.byId($("#pp").value), o = p.options || {};
      const a = o.gauge || o.size || [], b = o.colour || [];
      $("#o1").innerHTML = a.map((x) => `<option value="${x.id}">${x.label}</option>`).join("") || "<option value=''>Standard</option>"; $("#o1l").textContent = o.gauge ? "Gauge" : "Size";
      if (o.gauge) $("#o1").value = o.gauge.find((g) => g.id === "0.40") ? "0.40" : o.gauge[0].id;
      $("#o2").innerHTML = b.map((c) => `<option value="${c}">${ZS.colourById(c).name}</option>`).join("") || "<option value=''>—</option>"; $("#ql").textContent = p.category === "roofing" ? "Metres" : "Qty"; };
    $("#pp").onchange = syncOpt; syncOpt();
    const draw = () => { $("#pl").innerHTML = cart.map((l, i) => `<tr><td><b>${esc(l.name)}</b><br><small class="muted">${esc(l.label)}</small></td><td class="r">${l.qty}</td><td class="r">${M(l.price)}</td><td class="r">${M(l.qty * l.price)}</td><td class="r"><button class="rm" data-i="${i}" style="border:0;background:none;color:var(--red-600)">${I("close")}</button></td></tr>`).join("") || `<tr><td colspan="5" class="muted tc" style="padding:2rem">No items yet</td></tr>`;
      const sub = cart.reduce((a, l) => a + l.qty * l.price, 0), fee = DB.settings().deliveryZones[+$("#pd").value].fee;
      $("#ptot").innerHTML = `<div class="sum-row"><span>Subtotal</span><b>${M(sub)}</b></div><div class="sum-row"><span>Delivery</span><b>${M(fee)}</b></div><div class="sum-row total"><span>Total</span><span>${M(sub + fee)}</span></div>`; return { sub, fee }; };
    $("#padd").onclick = () => { const p = ZS.byId($("#pp").value), opt = {}; if (p.options?.gauge) opt.gauge = $("#o1").value; if (p.options?.size) opt.size = $("#o1").value; if (p.options?.colour) opt.colour = $("#o2").value; cart.push({ pid: p.id, name: p.name, opt, label: DB.optLabel(p, opt), qty: +$("#pq").value, price: DB.unitPrice(p, opt), unit: p.unit }); draw(); };
    $("#pl").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) { cart.splice(+b.dataset.i, 1); draw(); } };
    $("#pd").onchange = draw;
    $("#pc").oninput = (e) => { const c = DB.get("customers", []).find((x) => x.name === e.target.value); if (c) $("#pph").value = c.phone; };
    $("#pf").onsubmit = (e) => { e.preventDefault(); if (!cart.length) return ZS.toast("Add at least one item"); const t = draw(), credit = $("#pm").value.startsWith("Credit"), z = DB.settings().deliveryZones[+$("#pd").value];
      const o = DB.placeOrder({ customerName: $("#pc").value || "Walk-in customer", phone: $("#pph").value || "—", town: "Ejisu", zone: z.zone, channel: "Walk-in", payment: $("#pm").value, items: cart, subtotal: t.sub, fee: 0, delivery: t.fee, total: t.sub + t.fee, status: credit ? "Processing" : "Paid", paid: credit ? 0 : t.sub + t.fee });
      DB.log(me().name, `POS sale ${o.id} (${M(o.total)}, ${o.payment})`); ZS.toast(`Sale ${o.id} recorded`); open(`../invoice.html?id=${o.id}`, "_blank"); route(); };
    draw();
  } };

  // ---- quotations
  VIEWS.quotes = { t: "Quotations", f(v) {
    const draw = () => { const l = DB.get("quotations", []); v.innerHTML = `<div class="crd"><div class="crd-h"><h3>${l.length} quotations</h3><small>Website requests arrive here automatically</small></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Quote</th><th>Date</th><th>Customer</th><th>Items</th><th>Status</th><th class="r">Value</th></tr></thead><tbody>${l.map((q) => `<tr data-open="${q.id}"><td><b>${q.id}</b></td><td>${fmtD(q.date)}</td><td>${esc(q.customerName)}</td><td><small>${q.items.map((i) => esc(i.name)).join(", ")}</small></td><td>${st(q.status)}</td><td class="r"><b>${M(q.items.reduce((a, i) => a + (+i.qty || 0) * (i.price || 0), 0))}</b></td></tr>`).join("")}</tbody></table></div></div>`; };
    draw();
    v.onclick = (e) => { const r = e.target.closest("[data-open]"); if (!r) return; const qs = DB.get("quotations", []), q = qs.find((x) => x.id === r.dataset.open);
      drawer(`Quotation ${q.id} ${st(q.status)}`, `<div class="kv"><div><small>Customer</small><b>${esc(q.customerName)}</b><br><small>${esc(q.phone || "")}</small></div><div><small>Date</small><b>${fmtD(q.date)}</b></div><div><small>Site</small><b>${esc(q.site || "—")}</b></div><div><small>Valid</small><b>14 days</b></div></div>${q.note ? `<div class="alert">${esc(q.note)}</div>` : ""}
        <table class="tbl"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Unit price</th></tr></thead><tbody>${q.items.map((i, k) => `<tr><td><b>${esc(i.name)}</b><br><small class="muted">${esc(i.spec || "")}</small></td><td class="r"><input class="inline-in" style="width:70px" data-q="${k}" value="${esc(i.qty)}"></td><td class="r"><input class="inline-in" data-p="${k}" type="number" value="${i.price || ZS.byId(i.pid)?.price || 0}"></td></tr>`).join("")}</tbody></table>
        <div class="flex gap wrap"><button class="btn btn-sm" id="qSave">Save & mark sent</button><button class="btn btn-red btn-sm" id="qConv">Convert to invoice</button><button class="btn btn-ghost btn-sm" id="qPrint">Print quotation</button></div>`);
      const save = (status) => { $$("[data-q]").forEach((i) => (q.items[+i.dataset.q].qty = i.value)); $$("[data-p]").forEach((i) => (q.items[+i.dataset.p].price = +i.value)); if (status) q.status = status; DB.set("quotations", qs); };
      $("#qSave").onclick = () => { save("Sent"); if (q.email) DB.mail(q.email, `Your quotation ${q.id} from ZS International`, `<p>Please find your quotation ${q.id}.</p>`); DB.log(me().name, `Sent quotation ${q.id}`); ZS.toast("Quotation saved and sent"); draw(); closeDrawer(); };
      $("#qPrint").onclick = () => { save(); const w = open("", "_blank"); w.document.write(`<title>${q.id}</title><body style="font-family:Arial;padding:40px;color:#15181d"><h2 style="color:#0a1a3f">ZS INTERNATIONAL LIMITED — QUOTATION ${q.id}</h2><p>${esc(q.customerName)} · ${fmtD(q.date)}</p><table style="width:100%;border-collapse:collapse" border="1" cellpadding="8"><tr><th align="left">Item</th><th>Qty</th><th align="right">Unit</th><th align="right">Amount</th></tr>${q.items.map((i) => `<tr><td>${esc(i.name)} ${esc(i.spec || "")}</td><td align="center">${esc(i.qty)}</td><td align="right">${M(i.price)}</td><td align="right">${M((+i.qty || 0) * i.price)}</td></tr>`).join("")}<tr><td colspan="3" align="right"><b>Total</b></td><td align="right"><b>${M(q.items.reduce((a, i) => a + (+i.qty || 0) * i.price, 0))}</b></td></tr></table><p style="color:#6b7380">Valid for 14 days. PGC6+3X7, Kumasi – Ejisu Rd · 054 581 1111</p><script>print()<\/script>`); };
      $("#qConv").onclick = () => { save("Accepted"); const items = q.items.filter((i) => !String(i.pid).startsWith("svc:")).map((i) => ({ pid: i.pid, name: i.name, label: i.spec || "", opt: {}, qty: +i.qty || 1, price: i.price })); const sub = items.reduce((a, i) => a + i.qty * i.price, 0);
        const o = DB.placeOrder({ customerName: q.customerName, phone: q.phone || "—", town: q.site || "", channel: "Phone", payment: "Bank transfer", items, subtotal: sub, fee: 0, delivery: 0, total: sub, status: "New", paid: 0, quote: q.id });
        DB.log(me().name, `Converted ${q.id} to order/invoice ${o.id}`); ZS.toast(`Invoice created for ${o.id}`); open(`../invoice.html?id=${o.id}`, "_blank"); draw(); closeDrawer(); };
    };
  } };

  // ---- customers
  VIEWS.customers = { t: "Customers", f(v) {
    const os = orders(); const cs = DB.get("customers", []).map((c) => { const mine = os.filter((o) => o.customer === c.id && o.status !== "Cancelled"); return { ...c, n: mine.length, spend: mine.reduce((a, o) => a + o.total, 0), owe: mine.reduce((a, o) => a + o.total - o.paid, 0), last: mine.slice(-1)[0]?.date }; }).sort((a, b) => b.spend - a.spend);
    v.innerHTML = `<div class="kpis"><div class="kpi"><small>Customers</small><b>${cs.length}</b></div><div class="kpi"><small>Contractors</small><b>${cs.filter((c) => c.type === "Contractor").length}</b></div><div class="kpi"><small>Repeat buyers</small><b>${cs.filter((c) => c.n > 1).length}</b></div><div class="kpi"><small>Owed by customers</small><b>${MK(cs.reduce((a, c) => a + c.owe, 0))}</b></div></div>
      <div class="crd"><div class="crd-h"><h3>Customer accounts</h3><button class="btn btn-ghost btn-sm" id="cCsv">Export CSV</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Customer</th><th>Type</th><th>Town</th><th class="r">Orders</th><th class="r">Lifetime spend</th><th class="r">Balance</th><th>Last order</th><th></th></tr></thead><tbody>${cs.map((c) => `<tr><td><b>${esc(c.name)}</b><br><small class="muted">${esc(c.phone)} · ${esc(c.email)}</small></td><td>${esc(c.type)}</td><td>${esc(c.town)}</td><td class="r">${c.n}</td><td class="r"><b>${M(c.spend)}</b></td><td class="r">${c.owe > 0 ? `<span class="down">${M(c.owe)}</span>` : "—"}</td><td>${c.last ? fmtD(c.last) : "—"}</td><td><a class="link-arrow" href="https://wa.me/233${c.phone.replace(/\D/g, "").replace(/^0/, "")}" target="_blank" rel="noopener" style="font-size:.82rem">WhatsApp</a></td></tr>`).join("")}</tbody></table></div></div>`;
    $("#cCsv").onclick = () => csv("zs-customers.csv", [["Customer", "Type", "Phone", "Email", "Town", "Orders", "Spend", "Balance"], ...cs.map((c) => [c.name, c.type, c.phone, c.email, c.town, c.n, c.spend.toFixed(2), c.owe.toFixed(2)])]);
  } };

  // ---- products
  async function shrink(file) { const url = URL.createObjectURL(file); const im = new Image(); im.src = url; await im.decode(); const s = Math.min(1, 900 / im.width); const c = document.createElement("canvas"); c.width = im.width * s; c.height = im.height * s; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); return c.toDataURL("image/webp", 0.82); }
  VIEWS.products = { t: "Products & prices", f(v) {
    const draw = () => { const ps = DB.get("products", []); v.innerHTML = `<div class="crd"><div class="crd-h"><div><h3>${ps.length} products</h3><small>Edit a price and press Enter. Changes go live on the website immediately.</small></div><div class="toolbar"><select id="pcat"><option value="all">All categories</option>${ZS.categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select><button class="btn btn-sm" id="pNew">+ Add product</button></div></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Product</th><th>SKU</th><th class="r">Price (GH₵)</th><th>Unit</th><th class="r">Stock</th><th>Website</th><th></th></tr></thead><tbody>${ps.map((p) => `<tr data-cat="${p.category}"><td><img class="thumb" src="${ZS.img(p.image)}" alt=""></td><td><b>${esc(p.name)}</b>${p.featured ? ' <span class="badge yellow" style="font-size:.66rem">Featured</span>' : ""}<br><small class="muted">${ZS.catById(p.category).name}</small></td><td><small>${p.sku}</small></td><td class="r">${p.quoteOnly ? '<small class="muted">On request</small>' : `<input class="inline-in" type="number" step="0.5" value="${p.price}" data-price="${p.id}">`}</td><td><small>${esc(p.unit)}</small></td><td class="r">${n0(p.stock)}</td><td><label class="check"><input type="checkbox" data-act="${p.id}" ${p.active !== false ? "checked" : ""}> Live</label></td><td><button class="btn btn-ghost btn-xs" data-edit="${p.id}">Edit</button></td></tr>`).join("")}</tbody></table></div></div>`; };
    draw();
    v.addEventListener("change", (e) => {
      if (e.target.id === "pcat") $$("tr[data-cat]").forEach((r) => (r.hidden = e.target.value !== "all" && r.dataset.cat !== e.target.value));
      if (e.target.dataset.price) { const ps = DB.get("products", []), p = ps.find((x) => x.id === e.target.dataset.price), old = p.price; p.price = +e.target.value; DB.set("products", ps); DB.log(me().name, `Price change: ${p.name} ${M(old)} → ${M(p.price)} ${p.unit}`); ZS.toast(`${p.name} now ${M(p.price)}`); }
      if (e.target.dataset.act) { const ps = DB.get("products", []), p = ps.find((x) => x.id === e.target.dataset.act); p.active = e.target.checked; DB.set("products", ps); DB.log(me().name, `${p.active ? "Published" : "Hid"} ${p.name} on the website`); }
    });
    v.onclick = (e) => { const b = e.target.closest("[data-edit]"); if (b) edit(b.dataset.edit); if (e.target.id === "pNew") edit(null); };
    function edit(id) {
      const ps = DB.get("products", []); const p = id ? ps.find((x) => x.id === id) : { id: "", sku: "", name: "", category: "roofing", price: 0, unit: "per piece", stock: 0, reorder: 0, short: "", desc: "", image: "assets/img/products/h-beam.webp", specs: {}, active: true, cost: 0, locations: { "Main yard": 0, Showroom: 0 } };
      drawer(id ? `Edit ${esc(p.name)}` : "New product", `<form class="form" id="pe"><div class="flex gap center"><img id="peImg" src="${ZS.img(p.image)}" style="width:150px;height:112px;object-fit:cover;border-radius:12px;background:#e9edf2"><div class="field"><label>Product photo</label><input type="file" accept="image/*" id="peFile"><small class="hint">Resized and compressed automatically. Production stores photos in cloud storage.</small></div></div>
        <div class="field"><label>Name</label><input name="name" value="${esc(p.name)}" required></div>
        <div class="form-row"><div class="field"><label>SKU</label><input name="sku" value="${esc(p.sku)}" required></div><div class="field"><label>Category</label><select name="category">${ZS.categories.map((c) => `<option value="${c.id}" ${c.id === p.category ? "selected" : ""}>${c.name}</option>`).join("")}</select></div></div>
        <div class="form-row"><div class="field"><label>Price (GH₵)</label><input name="price" type="number" step="0.01" value="${p.price}"></div><div class="field"><label>Unit</label><input name="unit" value="${esc(p.unit)}"></div></div>
        <div class="form-row"><div class="field"><label>Cost price (GH₵)</label><input name="cost" type="number" step="0.01" value="${p.cost || 0}"></div><div class="field"><label>Reorder level</label><input name="reorder" type="number" value="${p.reorder}"></div></div>
        <div class="form-row"><div class="field"><label>Badge</label><input name="badge" value="${esc(p.badge || "")}" placeholder="e.g. Best seller"></div><div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" name="featured" ${p.featured ? "checked" : ""}> Feature on home page</label></div></div>
        <div class="field"><label>Short description</label><input name="short" value="${esc(p.short)}"></div>
        <div class="field"><label>Full description</label><textarea name="desc">${esc(p.desc)}</textarea></div>
        <div class="flex gap"><button class="btn btn-sm">Save product</button>${id ? `<a class="btn btn-ghost btn-sm" target="_blank" href="../product.html?id=${p.id}">View on website</a>` : ""}</div></form>`);
      let newImg = null;
      $("#peFile").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; newImg = await shrink(f); $("#peImg").src = newImg; };
      $("#pe").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
        Object.assign(p, { name: d.name, sku: d.sku, category: d.category, price: +d.price, unit: d.unit, cost: +d.cost, reorder: +d.reorder, badge: d.badge || undefined, featured: !!d.featured, short: d.short, desc: d.desc });
        if (newImg) p.image = newImg;
        if (!id) { p.id = d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); ps.push(p); }
        try { DB.set("products", ps); } catch { return ZS.toast("Photo too large for the demo's browser storage. Try a smaller image."); }
        DB.log(me().name, `${id ? "Updated" : "Added"} product ${p.name}${newImg ? " (new photo)" : ""}`); ZS.toast("Product saved"); closeDrawer(); draw(); };
    }
  } };

  // ---- inventory
  VIEWS.inventory = { t: "Inventory", f(v) {
    const draw = () => { const ps = DB.get("products", []), mv = DB.get("movements", []);
      const val = ps.reduce((a, p) => a + p.stock * (p.cost || p.price * 0.74), 0), low = ps.filter((p) => p.stock <= p.reorder);
      v.innerHTML = `<div class="kpis"><div class="kpi"><small>Stock value (cost)</small><b>${MK(val)}</b></div><div class="kpi"><small>Products tracked</small><b>${ps.length}</b></div><div class="kpi"><small>Low stock</small><b class="${low.length ? "down" : ""}">${low.length}</b></div><div class="kpi"><small>Movements (30 days)</small><b>${mv.filter((m) => new Date(m.date) > Date.now() - 30 * 864e5).length}</b></div></div>
        <div class="crd"><div class="crd-h"><h3>Stock by location</h3><div class="toolbar">${["Receive", "Issue", "Transfer", "Adjust"].map((t) => `<button class="btn ${t === "Receive" ? "" : "btn-ghost"} btn-sm" data-mv="${t}">${t}</button>`).join("")}<button class="btn btn-ghost btn-sm" id="iCsv">Stock sheet CSV</button></div></div>
          <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Product</th><th>SKU</th><th class="r">Main yard</th><th class="r">Showroom</th><th class="r">Total</th><th class="r">Reorder at</th><th>Status</th></tr></thead><tbody>${ps.map((p) => `<tr><td><b>${esc(p.name)}</b><br><small class="muted">${esc(p.unit)}</small></td><td><small>${p.sku}</small></td><td class="r">${n0(p.locations?.["Main yard"] ?? p.stock)}</td><td class="r">${n0(p.locations?.Showroom ?? 0)}</td><td class="r"><b>${n0(p.stock)}</b></td><td class="r">${n0(p.reorder)}</td><td>${p.stock <= p.reorder ? '<span class="st low">Reorder</span>' : '<span class="st ok">OK</span>'}</td></tr>`).join("")}</tbody></table></div></div>
        <div class="crd"><div class="crd-h"><h3>Stock movement history</h3><small>Every receipt, sale, transfer and adjustment is recorded</small></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Type</th><th>Product</th><th class="r">Qty</th><th>Location</th><th>Reference</th><th>By</th></tr></thead><tbody>${mv.slice(0, 60).map((m) => `<tr><td>${fmtD(m.date, 1)}</td><td>${st(m.type === "Receive" ? "Received" : m.type)}</td><td>${esc(ZS.byId(m.pid)?.name || m.pid)}</td><td class="r ${m.qty < 0 ? "down" : "up"}">${m.qty > 0 ? "+" : ""}${n0(m.qty)}</td><td><small>${esc(m.location)}</small></td><td><small>${esc(m.ref)}</small></td><td><small>${esc(m.by)}</small></td></tr>`).join("")}</tbody></table></div></div>`;
      $("#iCsv").onclick = () => csv("zs-stock.csv", [["SKU", "Product", "Main yard", "Showroom", "Total", "Reorder"], ...ps.map((p) => [p.sku, p.name, p.locations?.["Main yard"], p.locations?.Showroom, p.stock, p.reorder])]);
    };
    draw();
    v.onclick = (e) => { const b = e.target.closest("[data-mv]"); if (!b) return; const t = b.dataset.mv;
      drawer(`${t} stock`, `<form class="form" id="mf"><div class="field"><label>Product</label><select class="input" name="pid">${DB.get("products", []).map((p) => `<option value="${p.id}">${p.name} (${n0(p.stock)} in stock)</option>`).join("")}</select></div>
        <div class="form-row"><div class="field"><label>Quantity${t === "Adjust" ? " (+ or −)" : ""}</label><input class="input" name="qty" type="number" required></div><div class="field"><label>${t === "Transfer" ? "Direction" : "Location"}</label><select class="input" name="loc">${t === "Transfer" ? "<option>Main yard → Showroom</option><option>Showroom → Main yard</option>" : "<option>Main yard</option><option>Showroom</option>"}</select></div></div>
        <div class="field"><label>Reference</label><input class="input" name="ref" placeholder="${{ Receive: "PO number / supplier waybill", Issue: "Order or job number", Transfer: "Transfer note", Adjust: "Reason, e.g. damaged in handling" }[t]}" required></div><button class="btn btn-sm">Record ${t.toLowerCase()}</button></form>`);
      $("#mf").onsubmit = (ev) => { ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target)); const ps = DB.get("products", []), p = ps.find((x) => x.id === d.pid); let q = +d.qty; p.locations = p.locations || { "Main yard": p.stock, Showroom: 0 };
        if (t === "Transfer") { const [a, b2] = d.loc.split(" → "); p.locations[a] -= q; p.locations[b2] += q; }
        else { if (t === "Issue") q = -Math.abs(q); if (t === "Receive") q = Math.abs(q); p.locations[d.loc] = (p.locations[d.loc] || 0) + q; p.stock += q; }
        DB.set("products", ps); const mv = DB.get("movements", []); mv.unshift({ id: "MV-" + Date.now(), date: new Date().toISOString(), type: t, pid: p.id, qty: q, location: d.loc, ref: d.ref, by: me().name }); DB.set("movements", mv);
        DB.log(me().name, `${t}: ${q > 0 ? "+" : ""}${q} ${p.name} (${d.ref})`); ZS.toast("Stock updated"); closeDrawer(); draw(); };
    };
  } };

  // ---- jobs (kanban)
  VIEWS.jobs = { t: "Processing jobs", f(v) {
    const COLS = ["Queued", "In production", "Quality check", "Done"];
    const draw = () => { const js = DB.get("jobs", []); v.innerHTML = `<div class="flex between center wrap gap"><p class="muted mb-0">Roll-forming, cutting, drilling and fabrication jobs linked to customer orders. Move a job forward when its stage is complete.</p><button class="btn btn-sm" id="jNew">+ New job</button></div>
      <div class="kanban">${COLS.map((c) => `<div class="kcol"><h4>${c}<span>${js.filter((j) => j.status === c).length}</span></h4>${js.filter((j) => j.status === c).map((j) => `<div class="kcard"><b>${j.id} · ${esc(j.type)}</b><small>${esc(j.spec)}</small><small>${esc(j.machine)} · ${esc(j.operator)}</small><div class="flex"><small>Due ${fmtD(j.due)} · ${esc(j.order || "")}</small>${c !== "Done" ? `<button class="btn btn-ghost btn-xs" data-adv="${j.id}">Next →</button>` : ""}</div></div>`).join("")}</div>`).join("")}</div>`; };
    draw();
    v.onclick = (e) => { const b = e.target.closest("[data-adv]"); if (b) { const js = DB.get("jobs", []), j = js.find((x) => x.id === b.dataset.adv); j.status = COLS[COLS.indexOf(j.status) + 1]; DB.set("jobs", js); DB.log(me().name, `Job ${j.id} moved to ${j.status}`); draw(); }
      if (e.target.id === "jNew") { drawer("New processing job", `<form class="form" id="jf"><div class="form-row"><div class="field"><label>Type</label><select class="input" name="type"><option>Roll-forming</option><option>Cutting & drilling</option><option>Fabrication</option><option>Painting / priming</option></select></div><div class="field"><label>Linked order</label><select class="input" name="order">${orders().slice(-15).reverse().map((o) => `<option>${o.id}</option>`).join("")}</select></div></div><div class="field"><label>Specification</label><input class="input" name="spec" required placeholder="e.g. IBR 0.40 mm brick red · 40 × 5.2 m"></div><div class="form-row"><div class="field"><label>Machine</label><select class="input" name="machine"><option>IBR line 1</option><option>Long-span line</option><option>Step-tile press</option><option>Band saw + drill</option><option>Welding bay</option></select></div><div class="field"><label>Due</label><input class="input" type="date" name="due" required></div></div><div class="field"><label>Operator</label><input class="input" name="operator" value="Kwesi A."></div><button class="btn btn-sm">Create job</button></form>`);
        $("#jf").onsubmit = (ev) => { ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target)); const js = DB.get("jobs", []); const id = "JOB-" + (781 + js.length); js.push({ id, ...d, status: "Queued" }); DB.set("jobs", js); DB.log(me().name, `Created ${id} for ${d.order}`); closeDrawer(); draw(); }; }
    };
  } };

  // ---- suppliers & POs
  VIEWS.suppliers = { t: "Suppliers & purchase orders", f(v) {
    const draw = () => { const sp = DB.get("suppliers", []), po = DB.get("purchaseOrders", []);
      v.innerHTML = `<div class="crd"><div class="crd-h"><h3>Purchase orders</h3><button class="btn btn-sm" id="poNew">+ New purchase order</button></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>PO</th><th>Date</th><th>Supplier</th><th>Items</th><th>Status</th><th class="r">Value</th><th></th></tr></thead><tbody>${po.slice().reverse().map((p) => `<tr><td><b>${p.id}</b></td><td>${fmtD(p.date)}</td><td>${esc(sp.find((s) => s.id === p.supplier)?.name)}</td><td><small>${p.items.map((i) => `${ZS.byId(i.pid)?.name} × ${i.qty}`).join(", ")}</small></td><td>${st(p.status)}</td><td class="r"><b>${M(p.total)}</b></td><td>${p.status !== "Received" ? `<button class="btn btn-ghost btn-xs" data-recv="${p.id}">Receive goods</button>` : ""}</td></tr>`).join("")}</tbody></table></div></div>
        <div class="crd"><div class="crd-h"><h3>Suppliers</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Supplier</th><th>Supplies</th><th>Contact</th><th>Terms</th><th class="r">Rating</th></tr></thead><tbody>${sp.map((s) => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.items)}</td><td>${esc(s.contact)}<br><small class="muted">${esc(s.phone)}</small></td><td>${esc(s.terms)}</td><td class="r">★ ${s.rating}</td></tr>`).join("")}</tbody></table></div></div>`; };
    draw();
    v.onclick = (e) => {
      const r = e.target.closest("[data-recv]");
      if (r) { const po = DB.get("purchaseOrders", []), p = po.find((x) => x.id === r.dataset.recv); p.status = "Received"; DB.set("purchaseOrders", po); const ps = DB.get("products", []), mv = DB.get("movements", []);
        p.items.forEach((i) => { const pr = ps.find((x) => x.id === i.pid); if (pr) { pr.stock += i.qty; pr.locations["Main yard"] = (pr.locations["Main yard"] || 0) + i.qty; } mv.unshift({ id: "MV-" + Date.now() + i.pid, date: new Date().toISOString(), type: "Receive", pid: i.pid, qty: i.qty, location: "Main yard", ref: p.id, by: me().name }); });
        DB.set("products", ps); DB.set("movements", mv); DB.log(me().name, `Received ${p.id} into Main yard`); ZS.toast(`${p.id} received, stock updated`); draw(); }
      if (e.target.id === "poNew") { drawer("New purchase order", `<form class="form" id="pof"><div class="field"><label>Supplier</label><select class="input" name="sup">${DB.get("suppliers", []).map((s) => `<option value="${s.id}">${s.name}</option>`).join("")}</select></div><div class="form-row"><div class="field"><label>Product</label><select class="input" name="pid">${ZS.products.map((p) => `<option value="${p.id}">${p.name}</option>`).join("")}</select></div><div class="field"><label>Quantity</label><input class="input" type="number" name="qty" required></div></div><div class="field"><label>Unit cost (GH₵)</label><input class="input" type="number" step="0.01" name="cost" required></div><button class="btn btn-sm">Raise PO</button></form>`);
        $("#pof").onsubmit = (ev) => { ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target)); const po = DB.get("purchaseOrders", []); const id = "PO-" + (2041 + po.length); po.push({ id, date: new Date().toISOString(), supplier: d.sup, items: [{ pid: d.pid, qty: +d.qty, cost: +d.cost }], status: "Ordered", total: +d.qty * +d.cost }); DB.set("purchaseOrders", po); DB.log(me().name, `Raised ${id}`); closeDrawer(); draw(); }; }
    };
  } };

  // ---- finance
  const M0 = (n) => "GH₵ " + Math.round(n).toLocaleString("en-GB");
  VIEWS.finance = { t: "Finance", f(v) {
    const draw = () => { killCharts(); const os = orders().filter((o) => o.status !== "Cancelled"), ex = DB.get("expenses", []);
      const months = []; for (let m = 5; m >= 0; m--) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - m); const key = d.toISOString().slice(0, 7); months.push({ label: d.toLocaleDateString("en-GB", { month: "short", year: "numeric" }).replace("Sept", "Sep"), key, rev: os.filter((o) => o.date.slice(0, 7) === key).reduce((a, o) => a + o.total, 0), cogs: os.filter((o) => o.date.slice(0, 7) === key).reduce((a, o) => a + o.subtotal * 0.74, 0), exp: ex.filter((e) => e.date.slice(0, 7) === key).reduce((a, e) => a + e.amount, 0) }); }
      const cur = months[months.length - 1], prof = (m) => m.rev - m.cogs - m.exp;
      const owed = os.filter((o) => o.paid < o.total);
      v.innerHTML = `<div class="kpis"><div class="kpi"><small>Revenue this month</small><b>${MK(cur.rev)}</b></div><div class="kpi"><small>Gross margin (est.)</small><b>${MK(cur.rev - cur.cogs)}</b></div><div class="kpi"><small>Expenses this month</small><b>${MK(cur.exp)}</b></div><div class="kpi"><small>Net profit (est.)</small><b class="${prof(cur) >= 0 ? "up" : "down"}">${MK(prof(cur))}</b></div></div>
        <div class="g3"><div class="crd"><div class="crd-h"><h3>Revenue vs expenses, 6 months</h3></div><div class="chart-box"><canvas id="f1"></canvas></div></div>
          <div class="crd"><div class="crd-h"><h3>Record an expense</h3></div><form class="form" id="ef"><div class="field"><label>Category</label><select class="input" name="category">${["Salaries & wages", "Electricity (ECG)", "Fuel & haulage", "Machine maintenance", "Rent & levies", "Marketing", "Other"].map((c) => `<option>${c}</option>`).join("")}</select></div><div class="field"><label>Amount (GH₵)</label><input class="input" name="amount" type="number" required></div><div class="field"><label>Note</label><input class="input" name="note"></div><button class="btn btn-sm">Save expense</button></form></div></div>
        <div class="g3"><div class="crd"><div class="crd-h"><h3>Monthly profit & loss</h3><small>Estimate from orders and expenses</small></div><div class="tbl-wrap"><table class="tbl pl"><thead><tr><th>Month</th><th class="r">Revenue</th><th class="r">Cost of sales</th><th class="r">Expenses</th><th class="r">Net profit</th><th class="r">Margin</th></tr></thead><tbody>${months.slice().reverse().map((m, k) => `<tr><td><b>${m.label}</b>${k === 0 ? ' <small class="muted">to date</small>' : ""}</td><td class="r">${M0(m.rev)}</td><td class="r muted">${M0(m.cogs)}</td><td class="r muted">${M0(m.exp)}</td><td class="r"><b class="${prof(m) >= 0 ? "up" : "down"}">${M0(prof(m))}</b></td><td class="r">${m.rev ? Math.round(prof(m) / m.rev * 100) + "%" : "–"}</td></tr>`).join("")}</tbody></table></div></div>
          <div class="crd"><div class="crd-h"><h3>Receivables</h3><small>${owed.length} unpaid or part-paid</small></div>${owed.length ? `<ul class="recv">${owed.slice(-10).reverse().map((o) => `<li><div><b>${o.id}</b><small>${esc(o.customerName)} · ${esc(o.payment)}</small></div><b class="down">${M0(o.total - o.paid)}</b></li>`).join("")}</ul>` : `<p class="muted">Nothing outstanding.</p>`}</div></div>`;
      charts.push(new Chart($("#f1"), { type: "bar", data: { labels: months.map((m) => m.label), datasets: [{ label: "Revenue", data: months.map((m) => Math.round(m.rev)), backgroundColor: "#1c3faa", borderRadius: 6 }, { label: "Expenses + cost of sales", data: months.map((m) => Math.round(m.exp + m.cogs)), backgroundColor: "#c5cbd4", borderRadius: 6 }] }, options: { maintainAspectRatio: false, animation: false, plugins: { legend: { position: "bottom", labels: { boxWidth: 10, usePointStyle: true } } }, scales: { x: { grid: { display: false } }, y: { border: { display: false }, grid: { color: "#eef1f5" }, ticks: { callback: (v) => v >= 1e6 ? "₵" + (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + "M" : "₵" + (v >= 1000 ? v / 1000 + "k" : v) } } } } }));
      $("#ef").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const ex2 = DB.get("expenses", []); ex2.push({ id: "EX-" + Date.now(), date: new Date().toISOString(), category: d.category, amount: +d.amount, note: d.note }); DB.set("expenses", ex2); DB.log(me().name, `Recorded expense ${M(+d.amount)} (${d.category})`); ZS.toast("Expense saved"); draw(); };
    };
    draw();
  } };

  // ---- newsletter + outbox
  VIEWS.newsletter = { t: "Newsletter & email", f(v) {
    const draw = () => { const sub = DB.get("subscribers", []), cam = DB.get("campaigns", []), box = DB.get("outbox", []);
      v.innerHTML = `<div class="kpis"><div class="kpi"><small>Subscribers</small><b>${sub.length}</b><span class="d up">+${sub.filter((s) => new Date(s.date) > Date.now() - 30 * 864e5).length} this month</span></div><div class="kpi"><small>Campaigns sent</small><b>${cam.length}</b></div><div class="kpi"><small>Average open rate</small><b>${cam.length ? Math.round(cam.reduce((a, c) => a + c.opens / c.recipients, 0) / cam.length * 100) : 0}%</b></div><div class="kpi"><small>Transactional emails</small><b>${box.length}</b><span class="d muted">receipts, confirmations, alerts</span></div></div>
        <div class="g2"><div class="crd"><div class="crd-h"><h3>Compose a campaign</h3></div><form class="form" id="nf"><div class="field"><label>Subject</label><input class="input" name="subject" required value="New stock: Self-lock sheets in Charcoal and Forest Green"></div><div class="field"><label>Message</label><textarea class="input" name="body" style="min-height:160px">Hello,\n\nFresh self-lock roofing sheets have arrived at our Ejisu yard in Charcoal and Forest Green. Order online for next-day delivery in Kumasi.\n\nZS for your success!</textarea></div><div class="flex gap"><button class="btn btn-red btn-sm">Send to ${sub.length} subscribers</button><button type="button" class="btn btn-ghost btn-sm" id="nPrev">Preview</button></div></form></div>
          <div class="crd"><div class="crd-h"><h3>Campaign results</h3></div><table class="tbl"><thead><tr><th>Campaign</th><th class="r">Sent</th><th class="r">Opens</th><th class="r">Clicks</th></tr></thead><tbody>${cam.slice().reverse().map((c) => `<tr><td><b>${esc(c.subject)}</b><br><small class="muted">${fmtD(c.sent)}</small></td><td class="r">${c.recipients}</td><td class="r">${Math.round(c.opens / c.recipients * 100)}%</td><td class="r">${Math.round(c.clicks / c.recipients * 100)}%</td></tr>`).join("")}</tbody></table></div></div>
        <div class="g2"><div class="crd"><div class="crd-h"><h3>Email outbox</h3><small>Simulated delivery. Production sends through Resend, Mailgun or SMTP.</small></div><div class="tbl-wrap"><table class="tbl"><tbody>${box.slice(0, 25).map((m, i) => `<tr data-mail="${i}"><td><b>${esc(m.subject)}</b><br><small class="muted">To ${esc(m.to)} · ${esc(m.kind)}</small></td><td><small>${fmtD(m.at, 1)}</small></td><td><span class="st ok">${m.status}</span></td></tr>`).join("") || `<tr><td class="muted">No emails yet. Place an order on the website to see one.</td></tr>`}</tbody></table></div></div>
          <div class="crd"><div class="crd-h"><h3>Subscribers</h3><button class="btn btn-ghost btn-sm" id="sCsv">Export</button></div><div class="tbl-wrap" style="max-height:420px;overflow:auto"><table class="tbl"><tbody>${sub.slice(0, 80).map((s) => `<tr><td>${esc(s.email)}</td><td><small class="muted">${esc(s.source)}</small></td><td><small>${fmtD(s.date)}</small></td></tr>`).join("")}</tbody></table></div></div></div>`;
      $("#sCsv").onclick = () => csv("zs-subscribers.csv", [["Email", "Source", "Date"], ...sub.map((s) => [s.email, s.source, s.date.slice(0, 10)])]);
      const html = (d) => `<div style="font-family:Arial;max-width:560px;margin:auto"><div style="background:#0a1a3f;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0"><b>ZS INTERNATIONAL LIMITED</b></div><div style="border:1px solid #dfe3e9;border-top:0;padding:22px;border-radius:0 0 12px 12px;white-space:pre-line">${esc(d.body)}<p style="margin-top:20px"><a style="background:#d52a2f;color:#fff;padding:10px 18px;border-radius:999px;text-decoration:none" href="#">Shop now</a></p><p style="color:#6b7380;font-size:12px">You are receiving this because you subscribed on zsinternational.com.gh. Unsubscribe.</p></div></div>`;
      $("#nPrev").onclick = () => { const d = Object.fromEntries(new FormData($("#nf"))); ZS.mailPreview({ to: `${sub.length} subscribers`, subject: d.subject, html: html(d) }); };
      $("#nf").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const c = DB.get("campaigns", []); c.push({ id: "NL-" + (c.length + 7), subject: d.subject, sent: new Date().toISOString(), recipients: sub.length, opens: Math.round(sub.length * 0.52), clicks: Math.round(sub.length * 0.17) }); DB.set("campaigns", c); DB.mail(`${sub.length} subscribers`, d.subject, html(d), "Newsletter"); DB.log(me().name, `Sent newsletter "${d.subject}" to ${sub.length} subscribers`); ZS.toast(`Campaign sent to ${sub.length} subscribers`); draw(); };
      v.onclick = (e) => { const r = e.target.closest("[data-mail]"); if (r) ZS.mailPreview(DB.get("outbox", [])[+r.dataset.mail]); };
    };
    draw();
  } };

  // ---- website content + socials
  // ---- gallery & media manager
  const HERO0 = [["assets/img/photos/steel-erection.webp", "Steel structures, designed and built"], ["assets/img/photos/warehouse-roofs.webp", "Roofing for homes, estates and warehouses"], ["assets/img/photos/beam-welder.webp", "Cutting, welding and fabrication"], [null, "3TREES paints in stock at our Ejisu Road shop", "assets/video/paint-room.mp4"], ["assets/img/photos/rebar-yard.webp", "Steel sourced direct from Chinese mills"], ["assets/img/photos/rebar-team.webp", "Rebar and mesh for every slab"], ["assets/img/photos/square-tubes.webp", "Hollow sections and purlins in stock"]];
  const media = () => { const m = DB.get("media", null) || {}; return { hero: m.hero || HERO0.map(([src, caption, video]) => (video ? { video, caption } : { src, caption })), projects: m.projects || ZS.projects.map((x) => ({ ...x })), services: m.services || {} }; };
  const saveMedia = (m, what) => { try { DB.set("media", m); DB.log(me().name, what); ZS.toast("Saved. The website shows it on next load."); return true; } catch (e) { ZS.toast("Browser storage is full. Remove some uploaded photos first."); return false; } };
  async function shrinkTo(file, max) { const url = URL.createObjectURL(file); const im = new Image(); im.src = url; await im.decode(); const k = Math.min(1, max / im.width); const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); return c.toDataURL("image/webp", 0.8); }
  const pick = (multi) => new Promise((res) => { const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.multiple = !!multi; i.onchange = () => res([...i.files]); i.click(); });
  const storeKB = () => Math.round(Object.keys(localStorage).reduce((a, k) => a + (localStorage.getItem(k) || "").length, 0) / 1024);
  const tile = (src, i, n, extra = "", video) => `<div class="m-tile" data-i="${i}"><div class="m-img">${video ? `<video src="${ZS.img(video)}" muted></video><span class="m-tag">Video</span>` : `<img src="${ZS.img(src)}" alt="" loading="lazy">`}${i === 0 && extra === "main" ? '<span class="m-tag main">Main image</span>' : ""}</div>${extra && extra !== "main" ? extra : ""}<div class="m-act"><button type="button" class="icon-btn" data-mv="-1" ${i ? "" : "disabled"} title="Move left">‹</button><button type="button" class="icon-btn" data-mv="1" ${i < n - 1 ? "" : "disabled"} title="Move right">›</button><span class="sp"></span>${video ? "" : '<button type="button" class="btn btn-ghost btn-xs" data-rep>Replace</button>'}<button type="button" class="btn btn-ghost btn-xs m-del" data-del>Delete</button></div></div>`;
  const move = (arr, i, d) => { const j = i + d; if (j < 0 || j >= arr.length) return arr; [arr[i], arr[j]] = [arr[j], arr[i]]; return arr; };

  VIEWS.media = { t: "Gallery & media", f(v) {
    let tab = v._tab || "products", pid = v._pid || ZS.products[0].id;
    const draw = () => {
      v._tab = tab; v._pid = pid;
      const tabs = [["products", "Product photos"], ["projects", "Projects gallery"], ["hero", "Home page slides"], ["services", "Service photos"]];
      let body = "";
      if (tab === "products") {
        const p = DB.get("products", []).find((x) => x.id === pid); const list = [p.image, ...(p.photo ? [p.photo] : []), ...(p.gallery || [])];
        body = `<div class="crd-h"><div><h3>${esc(p.name)}</h3><small>The first image is the main picture in the shop. The rest show in the product's photo carousel.</small></div><div class="toolbar"><select id="mProd">${ZS.categories.map((c) => `<optgroup label="${c.name}">${DB.get("products", []).filter((x) => x.category === c.id).map((x) => `<option value="${x.id}" ${x.id === pid ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</optgroup>`).join("")}</select><button class="btn btn-red btn-sm" data-add>+ Add photos</button><a class="btn btn-ghost btn-sm" target="_blank" href="../product.html?id=${p.id}">View on site</a></div></div>
          <div class="m-grid">${list.map((src, i) => tile(src, i, list.length, "main")).join("")}</div>`;
      } else if (tab === "projects") {
        const m = media();
        body = `<div class="crd-h"><div><h3>${m.projects.length} projects</h3><small>Shown on the Projects page. The first three also appear on the home page.</small></div><div class="toolbar"><button class="btn btn-red btn-sm" data-add>+ Add project</button><a class="btn btn-ghost btn-sm" target="_blank" href="../projects.html">View on site</a></div></div>
          <div class="m-grid wide">${m.projects.map((x, i) => tile(x.image, i, m.projects.length, `<div class="m-fields"><input class="input" data-f="title" value="${esc(x.title)}" placeholder="Project title"><div class="form-row"><input class="input" data-f="type" value="${esc(x.type)}" placeholder="Type, e.g. Roofing"><input class="input" data-f="stats" value="${esc(x.stats)}" placeholder="Key facts"></div></div>`)).join("")}</div>`;
      } else if (tab === "hero") {
        const m = media();
        body = `<div class="crd-h"><div><h3>${m.hero.length} slides</h3><small>The slideshow behind the home page headline. Wide landscape photos work best.</small></div><div class="toolbar"><button class="btn btn-red btn-sm" data-add>+ Add slides</button><a class="btn btn-ghost btn-sm" target="_blank" href="../index.html">View on site</a></div></div>
          <div class="m-grid wide">${m.hero.map((x, i) => tile(x.src, i, m.hero.length, `<div class="m-fields"><input class="input" data-f="caption" value="${esc(x.caption || "")}" placeholder="Caption"></div>`, x.video)).join("")}</div>`;
      } else {
        const m = media();
        body = `<div class="crd-h"><div><h3>Service photos</h3><small>One photo per service on the Services page.</small></div><a class="btn btn-ghost btn-sm" target="_blank" href="../services.html">View on site</a></div>
          <div class="m-grid wide">${ZS.services.map((x, i) => `<div class="m-tile" data-i="${i}"><div class="m-img"><img src="${ZS.img(m.services[x.id] || x.image)}" alt=""></div><div class="m-fields"><b>${esc(x.name)}</b></div><div class="m-act"><span class="sp"></span><button type="button" class="btn btn-ghost btn-xs" data-rep>Replace</button>${m.services[x.id] ? '<button type="button" class="btn btn-ghost btn-xs" data-reset>Use original</button>' : ""}</div></div>`).join("")}</div>`;
      }
      v.innerHTML = `<div class="tabs m-tabs">${tabs.map(([k, t]) => `<button data-t="${k}" class="${k === tab ? "on" : ""}">${t}</button>`).join("")}</div><div class="crd">${body}</div><small class="muted">Photos are resized and compressed when you upload them. This demo keeps them in the browser (about ${storeKB()} KB used of roughly 5,000 KB); the live system stores them in cloud storage.</small>`;
    };
    const prodList = (p) => [p.image, ...(p.photo ? [p.photo] : []), ...(p.gallery || [])];
    const saveProd = (list, what) => { const ps = DB.get("products", []), p = ps.find((x) => x.id === pid); p.image = list[0]; delete p.photo; p.gallery = list.slice(1); try { DB.set("products", ps); DB.log(me().name, `${what}: ${p.name}`); ZS.toast("Saved. The shop shows it straight away."); } catch (e) { ZS.toast("Browser storage is full. Remove some uploaded photos first."); } };
    v.onchange = (e) => {
      if (e.target.id === "mProd") { pid = e.target.value; draw(); return; }
      const f = e.target.dataset.f; if (!f) return; const i = +e.target.closest("[data-i]").dataset.i, m = media();
      (tab === "projects" ? m.projects : m.hero)[i][f] = e.target.value; saveMedia(m, `Edited ${tab === "projects" ? "project" : "home slide"} text`);
    };
    v.onclick = async (e) => {
      const t = e.target.closest("[data-t]"); if (t) { tab = t.dataset.t; return draw(); }
      const at = e.target.closest("[data-i]"), i = at ? +at.dataset.i : -1;
      const big = tab === "hero" ? 1600 : 1000;
      if (e.target.closest("[data-add]")) {
        const files = await pick(true); if (!files.length) return; const srcs = []; for (const f of files) srcs.push(await shrinkTo(f, big));
        if (tab === "products") saveProd([...prodList(DB.get("products", []).find((x) => x.id === pid)), ...srcs], `Added ${srcs.length} photo(s)`);
        else { const m = media(); if (tab === "projects") srcs.forEach((src) => m.projects.push({ title: "New project", type: "Steel structure", stats: "", image: src })); else srcs.forEach((src) => m.hero.push({ src, caption: "" })); saveMedia(m, `Added ${srcs.length} ${tab === "projects" ? "project(s)" : "home slide(s)"}`); }
        return draw();
      }
      if (i < 0) return;
      if (e.target.closest("[data-rep]")) {
        const [f] = await pick(false); if (!f) return; const src = await shrinkTo(f, big);
        if (tab === "products") { const l = prodList(DB.get("products", []).find((x) => x.id === pid)); l[i] = src; saveProd(l, "Replaced a photo"); }
        else { const m = media(); if (tab === "projects") m.projects[i].image = src; else if (tab === "hero") { m.hero[i] = { src, caption: m.hero[i].caption }; } else m.services[ZS.services[i].id] = src; saveMedia(m, `Replaced a ${tab === "services" ? "service" : tab === "projects" ? "project" : "home slide"} photo`); }
        return draw();
      }
      if (e.target.closest("[data-reset]")) { const m = media(); delete m.services[ZS.services[i].id]; saveMedia(m, "Restored original service photo"); return draw(); }
      const mv = e.target.closest("[data-mv]");
      if (mv) { const d = +mv.dataset.mv; if (tab === "products") saveProd(move(prodList(DB.get("products", []).find((x) => x.id === pid)), i, d), "Reordered photos"); else { const m = media(); move(tab === "projects" ? m.projects : m.hero, i, d); saveMedia(m, `Reordered ${tab === "projects" ? "projects" : "home slides"}`); } return draw(); }
      if (e.target.closest("[data-del]")) {
        if (tab === "products") { const l = prodList(DB.get("products", []).find((x) => x.id === pid)); if (l.length < 2) return ZS.toast("A product needs at least one photo"); if (!confirm("Delete this photo?")) return; l.splice(i, 1); saveProd(l, "Deleted a photo"); }
        else { const m = media(), arr = tab === "projects" ? m.projects : m.hero; if (arr.length < 2) return ZS.toast("Keep at least one"); if (!confirm(tab === "projects" ? `Delete the project "${arr[i].title}"?` : "Delete this slide?")) return; arr.splice(i, 1); saveMedia(m, `Deleted a ${tab === "projects" ? "project" : "home slide"}`); }
        return draw();
      }
    };
    draw();
  } };

  VIEWS.content = { t: "Website & socials", f(v) {
    const s = DB.settings();
    v.innerHTML = `<div class="g2"><form class="crd form" id="wf"><div class="crd-h"><h3>Website announcement bar</h3></div><div class="field"><textarea class="input" name="announcement" style="min-height:90px">${esc(s.announcement)}</textarea><small class="hint">Shown at the top of every shop page. Leave empty to hide.</small></div>
        <div class="crd-h mt-1"><h3>Social media links</h3><small>Paste each page address. Left empty, the icon opens the platform's home page.</small></div>${["facebook", "instagram", "tiktok", "linkedin", "youtube"].map((k) => `<div class="field"><label style="text-transform:capitalize">${k}</label><input class="input" name="s_${k}" value="${esc(/^https?:/.test((s.socials || {})[k] || "") ? s.socials[k] : "")}" placeholder="https://www.${k}.com/your-page"></div>`).join("")}
        <button class="btn btn-sm">Publish changes</button></form>
      <div class="crd"><div class="crd-h"><h3>Social media starter plan</h3><small>ZS has no social accounts yet. Recommended launch set:</small></div>
        <ul class="ticks"><li><span><b>Facebook + WhatsApp Business catalogue</b>: where Ghanaian contractors already ask for prices</span></li><li><span><b>TikTok + Instagram Reels</b>: roll-forming and roof installation videos, the most shareable content in the trade</span></li><li><span><b>LinkedIn</b>: company page for steel structure tenders and corporate buyers</span></li><li><span><b>YouTube</b>: buying guides (gauge, profiles, colours) that rank on Google</span></li><li><span><b>Google Business Profile</b>: reviews and map pin for "roofing sheets Kumasi" searches</span></li></ul>
        <a class="btn btn-ghost btn-sm" href="../index.html" target="_blank">Preview website</a></div></div>`;
    $("#wf").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const st2 = DB.settings(); st2.announcement = d.announcement; st2.socials = Object.fromEntries(Object.entries(d).filter(([k]) => k.startsWith("s_")).map(([k, val]) => [k.slice(2), val])); DB.set("settings", st2); DB.log(me().name, "Updated website announcement and social links"); ZS.toast("Website updated"); };
  } };

  // ---- messages (v2 contact + v1 enquiries)
  VIEWS.messages = { t: "Messages & enquiries", f(v) {
    const m = DB.get("messages", []), q = JSON.parse(localStorage.getItem("zs_v1_enquiries") || "[]");
    const rows = [...m.map((x) => ({ ...x, src: x.source || "Contact form", when: x.at || x.date })), ...q.map((x) => ({ ...x, id: x.ref, src: "Quote form (V1)", when: x.date, message: `${x.product || ""} ${x.qty || ""} ${x.message || ""}` }))].sort((a, b) => String(b.when).localeCompare(String(a.when)));
    v.innerHTML = `<div class="crd"><div class="crd-h"><h3>${rows.length} messages</h3><small>Contact forms from the website land here and in the sales inbox</small></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>From</th><th>Message</th><th>Source</th><th>Received</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.name)}</b><br><small class="muted">${esc(r.phone)} ${esc(r.email || "")}</small></td><td style="max-width:420px">${esc(r.message)}</td><td><small>${r.src}</small></td><td><small>${fmtD(r.when, 1)}</small></td><td><a class="btn btn-wa btn-xs" target="_blank" rel="noopener" href="https://wa.me/233${String(r.phone || "").replace(/\D/g, "").replace(/^0/, "")}">Reply</a></td></tr>`).join("") || `<tr><td colspan="5" class="muted tc" style="padding:2rem">No messages yet. Send one from the website's contact page.</td></tr>`}</tbody></table></div></div>`;
    const mm = DB.get("messages", []); mm.forEach((x) => (x.status = "Read")); DB.set("messages", mm);
  } };

  // ---- organogram
  VIEWS.organogram = { t: "Organogram", f(v) {
    const draw = () => { const s = DB.get("staff", []);
      v.innerHTML = `<div class="crd"><div class="crd-h"><h3>Company structure</h3><div class="toolbar"><button class="btn btn-ghost btn-sm" onclick="print()">Print</button><button class="btn btn-sm" id="sNew">+ Add position</button></div></div><div class="org">${ZS.orgTree(s)}</div></div>
        <div class="crd"><div class="crd-h"><h3>Positions</h3><small>Edit names once ZS confirms their structure</small></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name / title</th><th>Role</th><th>Department</th><th>Reports to</th><th></th></tr></thead><tbody>${s.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.role)}</td><td>${esc(x.dept)}</td><td>${esc(s.find((y) => y.id === x.reports)?.name || "—")}</td><td><button class="btn btn-ghost btn-xs" data-se="${x.id}">Edit</button></td></tr>`).join("")}</tbody></table></div></div>`; };
    const fit = () => { const o = v.querySelector(".org"), t = o?.firstElementChild; if (!t) return; t.style.zoom = 1; const k = Math.min(1, (o.clientWidth - 8) / t.scrollWidth); t.style.zoom = k; };
    draw(); requestAnimationFrame(fit); addEventListener("resize", fit);
    const form = (x) => { const s = DB.get("staff", []); drawer(x ? "Edit position" : "Add position", `<form class="form" id="sf"><div class="field"><label>Name or title</label><input class="input" name="name" value="${esc(x?.name || "")}" required></div><div class="field"><label>Role</label><input class="input" name="role" value="${esc(x?.role || "")}"></div><div class="form-row"><div class="field"><label>Department</label><select class="input" name="dept">${["Management", "Operations", "Sales", "Finance", "Production", "Stores", "Logistics"].map((d) => `<option ${x?.dept === d ? "selected" : ""}>${d}</option>`).join("")}</select></div><div class="field"><label>Reports to</label><select class="input" name="reports"><option value="">— Top of company —</option>${s.filter((y) => y.id !== x?.id).map((y) => `<option value="${y.id}" ${x?.reports === y.id ? "selected" : ""}>${esc(y.name)}</option>`).join("")}</select></div></div><div class="flex gap"><button class="btn btn-sm">Save</button>${x ? '<button type="button" class="btn btn-ghost btn-sm" id="sDel">Remove</button>' : ""}</div></form>`);
      $("#sf").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const s2 = DB.get("staff", []); if (x) Object.assign(s2.find((y) => y.id === x.id), { ...d, reports: d.reports || null }); else s2.push({ id: "S" + Date.now(), ...d, reports: d.reports || null }); DB.set("staff", s2); DB.log(me().name, `Updated organogram: ${d.name}`); closeDrawer(); draw(); };
      $("#sDel")?.addEventListener("click", () => { const s2 = DB.get("staff", []).filter((y) => y.id !== x.id).map((y) => (y.reports === x.id ? { ...y, reports: x.reports } : y)); DB.set("staff", s2); closeDrawer(); draw(); }); };
    v.onclick = (e) => { const b = e.target.closest("[data-se]"); if (b) form(DB.get("staff", []).find((y) => y.id === b.dataset.se)); if (e.target.id === "sNew") form(null); };
  } };

  // ---- users & roles
  VIEWS.users = { t: "Users & roles", f(v) {
    const mods = [["dashboard", "Dashboard"], ["analytics", "Analytics"], ["orders", "Orders"], ["pos", "POS"], ["quotes", "Quotes"], ["products", "Prices"], ["inventory", "Inventory"], ["suppliers", "Purchasing"], ["finance", "Finance"], ["settings", "Settings"]];
    const users = DB.get("users", []);
    v.innerHTML = `<div class="crd"><div class="crd-h"><h3>System users</h3><small>${users.filter((u) => u.active !== false).length} active of ${users.length}</small><span class="sp"></span><button class="btn btn-red btn-sm" id="uAdd">+ Add user</button></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>User</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Last sign-in</th><th></th></tr></thead><tbody>${users.map((u) => `<tr><td><div class="u-cell">${avatar(u, "u-av")}<b>${esc(u.name)}</b>${u.id === me().id ? ' <small class="muted">(you)</small>' : ""}</div></td><td>${esc(u.email)}</td><td>${esc(u.phone || "—")}</td><td>${esc(u.role)}</td><td>${u.active === false ? '<span class="st">Deactivated</span>' : u.mustChange ? '<span class="st warn">Temporary password</span>' : '<span class="st ok">Active</span>'}</td><td><small>${u.lastLogin ? fmtD(u.lastLogin, 1) : "Never"}</small></td><td class="r"><button class="btn btn-ghost btn-xs" data-u="${u.id}">Edit</button></td></tr>`).join("")}</tbody></table></div></div>
      <div class="crd"><div class="crd-h"><h3>Permission matrix</h3><small>Role-based access from the BMS proposal</small></div><div class="tbl-wrap"><table class="tbl perm"><thead><tr><th>Role</th>${mods.map(([, t]) => `<th style="text-align:center">${t}</th>`).join("")}</tr></thead><tbody>${Object.entries(ROLES).map(([r, p]) => `<tr><td><b>${r}</b></td>${mods.map(([k]) => `<td><span class="dot ${p === "*" || p.includes(k) ? "" : "no"}"></span></td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`;
    $("#uAdd").onclick = () => userForm(null, v);
    v.querySelector("tbody").onclick = (e) => { const b = e.target.closest("[data-u]"); if (b) userForm(DB.get("users", []).find((x) => x.id === b.dataset.u), v); };
  } };

  function userForm(u, v) {
    const isNew = !u, self = u && u.id === me().id, gen = () => "ZS-" + Math.random().toString(36).slice(2, 6) + Math.floor(10 + Math.random() * 89);
    let photo = u?.photo || "";
    drawer(isNew ? "Add a user" : `Edit ${esc(u.name)}`, `<form class="form" id="uf">
      <div class="u-photo"><span id="uPh">${avatar(u || { name: "?", photo }, "u-av lg")}</span><label class="btn btn-ghost btn-sm">Upload photo<input type="file" accept="image/*" id="uPf" hidden></label>${photo ? '<button type="button" class="btn btn-ghost btn-sm" id="uPx">Remove</button>' : ""}</div>
      <div class="field"><label>Full name</label><input class="input" name="name" required value="${esc(u?.name || "")}"></div>
      <div class="form-row"><div class="field"><label>Email (sign-in)</label><input class="input" name="email" type="email" required value="${esc(u?.email || "")}"></div><div class="field"><label>Phone</label><input class="input" name="phone" type="tel" value="${esc(u?.phone || "")}" placeholder="024 000 0000"></div></div>
      <div class="field"><label>Role</label><select class="input" name="role" ${self ? "disabled" : ""}>${Object.keys(ROLES).map((r) => `<option ${u?.role === r ? "selected" : ""}>${r}</option>`).join("")}</select>${self ? '<small class="hint">You can\'t change your own role.</small>' : ""}</div>
      <div class="field"><label>${isNew ? "Temporary password" : "Set a new password (optional)"}</label><div class="flex gap"><input class="input" name="pw" type="password" ${isNew ? "required" : ""} minlength="8" autocomplete="new-password" style="flex:1"><button type="button" class="btn btn-ghost btn-sm" id="uGen">Generate</button></div><small class="hint">At least 8 characters with a letter and a number. ${self ? "" : "They'll be asked to change it when they first sign in."}</small></div>
      ${isNew || self ? "" : `<label class="check"><input type="checkbox" name="active" ${u.active === false ? "" : "checked"}> Account active (untick to block sign-in)</label>`}
      <div class="flex gap wrap"><button class="btn btn-red">${isNew ? "Create user" : "Save changes"}</button>${isNew || self ? "" : '<button type="button" class="btn btn-ghost" id="uDel" style="color:var(--red-600)">Delete user</button>'}</div>
      <small class="muted" id="uMsg"></small></form>`);
    const f = $("#uf");
    photoInput($("#uPf"), (d) => { photo = d; $("#uPh").innerHTML = avatar({ photo }, "u-av lg"); });
    $("#uPx")?.addEventListener("click", () => { photo = ""; $("#uPh").innerHTML = avatar({ name: f.name.value || "?" }, "u-av lg"); });
    $("#uGen").onclick = () => { f.pw.value = gen(); f.pw.type = "text"; };
    $("#uDel")?.addEventListener("click", () => {
      const admins = DB.get("users", []).filter((x) => x.role === "System Administrator" && x.active !== false);
      if (u.role === "System Administrator" && admins.length < 2) return ($("#uMsg").textContent = "You can't delete the only active administrator.");
      if (!confirm(`Delete ${u.name}? They will no longer be able to sign in. Deactivating keeps their history instead.`)) return;
      DB.set("users", DB.get("users", []).filter((x) => x.id !== u.id)); DB.log(me().name, `Deleted user ${u.name} (${u.role})`); closeDrawer(); ZS.toast("User deleted"); VIEWS.users.f(v);
    });
    f.onsubmit = async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(f)), all = DB.get("users", []), em = d.email.trim().toLowerCase();
      if (all.some((x) => x.email.toLowerCase() === em && x.id !== u?.id)) return ($("#uMsg").textContent = "Another user already has this email.");
      if (d.pw && !strong(d.pw)) return ($("#uMsg").textContent = "Password needs at least 8 characters with a letter and a number.");
      const patch = { name: d.name.trim(), email: em, phone: d.phone.trim(), photo };
      if (!self) patch.role = d.role;
      if (d.pw) { patch.pass = await pwHash(d.pw); patch.mustChange = !self; }
      if (isNew) {
        const id = "U" + (Math.max(0, ...all.map((x) => +String(x.id).replace(/\D/g, "") || 0)) + 1);
        all.push({ id, active: true, created: new Date().toISOString(), ...patch }); DB.set("users", all);
        DB.log(me().name, `Added user ${patch.name} (${patch.role})`); ZS.toast("User created. Share the temporary password with them in person.");
      } else {
        if (!self && !d.active && u.role === "System Administrator" && all.filter((x) => x.role === "System Administrator" && x.active !== false && x.id !== u.id).length === 0) return ($("#uMsg").textContent = "You can't deactivate the only active administrator.");
        if (!self) patch.active = !!d.active;
        const was = { ...u }; saveUser(u.id, patch);
        const ch = [patch.role && patch.role !== was.role && `role to ${patch.role}`, d.pw && "password reset", !self && patch.active !== (was.active !== false) && (patch.active ? "reactivated" : "deactivated")].filter(Boolean);
        DB.log(me().name, `Updated user ${patch.name}${ch.length ? ": " + ch.join(", ") : ""}`); ZS.toast("User saved");
      }
      closeDrawer(); VIEWS.users.f(v); if (self) shell();
    };
  }

  VIEWS.profile = { t: "My profile", f(v) {
    const u = DB.get("users", []).find((x) => x.id === me().id) || me();
    let photo = u.photo || "";
    v.innerHTML = `<div class="prof-grid">
      <form class="crd form" id="pf"><div class="crd-h"><h3>Profile</h3></div>
        <div class="u-photo"><span id="pPh">${avatar(u, "u-av lg")}</span><label class="btn btn-ghost btn-sm">Change photo<input type="file" accept="image/*" id="pPf" hidden></label></div>
        <div class="field"><label>Full name</label><input class="input" name="name" required value="${esc(u.name)}"></div>
        <div class="field"><label>Phone</label><input class="input" name="phone" type="tel" value="${esc(u.phone || "")}"></div>
        <div class="field"><label>Email (sign-in)</label><input class="input" value="${esc(u.email)}" disabled><small class="hint">Ask the system administrator to change your email or role.</small></div>
        <div class="field"><label>Role</label><input class="input" value="${esc(u.role)}" disabled></div>
        <button class="btn btn-red">Save profile</button></form>
      <form class="crd form" id="cpf"><div class="crd-h"><h3>Change password</h3>${u.mustChange ? '<span class="st warn">Temporary password</span>' : ""}</div>
        <div class="field"><label>Current password</label><input class="input" name="cur" type="password" required autocomplete="current-password"></div>
        <div class="field"><label>New password</label><input class="input" name="pw" type="password" required minlength="8" autocomplete="new-password"><small class="hint">At least 8 characters with a letter and a number.</small></div>
        <div class="field"><label>Confirm new password</label><input class="input" name="pw2" type="password" required autocomplete="new-password"></div>
        <div class="login-err" id="cpMsg" hidden></div>
        <button class="btn btn-dark">Update password</button>
        <small class="muted">Last sign-in: ${u.lastLogin ? fmtD(u.lastLogin, 1) : "now"}</small></form></div>`;
    photoInput($("#pPf"), (d) => { photo = d; $("#pPh").innerHTML = avatar({ photo }, "u-av lg"); });
    $("#pf").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); saveUser(u.id, { name: d.name.trim(), phone: d.phone.trim(), photo }); DB.log(d.name.trim(), "Updated own profile"); ZS.toast("Profile saved"); shell(); };
    $("#cpf").onsubmit = async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), m = $("#cpMsg"), err = (t) => { m.hidden = false; m.textContent = t; };
      const fresh = DB.get("users", []).find((x) => x.id === u.id);
      if (!(await pwOk(fresh, d.cur))) return err("Your current password is not correct.");
      if (!strong(d.pw)) return err("New password needs at least 8 characters with a letter and a number.");
      if (d.pw !== d.pw2) return err("The new passwords don't match.");
      if (d.pw === d.cur) return err("Choose a password different from the current one.");
      saveUser(u.id, { pass: await pwHash(d.pw), mustChange: false }); DB.log(u.name, "Changed own password"); ZS.toast("Password updated"); VIEWS.profile.f(v);
    };
  } };

  VIEWS.activity = { t: "Activity log", f(v) {
    v.innerHTML = `<div class="crd"><div class="crd-h"><h3>Audit trail</h3><small>Every change is recorded with who and when</small></div><table class="tbl"><tbody>${DB.get("activity", []).map((a) => `<tr><td style="width:170px"><small>${fmtD(a.at, 1)}</small></td><td><b>${esc(a.who)}</b></td><td>${esc(a.what)}</td></tr>`).join("")}</tbody></table></div>`;
  } };

  VIEWS.help = { t: "Staff guides", f(v) {
    const G = [["admin-prices", "products", "Change prices and photos", "Update prices, stock and product photos. The website updates instantly.", ["Open Products & prices", "Type a new price, press Enter", "Open a product to upload a photo"]],
      ["admin-orders", "orders", "Process an order", "Record payment and move orders from New to Delivered.", ["Open Orders", "Open an order", "Record payment or update status"]],
      ["admin-reports", "analytics", "Export sales reports", "Download most-sold products and revenue as PDF, PowerPoint or Excel.", ["Open Sales analytics", "Pick the period", "Export PDF or PowerPoint"]]].filter((g) => can(g[1]));
    v.innerHTML = `<div class="crd"><div class="crd-h"><h3>Staff guides</h3><small>Only staff signed in to the business system can see these</small></div><div class="help-grid">${G.map(([t, view, title, desc, steps]) => `<div class="help-card"><b>${title}</b><p class="muted">${desc}</p><ol>${steps.map((x) => `<li>${x}</li>`).join("")}</ol><button class="btn btn-sm" data-tour="${t}" data-view="${view}">${I("spark")} Start interactive guide</button></div>`).join("") || `<p class="muted">No guides for your role yet.</p>`}</div></div>`;
    v.onclick = (e) => { const b = e.target.closest("[data-tour]"); if (!b) return; location.hash = b.dataset.view; setTimeout(() => ZS.runTour(b.dataset.tour), 600); };
  } };

  VIEWS.settings = { t: "Settings", f(v) {
    const s = DB.settings();
    v.innerHTML = `<form class="g2" id="setf"><div class="crd form"><div class="crd-h"><h3>Payments</h3></div>
        <div class="field"><label>Paystack public key</label><input class="input" name="paystackPublicKey" value="${esc(s.paystackPublicKey)}" placeholder="pk_test_…"><small class="hint">Leave empty to use the built-in demo checkout. A test key opens Paystack's real test checkout. Secret keys live only on the server, never here.</small></div>
        <div class="form-row"><div class="field"><label>Paystack fee (%)</label><input class="input" name="paystackFee" type="number" step="0.01" value="${s.paystackFee}"></div><div class="field"><label>&nbsp;</label><label class="check"><input type="checkbox" name="customerPaysFee" ${s.customerPaysFee !== false ? "checked" : ""}> Customer pays the Paystack fee</label></div></div>
        <div class="field"><label>WhatsApp order line (international format)</label><input class="input" name="whatsapp" value="${esc(s.whatsapp)}"></div>
        <div class="form-row"><div class="field"><label>MoMo network</label><input class="input" name="momo_network" value="${esc(s.momo.network)}"></div><div class="field"><label>MoMo number</label><input class="input" name="momo_number" value="${esc(s.momo.number)}"></div></div>
        <div class="field"><label>MoMo account name</label><input class="input" name="momo_name" value="${esc(s.momo.name)}"></div>
        <div class="form-row"><div class="field"><label>Bank</label><input class="input" name="bank_name" value="${esc(s.bank.name)}"></div><div class="field"><label>Account number</label><input class="input" name="bank_account" value="${esc(s.bank.account)}"></div></div></div>
      <div class="crd form"><div class="crd-h"><h3>Tax on invoices</h3></div>
        <label class="check"><input type="checkbox" name="taxReg" ${(s.tax || {}).registered ? "checked" : ""}> VAT registered: show NHIL 2.5%, GETFund 2.5% and VAT 15% on invoices</label>
        <div class="field mt-1"><label>TIN / VAT number</label><input class="input" name="tin" value="${esc((s.tax || {}).tin || "")}" placeholder="e.g. C000XXXXXXX"><small class="hint">Printed on every invoice and receipt. Prices on the website already include tax.</small></div>
        <div class="crd-h mt-2"><h3>Delivery zones</h3></div>${s.deliveryZones.map((z, i) => `<div class="form-row"><input class="input" name="z${i}" value="${esc(z.zone)}"><input class="input" name="f${i}" type="number" value="${z.fee}"></div>`).join("")}
        <button class="btn btn-sm">Save settings</button>
        <div class="crd-h mt-2"><h3>Demo data</h3></div><p class="muted mb-0" style="font-size:.88rem">Restore the original sample orders, stock and customers. Orders you placed during the demo will be removed.</p><button type="button" class="btn btn-ghost btn-sm" id="reset">Reset demo data</button></div></form>`;
    $("#setf").onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const s2 = DB.settings();
      s2.tax = { registered: !!d.taxReg, tin: (d.tin || "").trim() }; Object.assign(s2, { paystackPublicKey: d.paystackPublicKey.trim(), paystackFee: +d.paystackFee, customerPaysFee: !!d.customerPaysFee, whatsapp: d.whatsapp.replace(/\D/g, ""), momo: { network: d.momo_network, number: d.momo_number, name: d.momo_name }, bank: { ...s2.bank, name: d.bank_name, account: d.bank_account } });
      s2.deliveryZones = s2.deliveryZones.map((z, i) => ({ zone: d["z" + i], fee: +d["f" + i] })); DB.set("settings", s2); DB.log(me().name, "Updated payment and delivery settings"); ZS.toast("Settings saved"); };
    $("#reset").onclick = () => { if (confirm("Reset all demo data?")) { const u = me(); DB.reset(); sessionStorage.setItem("zs_admin", JSON.stringify(u)); ZS.toast("Demo data restored"); route(); } };
  } };

  // ---------------------------------------------------------------- boot
  addEventListener("DOMContentLoaded", () => {
    const as = new URLSearchParams(location.search).get("as"); // demo shortcut, e.g. ?as=U1
    if (as) { const u = DB.get("users", []).find((x) => x.id === as); if (u) session(u); }
    me() ? shell() : login();
  });
})();
