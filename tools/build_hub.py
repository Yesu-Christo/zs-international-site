"""Build the demo hub (index.html at the repo root).  Run: python tools/build_hub.py"""
import os
from page import ROOT, VER

Y, N, P = '<span class="yes">✓</span>', '<span class="no">–</span>', '<span class="part">~</span>'

ROWS = [
    ("Company presence", [
        ("Modern, mobile-friendly company website", Y, Y),
        ("Home, About, Services, Contact pages", Y, Y),
        ("Product catalogue with photos, specs, colours and gauges", Y, Y),
        ("Studio product renders of beams, purlins, sheets, coils and paints", Y, Y),
        ("Google Map, directions, opening hours, click-to-call", Y, Y),
        ("WhatsApp chat button and pre-filled enquiries", Y, Y),
        ("Quotation request form", Y, Y),
        ("Privacy policy and terms of service", Y, Y),
        ("Projects showcase and customer FAQ", P, Y),
        ("Social media links and newsletter sign-up", N, Y),
    ]),
    ("Selling online", [
        ("Online shop with live prices and stock levels", N, Y),
        ("Configure colour, gauge, size and cut length before buying", N, Y),
        ("Interactive 3D model with adjustable dimensions and live kg/m", N, Y),
        ("Cart and checkout with delivery zones", N, Y),
        ("Paystack payments: card, MoMo, bank", N, Y),
        ("WhatsApp order + direct MoMo payment, no 1.95% fee", N, Y),
        ("Automatic invoices, receipts and confirmation emails", N, Y),
        ("Customer order tracking and order history", N, Y),
        ("Roofing, paint and steel-weight calculators", N, Y),
        ("Multi-item quotation builder", P, Y),
    ]),
    ("Running the business", [
        ("Staff login with roles: Admin, Management, Sales, Stores, Procurement, Finance", N, Y),
        ("Dashboard: revenue, orders, balances, low-stock alerts", N, Y),
        ("Change prices, photos and products without a developer", N, Y),
        ("Inventory by location: receive, issue, transfer, adjust, history", N, Y),
        ("Point of sale for walk-in customers", N, Y),
        ("Quotations → invoices → receipts", N, Y),
        ("Roll-forming and fabrication job board", N, Y),
        ("Suppliers and purchase orders", N, Y),
        ("Customers, balances and credit", N, Y),
        ("Finance: expenses, monthly profit and loss, receivables", N, Y),
        ("Most-sold products analytics, exported to PDF, PowerPoint, Excel, CSV", N, Y),
        ("Newsletter campaigns and email log", N, Y),
        ("Company organogram", N, Y),
        ("Full audit trail of every change", N, Y),
    ]),
]

matrix = "".join(
    f'<tr class="grp"><td colspan="3">{g}</td></tr>' + "".join(f'<tr><td>{t}</td><td class="c">{a}</td><td class="c">{b}</td></tr>' for t, a, b in rows)
    for g, rows in ROWS)

html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ZS International Limited · Website & Business System Demo</title>
  <meta name="description" content="Interactive demo of the proposed ZS International company website (Version 1) and online shop with business management system (Version 2).">
  <meta name="robots" content="noindex">
  <link rel="icon" href="assets/img/logo/zs-mark.svg">
  <link rel="stylesheet" href="assets/css/base.css?v={VER}">
</head>
<body>
  <section class="hub-hero"><div class="container">
    <div class="flex center gap" style="margin-bottom:2.4rem"><img src="assets/img/logo/zs-mark.svg" width="64" alt=""><div class="brand-text"><b style="color:#fff">ZS INTERNATIONAL</b><span style="color:#8fa0c8">Limited · Kumasi</span></div></div>
    <span class="eyebrow" style="color:#9db6ff">Digital proposal · interactive demo</span>
    <h1>Two ways to put ZS International online.</h1>
    <p class="lead">Version 1 is a professional company website. Version 2 adds an online shop, Paystack and WhatsApp payments, order tracking and a full business management system for the yard, the sales desk and the accounts office.</p>
    <p style="color:#8fa0c8;font-size:.88rem;margin-top:1.6rem">All prices, stock and orders are realistic sample data stored in your browser, so you can click, buy and edit freely.</p>
  </div></section>

  <section style="padding-bottom:4rem"><div class="container ver">
    <article class="ver-card"><a class="shot" href="v1/index.html"><img src="assets/img/hub/v1.webp" alt="Version 1 home page"></a>
      <div class="body"><span class="tag">VERSION 1</span><h2>Company website</h2>
        <p class="muted mb-0">A clean showcase of products, services and the yard, built to win enquiries by phone, WhatsApp and the quotation form.</p>
        <ul class="ticks" style="margin:.4rem 0"><li>Product catalogue with renders and specs</li><li>Services, about, map and contact</li><li>Quote requests by form or WhatsApp</li></ul>
        <div class="links"><a class="btn btn-dark" href="v1/index.html">Open Version 1</a><a class="btn btn-ghost" href="v1/products.html">Catalogue</a></div></div></article>
    <article class="ver-card"><a class="shot" href="v2/index.html"><img src="assets/img/hub/v2.webp" alt="Version 2 online shop"></a>
      <div class="body"><span class="tag">VERSION 2</span><h2>Online shop + business system</h2>
        <p class="muted mb-0">Everything in Version 1, plus selling online and running stock, sales, production and finance from one connected system.</p>
        <ul class="ticks" style="margin:.4rem 0"><li>Shop, 3D configurator and calculators</li><li>Paystack or WhatsApp + MoMo checkout, tracking</li><li>Admin: inventory, invoices, analytics exports, organogram</li></ul>
        <div class="links"><a class="btn btn-red" href="v2/index.html">Open the shop</a><a class="btn btn-dark" href="v2/admin/index.html">Open the admin system</a></div></div></article>
  </div></section>

  <section class="section bg-soft"><div class="container">
    <div class="section-head"><div><span class="eyebrow">Suggested walkthrough</span><h2 class="mb-0">See Version 2 in five minutes</h2></div></div>
    <ol class="tour" style="padding:0;margin:0">
      <li><b>Size a beam in 3D</b>Open an <a href="v2/product.html?id=h-beam#3d" style="text-decoration:underline">H-beam</a>, drag the sliders and watch the weight per metre update.</li>
      <li><b>Price a roof</b>Use the <a href="v2/calculator.html" style="text-decoration:underline">roofing calculator</a> and add the sheets straight to the cart.</li>
      <li><b>Check out two ways</b>Pay with the Paystack demo, or send the order to WhatsApp and pay by MoMo with no fee.</li>
      <li><b>Track the order</b>Use the order number on the <a href="v2/track.html" style="text-decoration:underline">tracking page</a> and open the receipt.</li>
      <li><b>Run the business</b>Sign in to the <a href="v2/admin/index.html" style="text-decoration:underline">admin system</a>, move the order along and change a price.</li>
      <li><b>Export the numbers</b>In Sales analytics, download the most-sold products report as PDF or PowerPoint.</li>
    </ol>
  </div></section>

  <section class="section"><div class="container">
    <div class="section-head"><div><span class="eyebrow">Side by side</span><h2 class="mb-0">What each version includes</h2></div><div class="flex gap" style="font-size:.85rem;color:var(--muted)"><span>{Y} included</span><span>{P} basic</span><span>{N} not included</span></div></div>
    <div class="panel" style="padding:0;overflow-x:auto"><table class="matrix"><thead><tr><th>Feature</th><th style="text-align:center">Version 1</th><th style="text-align:center">Version 2</th></tr></thead><tbody>{matrix}</tbody></table></div>
  </div></section>

  <section class="section-sm" style="padding-bottom:5rem"><div class="container"><div class="cta-band"><div><h2>Built for Ghana, ready to grow</h2><p>Production build: hosted on a secure cloud server with a database, real Paystack keys, SMS and email delivery, daily backups and staff training.</p></div><div class="actions"><a class="btn btn-red" href="v2/index.html">Start the tour</a></div></div></div></section>
  <footer class="footer" style="padding:2.5rem 0"><div class="container footer-bottom" style="margin:0;border:0;padding:0"><span>Demo prepared for ZS International Limited, Ejisu – Kumasi.</span><span><a href="credits.html">Image credits</a> · Website by TOPMAN CODE</span></div></footer>
</body>
</html>
'''
with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
    f.write(html)
print("wrote index.html")

# ------------------------------------------------------------ image credits
import json, re, html as H
cred = json.load(open(os.path.join(ROOT, "assets/img/photos/credits.json"), encoding="utf-8"))
for c in cred:
    c["author"] = H.escape(re.sub(r"<[^>]*>?", "", c.get("author", "")).strip() or "Wikimedia contributor") if c["source"] != "WordPress Photo Directory" else "WordPress.org community"
    c["title"] = H.escape(c.get("title", "").replace("File:", ""))
rows = "".join(f'<tr><td><img src="assets/img/photos/{c["file"]}" alt="" style="width:120px;height:80px;object-fit:cover;border-radius:8px"></td><td><b>{c["file"]}</b><br><small class="muted">{c.get("title", "")}{(" · " + c["author"]) if c.get("author") else ""}</small></td><td>{c["source"]}</td><td>{c["license"]}</td><td><a class="link-arrow" href="{c.get("page") or c["url"]}" target="_blank" rel="noopener">Source</a></td></tr>' for c in cred)
with open(os.path.join(ROOT, "credits.html"), "w", encoding="utf-8") as f:
    f.write(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Image credits · ZS International demo</title><meta name="robots" content="noindex"><link rel="icon" href="assets/img/logo/zs-mark.svg"><link rel="stylesheet" href="assets/css/base.css?v={VER}"></head>
<body><section class="page-hero"><div class="container"><div class="crumbs"><a href="index.html">Demo hub</a> <span>/</span> <span>Image credits</span></div><span class="eyebrow">Credits</span><h1>Image credits</h1><p class="lead">Product images of steel sections, roofing sheets, coils and paint buckets were modelled and rendered in Blender for this demo. Site photographs are used under the licences below and will be replaced with ZS International's own photos before launch.</p></div></section>
<section class="section"><div class="container"><div class="panel" style="padding:0;overflow-x:auto"><table class="matrix"><thead><tr><th></th><th>Image</th><th>Source</th><th>Licence</th><th></th></tr></thead><tbody>{rows}</tbody></table></div></div></section></body></html>''')
print("wrote credits.html")
