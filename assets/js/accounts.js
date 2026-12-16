/* Customer accounts for the V2 demo. Stored in this browser only (localStorage); the live system keeps them on the server. */
(() => {
  const ZS = (window.ZS = window.ZS || {});
  const KEY = "zs_accounts", ME = "zs_me";
  const load = () => JSON.parse(localStorage.getItem(KEY) || "[]");
  const save = (a) => localStorage.setItem(KEY, JSON.stringify(a));
  const digits = (p) => String(p || "").replace(/\D/g, "").slice(-9);
  async function hash(s) {
    if (crypto.subtle) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("zs:" + s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
    let h = 0; for (const c of "zs:" + s) h = (h * 31 + c.charCodeAt(0)) | 0; return "w" + h;
  }

  // Demo account, linked to an existing customer so order history shows straight away.
  // Demo sign-in: demo@zsinternational.com.gh / demo1234 (test values for this demo only).
  async function seed() {
    const a = load(); if (a.find((x) => x.demo)) return;
    const cust = (window.DB && DB.get("customers", []).find((c) => c.name === "Mensah Osei")) || (window.DB && DB.get("customers", [])[0]) || {};
    a.push({ id: "AC-1001", demo: true, name: cust.name || "Mensah Osei", phone: cust.phone || "0269899607", email: "demo@zsinternational.com.gh", pass: await hash("demo1234"),
      created: new Date(Date.now() - 86400000 * 120).toISOString(), newsletter: true, orderEmails: true,
      addresses: [{ id: "AD1", label: "Site", town: cust.town || "Ejisu", address: "Behind Ejisu Government Hospital, AF-0412-3304", zone: "Ejisu & environs", def: true }, { id: "AD2", label: "Home", town: "Kumasi – Bantama", address: "Near Bantama Market, AK-039-5521", zone: "Kumasi Metro" }] });
    save(a);
  }

  const api = {
    me() { const id = localStorage.getItem(ME); return id ? load().find((x) => x.id === id) || null : null; },
    update(patch) { const a = load(), m = a.find((x) => x.id === localStorage.getItem(ME)); if (!m) return null; Object.assign(m, patch); save(a); return m; },
    async signUp(d) {
      const a = load(); const email = d.email.trim().toLowerCase();
      if (a.find((x) => x.email === email)) throw new Error("An account with this email already exists. Sign in instead.");
      if ((d.password || "").length < 6) throw new Error("Use at least 6 characters for your password.");
      const m = { id: "AC-" + (1001 + a.length), name: d.name.trim(), phone: d.phone.trim(), email, pass: await hash(d.password), created: new Date().toISOString(), newsletter: !!d.newsletter, orderEmails: true, addresses: [] };
      a.push(m); save(a); localStorage.setItem(ME, m.id);
      if (window.DB) {
        DB.mail(email, "Welcome to ZS International", `<p>Akwaaba ${m.name.split(" ")[0]},</p><p>Your account is ready. You can now see every order, download receipts and invoices, and save delivery addresses for faster checkout.</p><p>ZS International Limited<br>Kumasi – Ejisu Road</p>`);
        if (m.newsletter) DB.subscribe(email, "account");
        DB.log("Website", `New customer account ${m.id} (${m.name})`);
      }
      return m;
    },
    async signIn(email, password) {
      const m = load().find((x) => x.email === String(email).trim().toLowerCase());
      if (!m || m.pass !== (await hash(password))) throw new Error("Email or password is not correct.");
      localStorage.setItem(ME, m.id); return m;
    },
    async demo() { await seed(); localStorage.setItem(ME, "AC-1001"); return api.me(); },
    signOut() { localStorage.removeItem(ME); },
    orders(m = api.me()) { if (!m || !window.DB) return []; const p = digits(m.phone); return DB.get("orders", []).filter((o) => o.accountId === m.id || (p && digits(o.phone) === p)).sort((x, y) => String(y.date).localeCompare(String(x.date))); },
    inbox(m = api.me()) { return m && window.DB ? DB.get("outbox", []).filter((x) => x.to === m.email) : []; },
    seed,
  };
  ZS.acct = api;
  seed();
})();
