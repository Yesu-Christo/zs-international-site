# ZS International Limited · Website & business system demo

Interactive demo of two proposals for ZS International Limited (Ejisu – Kumasi, Ghana): roofing sheets, structural steel, purlins, 3TREES paints and steel fabrication.

Open `index.html` (the demo hub) to choose a version and see the side-by-side comparison.

| | What it is | Start here |
|---|---|---|
| **Version 1** | Company website: products, services, about, map, contact, quotation requests by form or WhatsApp. | `v1/index.html` |
| **Version 2** | Online shop + business management system. | `v2/index.html`, `v2/zscontrol.html` |

## Version 2 highlights

**Shop:** live prices and stock, colour / gauge / size / cut-length options, interactive 3D models (H-beam, I-beam, purlins, hollow sections, IBR and step-tile sheets) with adjustable dimensions and live kg/m, roofing / paint / steel-weight calculators, multi-item quotation builder.

**Checkout:** Paystack (card, MoMo, bank) or a WhatsApp order paid directly to the company MoMo number, which avoids the 1.95% Paystack fee. Order confirmation emails, invoices / receipts, order tracking and order history by phone number.

**Admin (staff login with roles):** dashboard, sales analytics with PDF / PowerPoint / Excel / CSV export, orders, point of sale, quotations → invoices, customers and balances, products and prices with photo upload, inventory by location with movement history, roll-forming / fabrication job board, suppliers and purchase orders, finance (expenses, P&L, receivables), newsletter campaigns and email log, website announcement and social links, organogram, users and permissions, activity log, settings.

## How the demo works

- Plain HTML, CSS and JavaScript. No build step is needed to view it: serve the folder with any static server, e.g. `python -m http.server 8765`, and open http://127.0.0.1:8765/.
- Libraries load from public CDNs: GSAP, three.js, Chart.js, jsPDF, PptxGenJS, SheetJS.
- All data is realistic sample data generated in the browser and stored in `localStorage`, so orders, price changes and stock moves persist per browser. **Settings → Reset demo data** in the admin restores it.
- Paystack runs as a simulated popup until a real **public** key (`pk_test_…` / `pk_live_…`) is entered in admin settings. Secret keys must never be put in the front end; a production build verifies payments on a server.
- Emails are simulated and appear in **Newsletter & email → Outbox**.
- On the demo admin, `?as=U1` signs in directly as the system administrator.

## Source layout

```
index.html, credits.html   demo hub and image credits (generated)
v1/                         Version 1 pages (generated)
v2/                         Version 2 pages (generated); v2/zscontrol.html (admin, reached only by typing the address) is hand-written
assets/css                  base.css (site), admin.css (business system)
assets/js                   data.js (catalogue), store.js (demo database), site.js, v1.js, v2.js,
                            viewer3d.js (three.js configurator), admin.js (business system)
assets/img                  logo, Blender product renders, licensed site photos
tools/                      page generators (build_v1.py, build_v2.py, build_hub.py, page.py, legal.py),
                            blender/products.py (product renders), shot.sh (headless screenshots)
```

Rebuild pages after editing a generator:

```
cd tools
python build_v1.py && python build_v2.py && python build_hub.py
```

## Before going live

Replace sample prices, stock and staff with real figures; swap licensed stock photos for the company's own; move the data layer to a hosted database with server-side Paystack verification, real email/SMS delivery and proper staff authentication.
