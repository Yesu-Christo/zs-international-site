"""Build Version 2 (website + online shop + customer self-service).  Run: python tools/build_v2.py
The admin / business management system lives in v2/admin/ (hand-written SPA)."""
from page import store_section, write, page_hero
import legal

V = "v2"
JS = ['<script src="../assets/js/v2.js"></script>']
T = " | ZS International Limited"


def run(fn):
    return JS + [f"<script>V2.{fn}();</script>"]


# ------------------------------------------------------------ 3D studio
write("v2/studio.html", title="3D Studio" + T, version=V, page="studio", three=True,
      desc="Turn ZS International beams, purlins, hollow sections and roofing sheets around in 3D, set sizes and see weights before you order.",
      body='''
    <section class="page-hero"><div class="container"><span class="eyebrow">3D Studio</span><h1>See it in 3D, sized to your job.</h1>
      <p class="lead">Pick a product, drag to turn it, and set its sizes. When it looks right, order it or ask for a quote.</p></div></section>
    <section class="section-sm"><div class="container studio">
      <aside class="studio-list" id="studioList" aria-label="Products"></aside>
      <div class="studio-main"><div id="studioViewer"></div>
        <div class="studio-foot" id="studioFoot"></div></div>
    </div></section>''', scripts=run("studio"))

# ------------------------------------------------------------ home
write("v2/index.html", title="ZS International Limited | Roofing sheets, steel, paints & machinery in Kumasi", version=V, page="home", three=True,
      desc="Buy roofing sheets, H-beams, purlins, 3TREES paints and more online from ZS International, Ejisu – Kumasi. Pay with Paystack or MoMo, track your delivery.",
      body='''
    <section class="hero"><div class="hero-media hero-slides dim" data-slides data-interval="6500" aria-hidden="true">
        <figure class="on"><img src="../assets/img/photos/steel-erection.webp" alt=""><figcaption>Steel structures, designed and built</figcaption></figure>
        <figure><img src="../assets/img/photos/warehouse-roofs.webp" alt="" loading="lazy"><figcaption>Roofing for homes, estates and warehouses</figcaption></figure>
        <figure><img src="../assets/img/photos/beam-welder.webp" alt="" loading="lazy"><figcaption>Cutting, welding and fabrication</figcaption></figure>
        <figure><video src="../assets/video/paint-room.mp4" muted loop playsinline preload="auto" aria-label="3TREES paint buckets stacked in the ZS International shop"></video><figcaption>3TREES paints in stock at our Ejisu Road shop</figcaption></figure>
        <figure><img src="../assets/img/photos/rebar-yard.webp" alt="" loading="lazy"><figcaption>Steel sourced direct from Chinese mills</figcaption></figure>
        <figure><img src="../assets/img/photos/rebar-team.webp" alt="" loading="lazy"><figcaption>Rebar and mesh for every slab</figcaption></figure>
        <figure><img src="../assets/img/photos/square-tubes.webp" alt="" loading="lazy"><figcaption>Hollow sections and purlins in stock</figcaption></figure>
      </div>
      <div class="container">
        <div>
          <span class="eyebrow" style="color:#9db6ff">Akwaaba · 欢迎 · Ejisu – Kumasi</span>
          <h1>Steel, roofing and paint, <em>ordered online.</em></h1>
          <p class="lead">Roofing sheets cut to your exact lengths, structural steel and 3TREES paints. Pay with Paystack or Mobile Money and track your delivery to site.</p>
          <div class="hero-cta"><a class="btn btn-red" href="shop.html">Shop materials <span data-icon="arrow"></span></a><a class="btn btn-ghost light" href="calculator.html">Roofing calculator</a></div>
          <div class="hero-foot"><div class="hero-dots" data-dots></div><span class="hero-caption" data-caption></span></div>
          
        </div>
      </div></section>

    <section class="section-sm" style="border-bottom:1px solid var(--line)"><div class="container trust">
      <span><span data-icon="truck"></span>Next-day delivery in Kumasi</span><span><span data-icon="ruler"></span>Sheets cut to your roof</span><span><span data-icon="shield"></span>Secure Paystack checkout</span><span><span data-icon="phone"></span>Order on WhatsApp</span><span><span data-icon="box"></span>Live stock levels</span>
    </div></section>

    <section class="section"><div class="container">
      <div class="section-head"><div><span class="eyebrow">Shop by category</span><h2 class="mb-0">Everything for the build</h2></div><a class="link-arrow" href="shop.html">All products <span data-icon="arrow"></span></a></div>
      <div class="grid grid-3" id="cats"></div>
    </div></section>

    <section class="section bg-soft"><div class="container">
      <div class="section-head"><div><span class="eyebrow">Best sellers</span><h2 class="mb-0">Popular this month</h2></div><a class="link-arrow" href="shop.html">View the shop <span data-icon="arrow"></span></a></div>
      <div class="grid grid-4" id="featured"></div>
    </div></section>

    <section class="section"><div class="container studio-teaser">
      <a class="studio-shot" href="studio.html" data-reveal><img loading="lazy" src="../assets/img/products/h-beam.webp" alt="3D H-beam model"><img loading="lazy" src="../assets/img/products/roof-ibr.webp" alt="3D IBR sheet model"></a>
      <div data-reveal data-delay=".08"><span class="eyebrow">3D Studio</span><h2>Size it in 3D before you order.</h2>
        <p class="lead">Turn a beam, purlin or roofing sheet around, set the depth, gauge and length, and see the weight per metre change as you go.</p>
        <a class="btn btn-dark" href="studio.html">Open the 3D Studio <span data-icon="arrow"></span></a></div>
    </div></section>

    <section class="section"><div class="container split">
      <div data-reveal><span class="eyebrow">Two ways to pay</span><h2>Pay online, or pay us directly and skip the fee.</h2>
        <p class="lead">Checkout with Paystack using card, Mobile Money or bank, or send your order to our WhatsApp line and pay straight to our MoMo number.</p>
        <ul class="ticks"><li>Paystack: instant confirmation, card, MTN MoMo, Telecel Cash and AirtelTigo</li><li>WhatsApp order: no 1.95% processing fee, our sales team confirms personally</li><li>Every order gets an invoice, a receipt and a tracking page</li></ul>
        <a class="btn btn-dark" href="track.html"><span data-icon="truck"></span> Track an order</a></div>
      <div class="grid grid-2" data-reveal data-delay=".08">
        <div class="panel"><span class="badge">Paystack</span><h3 class="mt-1">Card, MoMo, bank</h3><p class="muted mb-0">Secure hosted checkout. Paid orders go straight to production.</p></div>
        <div class="panel"><span class="badge green">WhatsApp + MoMo</span><h3 class="mt-1">0% fees</h3><p class="muted mb-0">Your order lands in our WhatsApp. Pay to 054 581 1111 with your order number.</p></div>
        <div class="panel"><span class="badge yellow">Calculators</span><h3 class="mt-1">Know before you buy</h3><p class="muted mb-0">Sheets, screws, ridge caps, paint litres and steel weights.</p></div>
        <div class="panel"><span class="badge grey">Quotations</span><h3 class="mt-1">For big jobs</h3><p class="muted mb-0">Contractors get itemised quotes and credit accounts.</p></div>
      </div>
    </div></section>

''' + store_section("product.html?id=") + '''
    <section class="section on-dark"><div class="container">
      <div class="section-head"><div><span class="eyebrow">Projects</span><h2 class="mb-0">Built with ZS steel</h2></div><a class="link-arrow" style="color:#9db6ff" href="projects.html">All projects <span data-icon="arrow"></span></a></div>
      <div class="grid grid-3" id="projects"></div>
    </div></section>

    <section class="section"><div class="container">
      <div class="section-head"><div><span class="eyebrow">Customers</span><h2 class="mb-0">Trusted on sites across Ashanti</h2></div></div>
      <div class="grid grid-3" id="quotes"></div>
    </div></section>

    <section class="section bg-soft"><div class="container split" style="align-items:start">
      <div><span class="eyebrow">FAQ</span><h2>Good questions</h2><p class="lead">Can't see yours? Call <a href="tel:+233545811111" style="text-decoration:underline">054 581 1111</a> or chat on WhatsApp.</p>
        <div class="panel mt-2"><h3>Get price updates</h3><p class="muted">New colours, stock arrivals and steel price changes, once a month.</p><form class="flex gap" data-newsletter><input class="input" type="email" required placeholder="you@example.com" aria-label="Email"><button class="btn btn-red">Subscribe</button></form></div></div>
      <div class="faq" id="faq"></div>
    </div></section>

    <section class="section-sm"><div class="container"><div class="cta-band"><div><h2>Planning a big build?</h2><p>Send your drawings and our team will price the full bill of materials, fabrication and delivery.</p></div><div class="actions"><a class="btn btn-red" href="quote.html">Request a quotation</a><a class="btn btn-ghost light" href="contact.html">Visit the yard</a></div></div></div></section>''',
      scripts=run("home"))

# ------------------------------------------------------------ shop
write("v2/shop.html", title="Shop" + T, version=V, page="shop",
      desc="Shop roofing sheets, structural steel, purlins, hollow sections and 3TREES paints online. Prices in GH₵, live stock.",
      body=page_hero("Online shop", "Shop building materials", "Live prices and stock from our Kumasi – Ejisu Road yard. Configure, pay online or order on WhatsApp.", [("Home", "index.html"), ("Shop", None)]) + '''
    <section class="section" style="padding-top:3rem"><div class="container shop">
      <aside class="side">
        <label class="search"><span data-icon="search"></span><input class="input" id="q" type="search" placeholder="Search products"></label>
        <div><h4>Categories</h4><div class="side-list" id="catList"></div></div>
        <div><h4>Availability</h4><label class="check"><input type="checkbox" id="inStock"> In stock only</label></div>
        <div class="panel" style="padding:1.2rem"><b>Need help choosing?</b><p class="muted" style="font-size:.88rem;margin:.4rem 0 .8rem">Our team will recommend profiles, gauges and quantities.</p><a class="btn btn-wa btn-sm btn-block" href="https://wa.me/233545811111" target="_blank" rel="noopener">Chat on WhatsApp</a></div>
      </aside>
      <div><div class="shop-bar"><b id="count"></b><label class="flex center gap" style="gap:.5rem"><span class="muted" style="font-size:.9rem">Sort</span><select class="input" id="sort"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="name">Name</option></select></label></div>
        <div class="grid grid-3" id="grid"></div></div>
    </div></section>''', scripts=run("shop"))

# ------------------------------------------------------------ product
write("v2/product.html", title="Product" + T, version=V, page="shop", three=True,
      desc="Configure colour, gauge, size and length, see it in 3D and order online.",
      body='''
    <section style="padding:1.6rem 0 0"><div class="container"><div class="crumbs" style="color:var(--muted)"><a href="index.html">Home</a><span>/</span><a href="shop.html">Shop</a><span>/</span><a id="crumbCat" href="#"></a><span>/</span><span id="crumbName"></span></div></div></section>
    <section class="section" style="padding-top:1.6rem"><div class="container pd" id="pd"></div></section>
    <section class="section bg-soft"><div class="container"><div class="section-head"><div><span class="eyebrow">Related</span><h2 class="mb-0">You may also need</h2></div></div><div class="grid grid-4" id="related"></div></div></section>''',
      scripts=run("product"))

# ------------------------------------------------------------ cart / checkout / confirmation
write("v2/cart.html", title="Cart" + T, version=V, page="cart", desc="Your cart.",
      body=page_hero("Cart", "Your cart", "Review your items, then pay online or order on WhatsApp.") + '<section class="section"><div class="container" id="cart"></div></section>',
      scripts=run("cart"))

write("v2/checkout.html", title="Checkout" + T, version=V, page="cart", desc="Secure checkout.",
      body='''
    <section class="section" style="padding-top:3rem"><div class="container" id="co">
      <h1 style="font-size:2.4rem">Checkout</h1>
      <form class="co" id="coForm">
        <div class="form">
          <div class="panel form"><h3 class="mb-0">1. Your details</h3>
            <div class="form-row"><div class="field"><label>Full name</label><input name="name" required autocomplete="name"></div><div class="field"><label>Phone / WhatsApp</label><input name="phone" type="tel" required placeholder="024 000 0000" autocomplete="tel"></div></div>
            <div class="field"><label>Email (for your receipt)</label><input name="email" type="email" placeholder="you@example.com" autocomplete="email"></div></div>
          <div class="panel form"><h3 class="mb-0">2. Delivery</h3>
            <div class="form-row"><div class="field"><label>Delivery option</label><select name="zone" id="zone"></select></div><div class="field"><label>Town / area</label><input name="town" required placeholder="e.g. Ejisu, Bantama"></div></div>
            <div class="field"><label>Site address or landmark</label><input name="address" placeholder="GhanaPost GPS or nearest landmark"></div>
            <div class="field"><label>Notes for our team (optional)</label><textarea name="notes" style="min-height:80px" placeholder="Delivery time, crane needed, etc."></textarea></div></div>
          <div class="panel form"><h3 class="mb-0">3. Payment</h3>
            <div class="pay-opts">
              <label class="pay-opt"><input type="radio" name="pay" value="paystack" checked><div><b>Pay now with Paystack</b><small>Card, MTN MoMo, Telecel Cash, AirtelTigo Money or bank. Instant confirmation.</small></div><div class="pay-logos"><span>VISA</span><span>MoMo</span><span>BANK</span></div></label>
              <label class="pay-opt"><input type="radio" name="pay" value="whatsapp"><div><b>Order on WhatsApp, pay to our MoMo</b><small>Your order is sent to our WhatsApp line. Pay to <b id="momoNum"></b> (<span id="momoName"></span>) with your order number.</small><div class="save-note" id="saveNote"></div></div><div class="pay-logos"><span style="background:#e7f6ee;color:#135c33">0% FEE</span></div></label>
            </div>
            <label class="check"><input type="checkbox" required> I agree to the <a href="terms.html" style="text-decoration:underline">terms of sale</a> and <a href="privacy.html" style="text-decoration:underline">privacy policy</a>.</label></div>
        </div>
        <aside class="panel summary"><h3>Your order</h3><div id="lines"></div><div id="sum" style="margin-top:1rem"></div><button class="btn btn-red btn-block mt-1" id="payBtn">Pay</button><p class="muted tc" style="font-size:.78rem;margin:.8rem 0 0">Prices include VAT where applicable. Sheets are cut to the lengths you chose.</p></aside>
      </form></div></section>''', scripts=run("checkout"))

write("v2/order.html", title="Order confirmation" + T, version=V, page="cart", desc="Order confirmation.",
      body='<section class="section"><div class="container" id="order"></div></section>', scripts=run("order"))

write("v2/invoice.html", title="Invoice" + T, version=V, page="", desc="Invoice / receipt.",
      body='<section class="section" style="padding-top:2.5rem"><div class="container" style="max-width:920px" id="inv"></div></section>', scripts=run("invoice"))

# ------------------------------------------------------------ tracking + account
write("v2/track.html", title="Track your order" + T, version=V, page="track", desc="Track a ZS International order.",
      body=page_hero("Order tracking", "Where's my order?", "Enter your order number and phone number to see live progress from payment to delivery.", [("Home", "index.html"), ("Track order", None)]) + '''
    <section class="section" style="padding-top:3rem"><div class="container" style="max-width:980px;display:grid;gap:1.5rem">
      <form class="panel form" id="tForm"><div class="form-row" style="grid-template-columns:1fr 1fr auto;align-items:end"><div class="field"><label>Order number</label><input id="tid" required placeholder="ZS-1234"></div><div class="field"><label>Phone number</label><input id="tphone" type="tel" placeholder="024 000 0000"></div><button class="btn btn-red" style="height:48px">Track</button></div><small class="muted" id="hint"></small></form>
      <div id="tResult"></div></div></section>''', scripts=run("track"))

write("v2/account.html", title="My orders" + T, version=V, page="account", desc="Look up your orders.",
      body=page_hero("My orders", "Your order history", "Look up every order, invoice and receipt linked to your phone number.", [("Home", "index.html"), ("My orders", None)]) + '''
    <section class="section" style="padding-top:3rem"><div class="container" style="max-width:980px;display:grid;gap:1.5rem">
      <form class="panel form" id="aForm"><div class="form-row" style="grid-template-columns:1fr auto;align-items:end"><div class="field"><label>Phone number used for your orders</label><input id="aphone" type="tel" required placeholder="024 000 0000"></div><button class="btn btn-red" style="height:48px">Find my orders</button></div><small class="muted" id="ahint"></small>
      <small class="muted">In the full system customers receive a one-time SMS code before their history is shown.</small></form>
      <div id="aResult"></div></div></section>''', scripts=run("account"))

# ------------------------------------------------------------ quote + calculators
write("v2/quote.html", title="Request a quotation" + T, version=V, page="quote", desc="Request an itemised quotation for roofing, steel, fabrication or machinery.",
      body=page_hero("Quotations", "Request a quotation", "Add every item you need. Our sales team replies with an itemised quote, usually within one working day.", [("Home", "index.html"), ("Quotation", None)]) + '''
    <section class="section" style="padding-top:3rem"><div class="container" style="max-width:980px">
      <form class="panel form" id="qForm">
        <h3 class="mb-0">Items</h3><div id="qRows" class="form"></div>
        <button type="button" class="btn btn-ghost btn-sm" id="addRow" style="justify-self:start">+ Add another item</button>
        <h3 class="mb-0 mt-1">Your details</h3>
        <div class="form-row"><div class="field"><label>Full name / company</label><input name="name" required></div><div class="field"><label>Phone / WhatsApp</label><input name="phone" type="tel" required></div></div>
        <div class="form-row"><div class="field"><label>Email</label><input name="email" type="email"></div><div class="field"><label>Site location</label><input name="site" placeholder="Town, region"></div></div>
        <div class="field"><label>Project notes</label><textarea name="message" placeholder="Roof dimensions, building type, deadline, drawings to follow on WhatsApp"></textarea></div>
        <div class="flex gap wrap"><button class="btn btn-red">Send quotation request</button><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/233545811111">Send drawings on WhatsApp</a></div>
        <div id="qDone" hidden class="badge green" style="padding:.9rem 1rem;border-radius:12px;font-size:.9rem">Request <b></b> received. A confirmation email is on its way and our sales team will reply shortly.</div>
      </form></div></section>''', scripts=run("quote"))

write("v2/calculator.html", title="Roofing, paint & steel calculators" + T, version=V, page="calculator", three=True,
      desc="Free roofing sheet, paint and steel weight calculators from ZS International.",
      body=page_hero("Calculators", "Measure twice, buy once", "Estimate roofing sheets, screws and ridge caps, paint litres and steel weights, then add the result straight to your cart.", [("Home", "index.html"), ("Calculators", None)]) + '''
    <section class="section" style="padding-top:3rem"><div class="container">
      <div class="tabs" id="cTabs"><button class="on" data-p="roof">Roofing sheets</button><button data-p="paint">Paint</button><button data-p="steel">Steel weight (3D)</button></div>
      <div data-pane="roof" class="calc mt-2">
        <form class="panel form" id="roofForm" onsubmit="return false">
          <div class="form-row"><div class="field"><label>Building length (m)</label><input id="rL" type="number" value="12" min="1" step="0.1"></div><div class="field"><label>Building width (m)</label><input id="rW" type="number" value="8" min="1" step="0.1"></div></div>
          <div class="form-row"><div class="field"><label>Roof type</label><select id="rType"><option value="gable">Gable (two slopes)</option><option value="mono">Mono-pitch (one slope)</option></select></div><div class="field"><label>Pitch (degrees)</label><input id="rP" type="number" value="15" min="3" max="45"></div></div>
          <div class="form-row"><div class="field"><label>Overhang (m)</label><input id="rO" type="number" value="0.5" min="0" step="0.1"></div><div class="field"><label>Profile</label><select id="rProfile"></select></div></div>
          <div class="form-row"><div class="field"><label>Gauge</label><select id="rGauge"></select></div><div class="field"><label>Colour</label><select id="rColour"></select></div></div>
          <div id="rSvg"></div>
        </form>
        <div class="result" id="rOut"></div>
      </div>
      <div data-pane="paint" class="calc mt-2" hidden>
        <form class="panel form" id="paintForm" onsubmit="return false">
          <div class="form-row"><div class="field"><label>Room length (m)</label><input id="pL" type="number" value="5" step="0.1"></div><div class="field"><label>Room width (m)</label><input id="pW" type="number" value="4" step="0.1"></div></div>
          <div class="form-row"><div class="field"><label>Wall height (m)</label><input id="pH" type="number" value="3" step="0.1"></div><div class="field"><label>Coats</label><select id="pC"><option>1</option><option selected>2</option><option>3</option></select></div></div>
          <div class="form-row"><div class="field"><label>Doors</label><input id="pD" type="number" value="1" min="0"></div><div class="field"><label>Windows</label><input id="pWi" type="number" value="2" min="0"></div></div>
          <div class="field"><label>Paint</label><select id="pProd"></select></div>
        </form>
        <div class="result" id="pOut"></div>
      </div>
      <div data-pane="steel" class="mt-2" hidden style="display:grid;gap:1.5rem">
        <form class="panel" id="steelForm" onsubmit="return false" style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:1rem"><div class="field"><label>Section</label><select id="sSec"></select></div><div class="field"><label>Length per piece (m)</label><input id="sLen" type="number" value="6" min="0.1" step="0.1"></div><div class="field"><label>Pieces</label><input id="sPcs" type="number" value="10" min="1"></div></form>
        <div class="calc" style="grid-template-columns:1.6fr 1fr"><div id="sViewer"></div><div class="result" id="sOut"></div></div>
      </div>
    </div></section>''', scripts=run("calculator"))

# ------------------------------------------------------------ company pages
write("v2/services.html", title="Services" + T, version=V, page="services",
      desc="Roll-forming, steel processing, steel structures, machinery sales, paints and delivery.",
      body=page_hero("What we do", "Services from yard to roof", "Processing, fabrication, construction and logistics that save you time and protect your budget.", [("Home", "index.html"), ("Services", None)]) +
      '<section class="section"><div class="container" id="svcList"></div></section>', scripts=run("services"))

write("v2/projects.html", title="Projects" + T, version=V, page="projects", desc="Warehouses, estates and industrial buildings supplied and built by ZS International.",
      body=page_hero("Projects", "Built with ZS steel", "A selection of warehouses, estates and industrial sites we have supplied, fabricated and roofed.", [("Home", "index.html"), ("Projects", None)]) + '''
    <section class="section"><div class="container"><div class="grid grid-2" id="projects"></div></div></section>
    <section class="section-sm"><div class="container"><div class="cta-band"><div><h2>Your project next?</h2><p>Share your drawings and get a full bill of materials and fabrication price.</p></div><div class="actions"><a class="btn btn-red" href="quote.html">Request a quotation</a></div></div></div></section>''',
      scripts=run("projects"))

write("v2/about.html", title="About us" + T, version=V, page="about", desc="About ZS International Limited, Ejisu – Kumasi.",
      body=page_hero("About ZS International", "Building Ghana with steel", "A professional building material provider and steel structure builder on the Kumasi – Ejisu Road.", [("Home", "index.html"), ("About", None)]) + '''
    <section class="section"><div class="container split">
      <div data-reveal><span class="eyebrow">Who we are</span><h2>One partner for materials, processing and construction.</h2>
        <p class="lead">ZS International Limited is a professional building material provider in Ejisu – Kumasi, offering complete solutions in steel material, processing of steel material, construction machinery and paints, as well as professional steel structure building.</p></div>
      <div class="frame" data-reveal style="aspect-ratio:4/3"><img src="../assets/img/photos/warehouse-roofs.webp" alt=""></div></div></section>
    <section class="section bg-soft"><div class="container"><div class="section-head"><div><span class="eyebrow">Management philosophy</span><h2 class="mb-0">ZS for your success!</h2></div></div>
      <div class="grid grid-3"><div class="value"><span class="num">01</span><h3>Quick response</h3><p class="muted">Same-day quotes and popular items always in stock.</p></div><div class="value"><span class="num">02</span><h3>Efficient development</h3><p class="muted">Cut-to-size materials and in-house fabrication keep projects moving.</p></div><div class="value"><span class="num">03</span><h3>Quality service</h3><p class="muted">Graded steel, coated sheets and trusted paint brands.</p></div></div></div></section>
    <section class="section"><div class="container"><div class="section-head"><div><span class="eyebrow">Our team</span><h2 class="mb-0">How we're organised</h2></div><p class="lead" style="max-width:42ch">Every department you deal with, from the sales desk to the roll-forming line and delivery fleet.</p></div>
      <div class="org" id="org"></div></div></section>
    <section class="section-sm"><div class="container"><div class="cta-band"><div><h2>Visit our yard</h2><p>PGC6+3X7, Kumasi – Ejisu Road. See the profiles and colours in person.</p></div><div class="actions"><a class="btn btn-red" href="contact.html">Get directions</a></div></div></div></section>''',
      scripts=run("about"))

write("v2/contact.html", title="Contact" + T, version=V, page="contact", desc="Call, WhatsApp, email or visit ZS International.",
      body=page_hero("Contact", "Talk to our team", "Call, WhatsApp, email or visit the yard. We usually reply the same working day.", [("Home", "index.html"), ("Contact", None)]) + '''
    <section class="section"><div class="container" style="display:grid;grid-template-columns:1.3fr 1fr;gap:clamp(2rem,5vw,4rem)" id="cwrap">
      <form class="panel form" id="cForm"><h2 style="font-size:1.8rem" class="mb-0">Send a message</h2>
        <div class="form-row"><div class="field"><label>Name</label><input name="name" required></div><div class="field"><label>Phone</label><input name="phone" type="tel" required></div></div>
        <div class="field"><label>Email</label><input name="email" type="email"></div>
        <div class="field"><label>Message</label><textarea name="message" required></textarea></div>
        <label class="check"><input type="checkbox" required> I agree to be contacted as described in the <a href="privacy.html" style="text-decoration:underline">privacy policy</a>.</label>
        <div class="flex gap wrap"><button class="btn btn-red">Send message</button><a class="btn btn-ghost" href="quote.html">Need a quotation?</a></div></form>
      <div class="info-list">
        <div class="info"><span class="ico" data-icon="phone"></span><div><b>Call us</b><a href="tel:+233545811111">054 581 1111</a><br><a href="tel:+233201405477">020 140 5477</a> · <a href="tel:+233503889454">050 388 9454</a></div></div>
        <div class="info"><span class="ico" data-icon="mail"></span><div><b>Email</b><a href="mailto:sales@zsinternational.com.gh">sales@zsinternational.com.gh</a></div></div>
        <div class="info"><span class="ico" data-icon="pin"></span><div><b>Visit</b><span>PGC6+3X7, Kumasi – Ejisu Rd, Kumasi, Ghana</span></div></div>
        <div class="info"><span class="ico" data-icon="clock"></span><div style="flex:1"><b>Opening hours</b><div id="hours"></div></div></div>
        <div class="info" id="socials"><span class="ico" data-icon="spark"></span><div><b>Follow us</b><span>Facebook, Instagram, TikTok, LinkedIn and YouTube pages are launching soon. Until then, <a href="https://wa.me/233545811111" target="_blank" rel="noopener" style="text-decoration:underline">chat with us on WhatsApp</a>.</span></div></div>
      </div></div></section>
    <section style="padding-bottom:5rem"><div class="container"><iframe class="map" title="ZS International location map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=ZS%20INTERNATIONAL%20LIMITED%2C%20Kumasi%20-%20Ejisu%20Rd%2C%20Kumasi%2C%20Ghana&z=16&output=embed"></iframe></div></section>
    <style>@media(max-width:900px){#cwrap{grid-template-columns:1fr!important}}</style>''', scripts=run("contact"))

DELIVERY = '''<h2>Delivery</h2><p>Pick-up from our Kumasi – Ejisu Road yard is free. Delivery fees are shown at checkout by zone: Ejisu and environs, Kumasi Metro, the rest of Ashanti Region and other regions. Orders paid before 2 pm are usually delivered in Kumasi the next working day. Long sheets above 8 m and heavy steel may need site access for a long truck or crane; our logistics team will call to confirm.</p>
<h2>Checking your goods</h2><p>Please inspect sheets, steel and paint on delivery and note any damage on the delivery note before signing. Photos sent on WhatsApp within 24 hours help us resolve issues quickly.</p>
<h2>Returns</h2><p>Unopened paint and standard-length stock items may be returned within 7 days with the receipt, subject to a handling charge. Roofing sheets and steel cut to your specified lengths are made to order and cannot be returned unless faulty.</p>
<h2>Refunds</h2><p>Approved refunds are paid to the original payment method (Paystack card or MoMo) or by MoMo transfer for direct payments, usually within 5 working days.</p>'''

for slug, (t, html) in {**legal.PAGES, "delivery": ("Delivery & returns", DELIVERY)}.items():
    write(f"v2/{slug}.html", title=t + T, version=V, page=slug, desc=f"{t} for ZS International Limited.",
          body=page_hero("Legal" if slug != "delivery" else "Customer care", t, "Last updated December 2026. Demo draft, to be reviewed with ZS International before launch.") +
          f'<section class="section"><div class="container prose">{html}</div></section>', scripts=JS)

import build_guides
build_guides.build(lambda fn: run("announce"))
