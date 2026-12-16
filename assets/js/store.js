/* ZS International v2 — demo data store (localStorage).
   In production this layer becomes REST calls to the Node/Express + MongoDB API;
   the shape of every record here mirrors the planned collections. */
window.DB = (() => {
  const NS = "zs_v2_";
  const VERSION = 14;
  const get = (k, d = null) => { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const set = (k, v) => { localStorage.setItem(NS + k, JSON.stringify(v)); dispatchEvent(new CustomEvent("db:change", { detail: k })); return v; };

  // deterministic PRNG so every demo shows the same history
  let seed = 20261216;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const between = (a, b) => Math.floor(a + rnd() * (b - a + 1));
  const iso = (d) => d.toISOString();
  const daysAgo = (n, h = between(8, 17)) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, between(0, 59), 0, 0); return d; };

  const FIRST = ["Kwame", "Akosua", "Yaw", "Ama", "Kofi", "Abena", "Kwabena", "Efua", "Kojo", "Adwoa", "Kwaku", "Afia", "Nana", "Esi", "Kweku", "Yaa", "Fiifi", "Akua", "Mensah", "Selorm", "Eli", "Dela", "Ibrahim", "Fatima", "Sena", "Joseph", "Grace", "Emmanuel", "Mercy", "Daniel"];
  const LAST = ["Asante", "Owusu", "Boateng", "Mensah", "Osei", "Appiah", "Agyeman", "Danso", "Amoah", "Sarpong", "Frimpong", "Badu", "Opoku", "Antwi", "Ofori", "Bonsu", "Yeboah", "Darko", "Acheampong", "Adjei"];
  const TOWNS = ["Ejisu", "Kumasi – Adum", "Kumasi – Asokwa", "Kumasi – Bantama", "Kwabre", "Juaben", "Konongo", "Obuasi", "Bekwai", "Mampong", "Kumasi – Ahodwo", "Kumasi – Suame", "Accra", "Techiman", "Sunyani"];
  const COMPANIES = ["Asante Builders Ltd", "Golden Roof Contractors", "Kumasi Steel Works", "Royal Estates GH", "Ashanti Agro Sheds", "Prime Fabrication Hub", "Bekwai Hardware", "Unity Construction", "Sunrise Developers", "KNUST Works Dept."];

  function buildSeed() {
    seed = 20261216;
    const products = ZS.products.map((p) => ({ ...p, active: true, cost: Math.round((p.price || 0) * 0.74), locations: { "Main yard": Math.round(p.stock * 0.8), "Showroom": Math.round(p.stock * 0.2) } }));

    // customers
    const customers = [];
    for (let i = 0; i < 46; i++) {
      const biz = i < 10;
      const fn = pick(FIRST), ln = pick(LAST);
      customers.push({ id: "CUS-" + String(1001 + i), name: biz ? COMPANIES[i] : `${fn} ${ln}`, contact: `${fn} ${ln}`, type: biz ? "Contractor" : pick(["Individual", "Individual", "Fabricator", "Retailer"]),
        phone: "0" + pick(["24", "54", "55", "20", "50", "27", "26"]) + between(1000000, 9999999), email: biz ? `${COMPANIES[i].split(" ")[0].toLowerCase()}@example.com` : `${fn.toLowerCase()}.${ln.toLowerCase()}@example.com`,
        town: pick(TOWNS), since: iso(daysAgo(between(60, 900))), creditLimit: biz ? pick([20000, 50000, 80000]) : 0 });
    }

    // orders over ~200 days
    const sellable = products.filter((p) => !p.quoteOnly);
    const weights = sellable.map((p) => (p.featured ? 5 : 2) + (p.category === "roofing" ? 3 : 0));
    const wpick = () => { const t = weights.reduce((a, b) => a + b, 0); let r = rnd() * t; for (let i = 0; i < sellable.length; i++) { r -= weights[i]; if (r <= 0) return sellable[i]; } return sellable[0]; };
    const orders = [];
    const CHANNELS = [["Website · Paystack", 0.3], ["Website · WhatsApp", 0.25], ["Walk-in", 0.3], ["Phone", 0.15]];
    const chan = () => { let r = rnd(); for (const [c, w] of CHANNELS) { if ((r -= w) <= 0) return c; } return "Walk-in"; };
    let on = 1001;
    for (let d = 200; d >= 0; d--) {
      const n = d % 7 === 0 ? between(0, 1) : between(1, d < 30 ? 4 : 3);
      for (let k = 0; k < n; k++) {
        const c = pick(customers), items = [];
        const lines = between(1, 3);
        for (let l = 0; l < lines; l++) {
          const p = wpick();
          const opt = {};
          if (p.options?.colour) opt.colour = pick(p.options.colour);
          if (p.options?.gauge) opt.gauge = pick(p.options.gauge).id;
          if (p.options?.size) opt.size = pick(p.options.size).id;
          const f = (p.options?.gauge?.find((g) => g.id === opt.gauge)?.f || 1) * (p.options?.size?.find((g) => g.id === opt.size)?.f || 1);
          const qty = p.category === "roofing" ? between(20, 260) : p.category === "paints" ? between(1, 12) : p.category === "structural" ? between(1, 8) : between(4, 60);
          items.push({ pid: p.id, name: p.name, opt, qty, price: Math.round(p.price * f), unit: p.unit, label: [opt.colour && ZS.colourById(opt.colour).name, opt.gauge && opt.gauge + " mm", opt.size && p.options.size.find((x) => x.id === opt.size).label].filter(Boolean).join(" · ") });
        }
        const subtotal = items.reduce((a, i) => a + i.qty * i.price, 0);
        const channel = chan();
        const delivery = channel === "Walk-in" ? 0 : pick([0, 150, 250, 400]);
        const date = daysAgo(d);
        const age = d;
        let status = age > 6 ? (rnd() < 0.05 ? "Cancelled" : "Delivered") : pick(["New", "Paid", "Processing", "Ready", "Out for delivery", "Delivered"]);
        if (status === "New" && (channel.includes("Paystack") || channel === "Walk-in")) status = "Paid";
        const paid = status !== "New" && status !== "Cancelled";
        orders.push({ id: "ZS-" + on++, date: iso(date), customer: c.id, customerName: c.name, phone: c.phone, town: c.town, channel,
          payment: channel.includes("Paystack") ? "Paystack (card/MoMo)" : channel.includes("WhatsApp") ? pick(["MTN MoMo", "Bank transfer"]) : pick(["Cash", "MTN MoMo", "Bank transfer", "Credit (30 days)"]),
          items, subtotal, delivery, total: subtotal + delivery, status, paid: paid ? subtotal + delivery : 0,
          timeline: ["New", "Paid", "Processing", "Ready", "Out for delivery", "Delivered"].slice(0, Math.max(1, ["New", "Paid", "Processing", "Ready", "Out for delivery", "Delivered"].indexOf(status) + 1)).map((s2, k) => ({ s: s2, at: iso(new Date(+date + k * 5.5 * 36e5)) })) });
      }
    }

    // stock movements (recent)
    const movements = [];
    orders.slice(-60).forEach((o) => o.items.forEach((i) => movements.push({ id: "MV-" + movements.length, date: o.date, type: "Issue", pid: i.pid, qty: -i.qty, location: "Main yard", ref: o.id, by: "Sales" })));
    const suppliers = [
      { id: "SUP-01", name: "Tema Steel Mills", contact: "Mr. Larbi", phone: "0302 000 111", items: "H/I-beams, angles, plates", terms: "30 days", rating: 4.6 },
      { id: "SUP-02", name: "Huaxin Coated Coils (CN)", contact: "Lily Zhang", phone: "+86 21 0000 0000", items: "PPGI / PPGL coils", terms: "LC at sight", rating: 4.4 },
      { id: "SUP-03", name: "3TREES Ghana (Accra showroom)", contact: "Sales desk", phone: "030 000 0000", items: "3TREES paints", terms: "14 days", rating: 4.8 },
      { id: "SUP-04", name: "Western Galvanising Co.", contact: "Kofi Arthur", phone: "024 000 2222", items: "Purlins, tubes, GI pipes", terms: "Cash on delivery", rating: 4.1 },
      { id: "SUP-05", name: "XCMG Equipment Dealer GH", contact: "Fleet desk", phone: "030 000 3333", items: "Excavators, loaders, parts", terms: "50% deposit", rating: 4.5 },
    ];
    const purchaseOrders = [
      { id: "PO-2041", date: iso(daysAgo(26)), supplier: "SUP-02", items: [{ pid: "coil-ppgi", qty: 24, cost: 21500 }], status: "Received", total: 516000 },
      { id: "PO-2042", date: iso(daysAgo(18)), supplier: "SUP-01", items: [{ pid: "h-beam", qty: 120, cost: 1380 }, { pid: "i-beam", qty: 80, cost: 1080 }], status: "Received", total: 252000 },
      { id: "PO-2043", date: iso(daysAgo(9)), supplier: "SUP-03", items: [{ pid: "paint-emulsion", qty: 80, cost: 310 }, { pid: "paint-exterior", qty: 60, cost: 415 }], status: "In transit", total: 49700 },
      { id: "PO-2044", date: iso(daysAgo(3)), supplier: "SUP-04", items: [{ pid: "c-purlin", qty: 600, cost: 178 }, { pid: "square-tube", qty: 400, cost: 137 }], status: "Ordered", total: 161600 },
    ];
    purchaseOrders.filter((p) => p.status === "Received").forEach((po) => po.items.forEach((i) => movements.push({ id: "MV-" + movements.length, date: po.date, type: "Receive", pid: i.pid, qty: i.qty, location: "Main yard", ref: po.id, by: "Stores" })));
    movements.push({ id: "MV-T1", date: iso(daysAgo(4)), type: "Transfer", pid: "paint-emulsion", qty: 20, location: "Main yard → Showroom", ref: "TRF-118", by: "Stores" });
    movements.push({ id: "MV-A1", date: iso(daysAgo(2)), type: "Adjust", pid: "roof-corrugated", qty: -12, location: "Main yard", ref: "Damaged in handling", by: "Stores" });
    movements.sort((a, b) => b.date.localeCompare(a.date));

    // low stock demo
    const low = { "paint-texture": 9, "roof-selflock": 410, "z-purlin": 180 };
    products.forEach((p) => { if (low[p.id] != null) { p.stock = low[p.id]; p.locations = { "Main yard": low[p.id], Showroom: 0 }; } });

    const quotations = [
      { id: "QT-3310", date: iso(daysAgo(5)), customer: customers[0].id, customerName: customers[0].name, items: [{ pid: "h-beam", name: "H-Beam (Wide Flange) 200 × 200", qty: 48, price: 5550 }, { pid: "z-purlin", name: "Z Purlin Z200", qty: 160, price: 358 }, { pid: "roof-longspan", name: "Long-Span 0.45 mm charcoal", qty: 1400, price: 93 }], status: "Sent", validUntil: iso(daysAgo(-2)), note: "Two-bay warehouse, Ejisu industrial area" },
      { id: "QT-3311", date: iso(daysAgo(2)), customer: customers[3].id, customerName: customers[3].name, items: [{ pid: "roof-steptile", name: "Step Tile 0.40 mm brick red", qty: 2600, price: 103 }], status: "Accepted", validUntil: iso(daysAgo(-5)), note: "Estate phase 2: 22 houses" },
      { id: "QT-3312", date: iso(daysAgo(1)), customer: customers[14].id, customerName: customers[14].name, items: [{ pid: "excavator", name: "Hydraulic Excavator (22 t), new", qty: 1, price: 1185000 }], status: "Draft", validUntil: iso(daysAgo(-6)), note: "Delivery to Juaben site, incl. commissioning" },
    ];
    const jobs = [
      { id: "JOB-781", order: orders[orders.length - 1]?.id, type: "Roll-forming", spec: "IBR 0.40 mm brick red · 64 × 4.8 m", machine: "IBR line 1", status: "In production", due: iso(daysAgo(-1)), operator: "Kwesi A." },
      { id: "JOB-782", order: orders[orders.length - 2]?.id, type: "Roll-forming", spec: "Long-span 0.45 mm charcoal · 38 × 7.2 m", machine: "Long-span line", status: "Queued", due: iso(daysAgo(-2)), operator: "—" },
      { id: "JOB-783", order: orders[orders.length - 3]?.id, type: "Cutting & drilling", spec: "H-beam 200×200 · 12 cuts, 48 holes Ø22", machine: "Band saw + drill", status: "Quality check", due: iso(daysAgo(0)), operator: "Yaw D." },
      { id: "JOB-784", order: orders[orders.length - 5]?.id, type: "Fabrication", spec: "Portal frame rafters · 6 pcs, primed", machine: "Welding bay", status: "In production", due: iso(daysAgo(-4)), operator: "Team B" },
      { id: "JOB-785", order: orders[orders.length - 6]?.id, type: "Roll-forming", spec: "Step tile 0.40 mm blue · 120 × 3.5 m", machine: "Step-tile press", status: "Done", due: iso(daysAgo(1)), operator: "Kwesi A." },
    ];
    const expenses = [];
    for (let m = 0; m < 7; m++) {
      [["Salaries & wages", 68000], ["Electricity (ECG)", 14500], ["Fuel & haulage", 21000], ["Machine maintenance", 7800], ["Rent & levies", 9000], ["Marketing", 3500]].forEach(([cat, amt]) => {
        const d = new Date(), today = d.getDate(), share = m === 0 ? Math.min(1, today / 30) : 1; if (m) d.setMonth(d.getMonth() - m, 25); expenses.push({ id: "EX-" + expenses.length, date: iso(d), category: cat, amount: Math.round(amt * share * (0.85 + rnd() * 0.3)), note: "" });
      });
    }
    const subscribers = Array.from({ length: 128 }, (_, i) => ({ email: `${pick(FIRST).toLowerCase()}.${pick(LAST).toLowerCase()}${between(1, 99)}@example.com`, date: iso(daysAgo(between(0, 180))), source: pick(["footer", "home", "checkout", "calculator"]) }));
    const campaigns = [
      { id: "NL-07", subject: "New colours: Charcoal & Forest Green long-span now in stock", sent: iso(daysAgo(20)), recipients: 112, opens: 61, clicks: 19 },
      { id: "NL-08", subject: "Rainy season roof check: 5 signs you need new sheets", sent: iso(daysAgo(6)), recipients: 121, opens: 70, clicks: 24 },
    ];
    const staff = [
      { id: "S1", name: "Managing Director", role: "Strategy, pricing & approvals", dept: "Management", reports: null },
      { id: "S2", name: "Operations Manager", role: "Yard, production & logistics", dept: "Operations", reports: "S1" },
      { id: "S3", name: "Sales & Marketing Manager", role: "Showroom, online & key accounts", dept: "Sales", reports: "S1" },
      { id: "S4", name: "Finance Manager", role: "Accounts, credit & reporting", dept: "Finance", reports: "S1" },
      { id: "S5", name: "Production Supervisor", role: "Roll-forming & Fabrication", dept: "Production", reports: "S2" },
      { id: "S6", name: "Stores Officer", role: "Inventory & Warehouse", dept: "Stores", reports: "S2" },
      { id: "S7", name: "Logistics Lead", role: "Delivery & Fleet", dept: "Logistics", reports: "S2" },
      { id: "S8", name: "Sales Executives (3)", role: "Showroom & phone sales", dept: "Sales", reports: "S3" },
      { id: "S9", name: "Online Sales Officer", role: "Website, WhatsApp & socials", dept: "Sales", reports: "S3" },
      { id: "S10", name: "Procurement Officer", role: "Suppliers & purchasing", dept: "Finance", reports: "S4" },
      { id: "S11", name: "Cashier", role: "Payments & receipts", dept: "Finance", reports: "S4" },
      { id: "S12", name: "Machine Operators (6)", role: "IBR, long-span, step-tile lines", dept: "Production", reports: "S5" },
      { id: "S13", name: "Welders & Fitters (5)", role: "Steel structure fabrication", dept: "Production", reports: "S5" },
      { id: "S14", name: "Drivers (4)", role: "Trucks & crane", dept: "Logistics", reports: "S7" },
    ];
    const users = [
      { id: "U1", name: "Admin", email: "admin@zsinternational.com.gh", role: "System Administrator" },
      { id: "U2", name: "Management", email: "management@zsinternational.com.gh", role: "Management" },
      { id: "U3", name: "Sales desk", email: "sales@zsinternational.com.gh", role: "Sales" },
      { id: "U4", name: "Stores", email: "stores@zsinternational.com.gh", role: "Inventory/Store" },
      { id: "U5", name: "Procurement", email: "procure@zsinternational.com.gh", role: "Procurement" },
      { id: "U6", name: "Accounts", email: "accounts@zsinternational.com.gh", role: "Finance" },
    ];
    const settings = {
      paystackPublicKey: "", whatsapp: ZS.company.whatsapp, momo: { network: "MTN MoMo", number: "054 581 1111", name: "ZS International Ltd" },
      bank: { name: "GCB Bank, Kumasi Main", account: "1234 5678 9012", accountName: "ZS International Limited" },
      vat: 0, tax: { registered: true, tin: "" }, paystackFee: 1.95,
      deliveryZones: [{ zone: "Pick-up at our yard (Ejisu)", fee: 0 }, { zone: "Ejisu & environs", fee: 150 }, { zone: "Kumasi Metro", fee: 250 }, { zone: "Ashanti Region (other)", fee: 450 }, { zone: "Other regions", fee: 900 }],
      announcement: "Christmas offer: free delivery within Kumasi on roofing orders above GH₵ 15,000 until 31 December.",
      socials: ZS.company.socials,
    };
    const activity = [
      { at: iso(daysAgo(0, 9)), who: "Sales desk", what: `Created quotation QT-3312` },
      { at: iso(daysAgo(0, 8)), who: "Stores", what: "Received PO-2042 (H-beams, I-beams) into Main yard" },
      { at: iso(daysAgo(1, 16)), who: "Admin", what: "Updated price: IBR Roofing Sheet → GH₵ 68.00 / m" },
      { at: iso(daysAgo(1, 11)), who: "Accounts", what: "Recorded payment GH₵ 12,400 for ZS-" + (on - 4) },
      { at: iso(daysAgo(1, 9)), who: "Production", what: "Moved JOB-781 (IBR 0.40 mm brick red) to In production" },
      { at: iso(daysAgo(2, 15)), who: "Sales desk", what: "Marked ZS-" + (on - 6) + " as Out for delivery (Kumasi Metro)" },
      { at: iso(daysAgo(2, 10)), who: "Procurement", what: "Raised PO-2044 to Western Galvanising Co." },
      { at: iso(daysAgo(3, 14)), who: "Admin", what: "Updated delivery fee: Ejisu & environs → GH₵ 150" },
      { at: iso(daysAgo(3, 8)), who: "Stores", what: "Stock count: Self-Lock Roofing Sheet below reorder level" },
      { at: iso(daysAgo(4, 12)), who: "Management", what: "Approved quotation QT-3311 for Royal Estates GH" },
    ];
    const messages = [
      { id: "M3", date: iso(daysAgo(0, 10)), name: "Kofi Boateng", phone: "0244 318 902", source: "Website contact form", message: "Do you deliver to Konongo? I need 60 sheets of long-span 0.45 mm charcoal, 4.2 m each.", status: "New" },
      { id: "M2", date: iso(daysAgo(1, 13)), name: "Abena Owusu", phone: "0209 774 215", source: "WhatsApp", message: "Please what is the price of the 3TREES ForestCoat 20 kg? I want 4 buckets in white.", status: "New" },
      { id: "M1", date: iso(daysAgo(3, 9)), name: "Pastor Isaac Mensah", phone: "0551 602 448", source: "Phone call", message: "Church hall roof, about 18 m × 30 m. Can your team come and measure before we order?", status: "Read" },
    ];
    return { products, customers, orders, movements, suppliers, purchaseOrders, quotations, jobs, expenses, subscribers, campaigns, staff, users, settings, activity, messages };
  }

  function init(force) {
    if (!force && get("version") === VERSION) return;
    const s = buildSeed();
    Object.entries(s).forEach(([k, v]) => set(k, v));
    set("cart", get("cart", []) || []);
    set("version", VERSION);
  }
  init();

  // ---------------------------------------------------------------- helpers
  const api = {
    get, set, reset: () => { Object.keys(localStorage).filter((k) => k.startsWith(NS)).forEach((k) => localStorage.removeItem(k)); init(true); },
    products: () => get("products", []).filter((p) => p.active !== false),
    product: (id) => get("products", []).find((p) => p.id === id),
    settings: () => get("settings", {}),
    log(who, what) { const a = get("activity", []); a.unshift({ at: new Date().toISOString(), who, what }); set("activity", a.slice(0, 300)); },
    unitPrice(p, opt = {}) {
      const g = p.options?.gauge?.find((x) => x.id === opt.gauge)?.f || 1;
      const s = p.options?.size?.find((x) => x.id === opt.size)?.f || 1;
      return Math.round(p.price * g * s * 100) / 100;
    },
    optLabel(p, opt = {}) {
      const out = [];
      if (opt.colour) out.push(ZS.colourById(opt.colour)?.name);
      if (opt.gauge) out.push(p.options?.gauge?.find((x) => x.id === opt.gauge)?.label);
      if (opt.size) out.push(p.options?.size?.find((x) => x.id === opt.size)?.label);
      if (opt.length) out.push(opt.length + " m lengths");
      return out.filter(Boolean).join(" · ");
    },
    // cart
    cart: () => get("cart", []),
    addToCart(pid, opt, qty) {
      const c = api.cart(), key = pid + JSON.stringify(opt || {});
      const ex = c.find((i) => i.key === key);
      if (ex) ex.qty += qty; else c.push({ key, pid, opt: opt || {}, qty });
      set("cart", c); api.updateBadge();
    },
    setQty(key, qty) { const c = api.cart().map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty) } : i)); set("cart", c); api.updateBadge(); },
    removeFromCart(key) { set("cart", api.cart().filter((i) => i.key !== key)); api.updateBadge(); },
    cartLines() {
      return api.cart().map((i) => { const p = api.product(i.pid); if (!p) return null; const price = api.unitPrice(p, i.opt); return { ...i, p, price, line: price * i.qty, label: api.optLabel(p, i.opt) }; }).filter(Boolean);
    },
    cartTotal: () => api.cartLines().reduce((a, l) => a + l.line, 0),
    updateBadge() { const n = api.cart().reduce((a, i) => a + 1, 0); document.querySelectorAll("[data-cart-count]").forEach((el) => { el.textContent = n; el.hidden = !n; }); },
    // orders
    placeOrder(o) {
      const orders = get("orders", []);
      const last = orders.reduce((m, x) => Math.max(m, +x.id.split("-")[1]), 1000);
      const id = "ZS-" + (last + 1);
      const now = new Date().toISOString();
      const order = { id, date: now, timeline: [{ s: "New", at: now }], ...o };
      if (o.paid) order.timeline.push({ s: "Paid", at: now });
      orders.push(order); set("orders", orders);
      // decrement stock + movement
      const products = get("products", []); const mv = get("movements", []);
      o.items.forEach((i) => { const p = products.find((x) => x.id === i.pid); if (p) { p.stock = Math.max(0, p.stock - i.qty); p.locations["Main yard"] = Math.max(0, (p.locations["Main yard"] || 0) - i.qty); } mv.unshift({ id: "MV-" + Date.now() + i.pid, date: now, type: "Issue", pid: i.pid, qty: -i.qty, location: "Main yard", ref: id, by: "Website" }); });
      set("products", products); set("movements", mv);
      // customer upsert
      const cs = get("customers", []);
      let c = cs.find((x) => x.phone === o.phone);
      if (!c) { c = { id: "CUS-" + (1001 + cs.length), name: o.customerName, contact: o.customerName, type: "Individual", phone: o.phone, email: o.email || "", town: o.town, since: now, creditLimit: 0 }; cs.push(c); set("customers", cs); }
      order.customer = c.id; set("orders", orders);
      api.log("Website", `New order ${id} via ${o.channel} (${ZS.money(o.total)})`);
      set("cart", []); api.updateBadge();
      return order;
    },
    order: (id) => get("orders", []).find((o) => o.id.toLowerCase() === String(id).trim().toLowerCase()),
    updateOrder(id, patch, who = "Admin") {
      const orders = get("orders", []); const o = orders.find((x) => x.id === id); if (!o) return;
      if (patch.status && patch.status !== o.status) o.timeline = [...(o.timeline || []), { s: patch.status, at: new Date().toISOString() }];
      Object.assign(o, patch); set("orders", orders); api.log(who, `Order ${id}: ${Object.entries(patch).map(([k, v]) => `${k} → ${typeof v === "number" ? ZS.money(v) : v}`).join(", ")}`);
      return o;
    },
    // simulated transactional email (production: Nodemailer / Resend / Mailgun from the API)
    mail(to, subject, html, kind = "Transactional") {
      const box = get("outbox", []); const m = { id: "ML-" + Date.now(), at: new Date().toISOString(), to, subject, html, kind, status: "Delivered" };
      box.unshift(m); set("outbox", box.slice(0, 200)); return m;
    },
    orderEmail(o) {
      const rows = o.items.map((i) => `<tr><td style="padding:6px 0">${i.name}${i.label ? `<br><small style="color:#6b7380">${i.label}</small>` : ""}</td><td style="text-align:right">${i.qty}</td><td style="text-align:right">${ZS.money(i.qty * i.price)}</td></tr>`).join("");
      return `<div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:auto;color:#15181d"><div style="background:#0a1a3f;color:#fff;padding:20px 24px;border-radius:12px 12px 0 0"><b style="font-size:18px">ZS INTERNATIONAL LIMITED</b><div style="opacity:.7;font-size:12px">Quick response · Efficient development · Quality service</div></div><div style="border:1px solid #dfe3e9;border-top:0;padding:24px;border-radius:0 0 12px 12px"><p>Hello ${o.customerName.split(" ")[0]},</p><p>Thank you for your order <b>${o.id}</b>. ${o.paid ? "Your payment has been received." : `Please complete payment of <b>${ZS.money(o.total)}</b> to ${o.payTo || "the MoMo number provided"} using <b>${o.id}</b> as the reference.`}</p><table style="width:100%;border-collapse:collapse;font-size:14px">${rows}<tr><td colspan="2" style="padding-top:10px;border-top:1px solid #dfe3e9">Delivery</td><td style="text-align:right;padding-top:10px;border-top:1px solid #dfe3e9">${ZS.money(o.delivery)}</td></tr><tr><td colspan="2"><b>Total</b></td><td style="text-align:right"><b>${ZS.money(o.total)}</b></td></tr></table><p style="margin-top:18px">Track your order any time at <b>zsinternational.com.gh/track</b> with your order number and phone.</p><p style="color:#6b7380;font-size:12px">PGC6+3X7, Kumasi – Ejisu Rd, Kumasi · 054 581 1111</p></div></div>`;
    },
    subscribe(email, source) { const s = get("subscribers", []); if (!s.find((x) => x.email === email)) { s.unshift({ email, date: new Date().toISOString(), source }); set("subscribers", s); } },
  };
  addEventListener("DOMContentLoaded", api.updateBadge);
  // admin price / photo / stock edits flow straight into the public site
  ZS.products = get("products", ZS.products);
  // admin Gallery & media edits: projects, service photos and home slides
  const media = get("media", null);
  if (media) {
    if (media.projects) ZS.projects = media.projects;
    if (media.services) ZS.services.forEach((x) => { if (media.services[x.id]) x.image = media.services[x.id]; });
    if (media.hero) addEventListener("DOMContentLoaded", () => {
      const box = document.querySelector(".hero-slides"); if (!box || !media.hero.length) return;
      const src = (q) => (/^(data:|https?:|blob:)/.test(q) ? q : (ZS.base || "../") + q);
      box.innerHTML = media.hero.map((h, i) => `<figure class="${i ? "" : "on"}">${h.video ? `<video src="${src(h.video)}" muted loop playsinline preload="auto"></video>` : `<img src="${src(h.src)}" alt="" ${i ? 'loading="lazy"' : ""}>`}<figcaption>${String(h.caption || "").replace(/</g, "&lt;")}</figcaption></figure>`).join("");
    });
  }
  return api;
})();
