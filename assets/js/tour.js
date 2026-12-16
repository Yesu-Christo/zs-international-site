/* Guided walkthroughs: ?tour=<id> on any V2 page (and the admin) runs a short spotlight tour. */
(() => {
  const ZS = (window.ZS = window.ZS || {});
  ZS.tours = {
    configure: { title: "Configure and buy a roofing sheet", steps: [
      { sel: "#pdTabs", t: "Photo or 3D", x: "Switch between the product photo and the interactive 3D model." },
      { sel: "#opts", t: "Choose your specification", x: "Pick the colour and gauge (thickness). The price updates as you choose." },
      { sel: "#sheets", t: "Sheets and length", x: "Enter how many sheets you need and the length of your roof slope. We cut each sheet to that length." },
      { sel: "#lineTotal", t: "Line total", x: "The total for this item, calculated from metres × price per metre." },
      { sel: "#add", t: "Add to cart", x: "Add it to your cart and keep shopping, or press Buy now to go straight to checkout." },
      { sel: "#waAsk", t: "Questions?", x: "Ask our sales team about this product on WhatsApp. They reply during opening hours." } ] },
    beam: { title: "Size a beam in 3D", steps: [
      { sel: "#pdViewer", t: "Interactive 3D", x: "Drag to rotate and scroll to zoom. This is the beam you are buying." },
      { sel: ".v3d-panel", t: "Adjust the dimensions", x: "Move the sliders to set depth, flange width and thicknesses. The weight per metre updates live." },
      { sel: "#opts", t: "Standard sizes", x: "Pick a standard size and the 3D model snaps to it." },
      { sel: "#add", t: "Add to cart", x: "Add the beam to your cart, or ask for a custom size in the panel below." } ] },
    checkout: { title: "Check out and pay", steps: [
      { sel: "#zone", t: "Delivery zone", x: "Choose where we deliver. The fee is added to your total, or pick up free from the yard." },
      { sel: "input[name=pay][value=paystack]", up: ".pay-opt", t: "Pay with Paystack", x: "Pay by card, Mobile Money or bank through Paystack's secure checkout." },
      { sel: "input[name=pay][value=whatsapp]", up: ".pay-opt", t: "Or WhatsApp + MoMo", x: "Send the order to our WhatsApp and pay straight to our MoMo number. No 1.95% processing fee." },
      { sel: "#sum", t: "Your total", x: "Subtotal, delivery and any processing fee, before you pay." },
      { sel: "#payBtn", t: "Place the order", x: "You get an order number, an email receipt and a tracking page." } ] },
    track: { title: "Track an order", steps: [
      { sel: "#tid", t: "Order number", x: "Enter the order number from your receipt, for example ZS-1361." },
      { sel: "#tphone", t: "Phone number", x: "Enter the phone number used for the order, so only you can see it." },
      { sel: "#tForm button", t: "Track", x: "See each step from payment to delivery, with times." } ] },
    quote: { title: "Request a quotation", steps: [
      { sel: "#qRows", t: "Add items", x: "Pick each product and its specification. Add as many rows as you need." },
      { sel: "#addRow", t: "More items", x: "Add another row for purlins, ridges, paint and so on." },
      { sel: "#qForm button[type=submit], #qForm .btn-red", t: "Send", x: "Our sales team prices it and replies, usually the same working day." } ] },
    calculator: { title: "Use the roofing calculator", steps: [
      { sel: "#cTabs", t: "Three calculators", x: "Roofing sheets, paint litres and steel weight." },
      { sel: "#roofForm", t: "Enter your building", x: "Length, width, roof type and pitch. Choose the profile, gauge and colour." },
      { sel: "#rOut", t: "Instant estimate", x: "Number of sheets, ridge caps, screws, purlins and the cost." },
      { sel: "#rAdd", t: "Straight to the cart", x: "Add the exact sheets to your cart in one click." } ] },
    "admin-prices": { title: "Change a price (staff)", steps: [
      { sel: '.adm-nav a[href="#products"]', t: "Products & prices", x: "Every product the website sells is listed here." },
      { sel: "[data-price]", t: "Edit the price", x: "Type the new price and press Enter. The website updates immediately." },
      { sel: ".adm-body .btn", t: "Edit details and photos", x: "Open a product to change its description, stock level or upload a new photo." } ] },
    "admin-orders": { title: "Process an order (staff)", steps: [
      { sel: '.adm-nav a[href="#orders"]', t: "Orders", x: "New website, WhatsApp, phone and walk-in orders all land here." },
      { sel: "[data-open]", t: "Open an order", x: "See the items, the customer and the payment. Move it to Processing, Ready or Out for delivery." },
      { sel: ".toolbar", t: "Filter and export", x: "Filter by status or channel and export to CSV." } ] },
    "admin-reports": { title: "Export sales reports (staff)", steps: [
      { sel: ".tabs", t: "Pick a period", x: "7 days, 30 days, 90 days or 6 months." },
      { sel: "#topT", t: "Most sold products", x: "Ranked by revenue, with units sold and share of sales." },
      { sel: "#xPdf", t: "PDF report", x: "A branded report with charts and tables, ready to print or email." },
      { sel: "#xPpt", t: "PowerPoint", x: "Slides for management meetings." } ] },
  };

  const css = `.zt-dim{position:fixed;inset:0;z-index:9998;pointer-events:none}
  .zt-hole{position:absolute;border-radius:12px;box-shadow:0 0 0 9999px rgba(5,13,36,.62);transition:all .35s cubic-bezier(.2,.7,.2,1);outline:2px solid #f5c518;outline-offset:3px}
  .zt-tip{position:fixed;z-index:9999;width:min(340px,calc(100vw - 24px));background:#fff;border-radius:16px;padding:1.1rem 1.2rem 1rem;box-shadow:0 24px 60px -20px rgba(5,13,36,.55);font:15px/1.5 Inter,system-ui,sans-serif;color:#1b2333;transition:top .35s,left .35s}
  .zt-tip small{display:block;font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;color:#d52a2f;font-weight:700;margin-bottom:.25rem}
  .zt-tip b{display:block;font-size:1.05rem;color:#0a1a3f;margin-bottom:.25rem}
  .zt-tip p{margin:0 0 .9rem;color:#4c5566}
  .zt-row{display:flex;align-items:center;gap:.5rem}.zt-row span{flex:1;font-size:.8rem;color:#8a93a3}
  .zt-tip button{border:1px solid #dfe3e9;background:#fff;border-radius:999px;padding:.45rem .9rem;font-weight:600;cursor:pointer;color:#0a1a3f}
  .zt-tip button.p{background:#0a1a3f;color:#fff;border-color:#0a1a3f}`;

  const wait = (sel, ms = 4000) => new Promise((res) => {
    const t0 = Date.now(); const f = () => { const el = document.querySelector(sel); if (el && el.getBoundingClientRect().width) res(el); else if (Date.now() - t0 > ms) res(null); else setTimeout(f, 120); }; f();
  });

  ZS.runTour = async (id) => {
    const tour = ZS.tours[id]; if (!tour) return;
    const st = document.createElement("style"); st.textContent = css; document.head.append(st);
    const dim = document.createElement("div"); dim.className = "zt-dim"; dim.innerHTML = '<div class="zt-hole"></div>';
    const tip = document.createElement("div"); tip.className = "zt-tip"; tip.setAttribute("role", "dialog");
    document.body.append(dim, tip);
    const hole = dim.firstChild; let i = 0, cur = null;
    const end = () => { dim.remove(); tip.remove(); st.remove(); removeEventListener("resize", place); removeEventListener("scroll", place, true); history.replaceState(null, "", location.href.replace(/([?&])tour=[^&#]*&?/, "$1").replace(/[?&](#|$)/, "$1")); };
    function place() {
      if (!cur) return;
      const r = cur.getBoundingClientRect(), pad = 8;
      Object.assign(hole.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
      const tw = tip.offsetWidth, th = tip.offsetHeight, vw = innerWidth, vh = innerHeight;
      let top = r.bottom + 16; if (top + th > vh - 12) top = r.top - th - 16; if (top < 12) top = Math.min(vh - th - 12, Math.max(12, r.top + 12));
      const left = Math.min(vw - tw - 12, Math.max(12, r.left));
      tip.style.top = top + "px"; tip.style.left = left + "px";
    }
    async function show(n) {
      i = n; const s = tour.steps[i];
      let el = await wait(s.sel); if (el && s.up) el = el.closest(s.up) || el;
      if (!el) { if (i < tour.steps.length - 1) return show(i + 1); return end(); }
      cur = el; el.scrollIntoView({ block: "center", behavior: "smooth" });
      tip.innerHTML = `<small>${tour.title}</small><b>${s.t}</b><p>${s.x}</p><div class="zt-row"><span>${i + 1} of ${tour.steps.length}</span>${i ? '<button data-b>Back</button>' : '<button data-x>Skip</button>'}<button class="p" data-n>${i === tour.steps.length - 1 ? "Finish" : "Next"}</button></div>`;
      setTimeout(place, 380); place();
    }
    tip.addEventListener("click", (e) => {
      if (e.target.closest("[data-n]")) i === tour.steps.length - 1 ? end() : show(i + 1);
      else if (e.target.closest("[data-b]")) show(i - 1);
      else if (e.target.closest("[data-x]")) end();
    });
    addEventListener("keydown", function k(e) { if (e.key === "Escape") { end(); removeEventListener("keydown", k); } });
    addEventListener("resize", place); addEventListener("scroll", place, true);
    show(0);
  };

  const id = new URLSearchParams(location.search).get("tour");
  if (id) addEventListener("load", () => setTimeout(() => ZS.runTour(id), 700));
})();
