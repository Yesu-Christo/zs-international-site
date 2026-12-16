"""Build Version 1 (company website) pages.  Run: python tools/build_v1.py"""
from page import write, page_hero
import legal

V = "v1"
JS = ['<script src="../assets/js/v1.js"></script>']

# ------------------------------------------------------------ products
write("v1/products.html", title="Products | ZS International Limited", version=V, page="products",
      desc="Roofing sheets, H-beams, I-beams, purlins, hollow sections, 3TREES paints and construction machinery from ZS International, Kumasi.",
      body=page_hero("Product catalogue", "Products built for Ghana's sites", "Roofing sheets, structural steel, purlins, hollow sections, paints and machinery, all available from our Kumasi – Ejisu Road yard.", [("Home", "index.html"), ("Products", None)]) + '''
    <div class="sticky-bar"><div class="container">
      <div class="filters" id="filters"></div>
      <label class="search" style="min-width:260px"><span data-icon="search"></span><input class="input" id="q" type="search" placeholder="Search products"></label>
    </div></div>
    <section class="section" style="padding-top:2rem"><div class="container" id="catalogue"></div></section>
    <section class="section-sm"><div class="container"><div class="cta-band"><div><h2>Can't find a size?</h2><p>We stock far more sections and gauges than we can list. Tell us what you need.</p></div><div class="actions"><a class="btn btn-red" href="contact.html#quote">Ask our sales team</a></div></div></div></section>''',
      scripts=JS + ["<script>V1.products();</script>"])

# ------------------------------------------------------------ services
write("v1/services.html", title="Services | ZS International Limited", version=V, page="services",
      desc="Roofing sheet roll-forming, steel processing, steel structure building, machinery sales, paints and delivery across Ghana.",
      body=page_hero("What we do", "Services from yard to roof", "Processing, fabrication, construction and logistics that save you time and protect your budget.", [("Home", "index.html"), ("Services", None)]) + '''
    <section class="section"><div class="container" id="svcList"></div></section>
    <section class="section on-dark"><div class="container">
      <div class="section-head"><div><span class="eyebrow">How we work</span><h2 class="mb-0">From enquiry to installation</h2></div></div>
      <div class="steps">
        <div class="step"><h3>Enquire</h3><p>Call, WhatsApp or send your drawings through the website.</p></div>
        <div class="step"><h3>Quote</h3><p>Itemised quotation with sizes, gauges, colours and delivery.</p></div>
        <div class="step"><h3>Produce</h3><p>Roll-forming, cutting and fabrication in our workshop.</p></div>
        <div class="step"><h3>Deliver</h3><p>Our trucks deliver to site, and our team installs if required.</p></div>
      </div></div></section>''',
      scripts=JS + ["<script>V1.services();</script>"])

# ------------------------------------------------------------ about
write("v1/about.html", title="About us | ZS International Limited", version=V, page="about",
      desc="ZS International Limited is a professional building material provider and steel structure builder in Ejisu – Kumasi, Ghana.",
      body=page_hero("About ZS International", "Building Ghana with steel", "A professional building material provider and steel structure builder on the Kumasi – Ejisu Road.", [("Home", "index.html"), ("About", None)]) + '''
    <section class="section"><div class="container split">
      <div data-reveal><span class="eyebrow">Who we are</span>
        <h2>One partner for materials, processing and construction.</h2>
        <p class="lead">ZS International Limited is a professional building material provider in Ejisu – Kumasi, offering complete solutions in steel material, processing of steel material, construction machinery and paints, as well as professional steel structure building.</p>
        <p class="muted">From a single sheet for a kiosk to a full warehouse frame, our team combines a well-stocked yard, roll-forming and fabrication equipment and experienced site crews, so customers deal with one company from quotation to completion.</p>
      </div>
      <div class="frame" data-reveal data-delay=".1" style="aspect-ratio:4/3"><img src="../assets/img/photos/warehouse-roofs.webp" alt="Industrial buildings with steel roofs"></div>
    </div></section>
    <section class="section bg-soft"><div class="container">
      <div class="section-head"><div><span class="eyebrow">Management philosophy</span><h2 class="mb-0">ZS for your success!</h2></div></div>
      <div class="grid grid-3">
        <div class="value" data-reveal><span class="num">01</span><h3>Quick response</h3><p class="muted">We answer enquiries fast, quote the same day where possible and keep popular items in stock.</p></div>
        <div class="value" data-reveal data-delay=".06"><span class="num">02</span><h3>Efficient development</h3><p class="muted">Cut-to-size materials and in-house fabrication keep your project moving and your waste low.</p></div>
        <div class="value" data-reveal data-delay=".12"><span class="num">03</span><h3>Quality service</h3><p class="muted">Graded steel, coated sheets and trusted paint brands, backed by advice you can rely on.</p></div>
      </div></div></section>
    <section class="section"><div class="container">
      <div class="section-head"><div><span class="eyebrow">Gallery</span><h2 class="mb-0">Our materials at work</h2></div></div>
      <div class="gallery">
        <img loading="lazy" src="../assets/img/photos/steel-erection.webp" alt="Steel erection">
        <img loading="lazy" src="../assets/img/photos/roofing-install.webp" alt="Roofing installation">
        <img loading="lazy" src="../assets/img/photos/welding.webp" alt="Welding">
        <img loading="lazy" src="../assets/img/photos/square-tubes.webp" alt="Square tubes">
        <img loading="lazy" src="../assets/img/photos/red-roof-house.webp" alt="House with red steel roof">
        <img loading="lazy" src="../assets/img/photos/steel-plates.webp" alt="Steel plates">
      </div></div></section>
    <section class="section-sm"><div class="container"><div class="cta-band"><div><h2>Visit our yard</h2><p>PGC6+3X7, Kumasi – Ejisu Road. See the profiles and colours in person.</p></div><div class="actions"><a class="btn btn-red" href="contact.html">Get directions</a></div></div></div></section>''',
      scripts=JS)

# ------------------------------------------------------------ contact
write("v1/contact.html", title="Contact & quotations | ZS International Limited", version=V, page="contact",
      desc="Call 054 581 1111, WhatsApp or visit ZS International on the Kumasi – Ejisu Road. Request a free quotation online.",
      body=page_hero("Contact", "Let's price your project", "Request a quotation, ask about stock or book a site visit. We usually reply the same working day.", [("Home", "index.html"), ("Contact", None)]) + '''
    <section class="section"><div class="container" style="display:grid;grid-template-columns:1.3fr 1fr;gap:clamp(2rem,5vw,4rem)" id="quote">
      <div class="panel">
        <h2 style="font-size:1.8rem">Request a quotation</h2>
        <p class="muted">Pick each product and its specification: colour, gauge, size, number of sheets and length. Send drawings on WhatsApp if you have them.</p>
        <form class="form" id="quoteForm">
          <div class="form-row"><div class="field"><label for="name">Full name</label><input id="name" name="name" required></div>
            <div class="field"><label for="phone">Phone / WhatsApp</label><input id="phone" name="phone" type="tel" required placeholder="024 000 0000"></div></div>
          <div class="form-row"><div class="field"><label for="email">Email (optional)</label><input id="email" name="email" type="email"></div>
            <div class="field"><label for="location">Delivery location</label><input id="location" name="location" placeholder="e.g. Ejisu, Kumasi"></div></div>
          <div class="field"><label>What do you need?</label>
            <div class="q-items" id="qItems"></div>
            <button type="button" class="btn btn-ghost btn-sm" id="qAdd" style="justify-self:start;margin-top:.6rem">+ Add another item</button></div>
          <div class="field"><label for="message">Message</label><textarea id="message" name="message" placeholder="Roof size, colours, deadlines, anything else we should know"></textarea></div>
          <label class="check"><input type="checkbox" required> I agree to be contacted about this enquiry, as described in the <a href="privacy.html" style="text-decoration:underline">privacy policy</a>.</label>
          <div class="flex gap wrap"><button class="btn btn-red">Send enquiry</button><button type="button" class="btn btn-wa" id="waSend">Send on WhatsApp instead</button></div>
          <div id="formDone" hidden class="badge green" style="padding:.9rem 1rem;border-radius:12px;font-size:.9rem">Thank you! Reference <b></b>. Our sales team will contact you shortly.</div>
        </form>
      </div>
      <div class="info-list">
        <div class="info"><span class="ico" data-icon="phone"></span><div><b>Call us</b><a href="tel:+233545811111">054 581 1111</a><br><a href="tel:+233201405477">020 140 5477</a> · <a href="tel:+233503889454">050 388 9454</a></div></div>
        <div class="info"><span class="ico" data-icon="mail"></span><div><b>Email</b><a href="mailto:sales@zsinternational.com.gh">sales@zsinternational.com.gh</a></div></div>
        <div class="info"><span class="ico" data-icon="pin"></span><div><b>Visit</b><span>PGC6+3X7, Kumasi – Ejisu Rd, Kumasi, Ghana</span></div></div>
        <div class="info"><span class="ico" data-icon="clock"></span><div style="flex:1"><b>Opening hours</b><div id="hours"></div></div></div>
        <a class="btn btn-dark" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=PGC6%2B3X7%2C%20Kumasi%2C%20Ghana">Open in Google Maps</a>
      </div>
    </div></section>
    <section style="padding-bottom:5rem"><div class="container"><iframe class="map" title="ZS International location map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=ZS%20INTERNATIONAL%20LIMITED%2C%20Kumasi%20-%20Ejisu%20Rd%2C%20Kumasi%2C%20Ghana&z=16&output=embed"></iframe></div></section>
    <style>@media(max-width:900px){#quote{grid-template-columns:1fr!important}}</style>''',
      scripts=JS + ["<script>V1.contact();</script>"])

# ------------------------------------------------------------ legal
for slug, (t, html) in legal.PAGES.items():
    write(f"v1/{slug}.html", title=f"{t} | ZS International Limited", version=V, page=slug, desc=f"{t} for ZS International Limited.",
          body=page_hero("Legal", t, "Last updated December 2026. Demo draft, to be reviewed with ZS International before launch.") +
          f'<section class="section"><div class="container prose">{html}</div></section>', scripts=JS)
