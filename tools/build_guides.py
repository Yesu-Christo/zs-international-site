"""V2 Help & guides page (interactive walkthroughs run by assets/js/tour.js).  Imported by build_v2.py."""
from page import write, page_hero

T = " | ZS International Limited"

GUIDES = [
    ("Getting started", [
        ("account.html?tour=account", "Create your account", "Keep every receipt and invoice, save delivery addresses and check out faster.", ["Open My account", "Choose Create account", "Fill in your name, phone and email", "Sign in next time with your email"]),
        ("contact.html?tour=findus", "Find our shop and yard", "Get directions to ZS International on the Kumasi – Ejisu Road, and see our opening hours.", ["Open Contact", "See the address and opening hours", "Press Get directions", "Or call or WhatsApp us"]),
        ("shop.html?tour=shop", "Find what you need in the shop", "Browse by category, search, sort by price and see what is in stock.", ["Pick a category", "Search by name", "Sort and filter in-stock items", "Open a product"]),
    ]),
    ("Shopping", [
        ("product.html?id=roof-ibr&tour=configure", "Configure and buy roofing sheets", "Pick a profile, colour and gauge, enter sheets and length, and add to cart.", ["Open a roofing product", "Choose colour and gauge", "Enter number of sheets and length", "Add to cart or Buy now"]),
        ("studio.html?tour=studio", "Size it in the 3D Studio", "Turn a beam, purlin or sheet in 3D, set its sizes, then order it or ask for a quote with your specs filled in.", ["Pick a product", "Drag to turn it", "Set the sizes and finish", "Order or ask for a quote"]),
        ("calculator.html?tour=calculator", "Estimate a roof with the calculator", "Get sheets, ridge caps, screws, purlins and cost from your building size.", ["Enter length, width and pitch", "Choose profile, gauge and colour", "Read the estimate", "Add the sheets to your cart"]),
        ("quote.html?tour=quote", "Request a quotation", "Build a multi-item quote with your exact specifications.", ["Add a row per product", "Set specs and quantities", "Add your details", "Send to the sales team"]),
    ]),
    ("Paying, delivery and receipts", [
        ("checkout.html?tour=checkout", "Check out and pay", "Pay with Paystack, or order on WhatsApp and pay by MoMo with no fee.", ["Choose a delivery zone", "Pick Paystack or WhatsApp + MoMo", "Check the total", "Place the order"]),
        ("track.html?tour=track", "Track your order", "Follow your order from payment to delivery.", ["Enter your order number", "Enter your phone number", "See each step with times", "Download your receipt"]),
        ("account.html?tour=orders", "Get receipts and reorder", "See past orders, print receipts and invoices, and buy the same materials again.", ["Sign in to My account", "Open Orders", "Open Receipts & invoices", "Press Buy again"]),
    ]),
]


def card(group, href, title, desc, steps):
    badge = "grey" if group.startswith("For") else ""
    ol = "".join(f"<li>{x}</li>" for x in steps)
    return (f'<article class="panel g-card" data-reveal><span class="badge {badge}">{len(steps)} steps</span><h3>{title}</h3>'
            f'<p class="muted">{desc}</p><ol>{ol}</ol>'
            f'<a class="btn btn-dark btn-sm" href="{href}"><span data-icon="spark"></span> Start interactive guide</a></article>')


def build(run):
    groups = "".join(
        f'<div class="g-group"><h2 class="g-h">{g}</h2><div class="grid grid-3">' + "".join(card(g, *it) for it in items) + "</div></div>"
        for g, items in GUIDES)
    body = page_hero("Help & guides", "How to use the ZS International website",
                     "Short, interactive walkthroughs. Press Start and the page shows you where to click, step by step.",
                     [("Home", "index.html"), ("Help & guides", None)]) + f'''
    <section class="section"><div class="container g-wrap">
      <div class="g-videos panel"><div><span class="eyebrow">Video walkthroughs</span><h2 class="mb-0" style="font-size:1.6rem">Watch the full tour</h2><p class="muted mb-0">Narrated videos of shopping, checkout, tracking and your account.</p></div>
        <div class="g-vid"><b>Shop and checkout</b><small>Recording in progress</small></div>
        <div class="g-vid"><b>Your account and receipts</b><small>Recording in progress</small></div></div>
      {groups}
      <div class="cta-band"><div><h2>Still stuck?</h2><p>Our sales team will walk you through it on the phone or WhatsApp.</p></div><div class="actions"><a class="btn btn-red" href="tel:+233545811111">Call 054 581 1111</a><a class="btn btn-ghost light" href="https://wa.me/233545811111" target="_blank" rel="noopener">WhatsApp us</a></div></div>
    </div></section>'''
    write("v2/guides.html", title="Help & guides" + T, version="v2", page="guides",
          desc="Step-by-step guides and interactive walkthroughs for shopping, paying, tracking orders and using your ZS International account.",
          body=body, scripts=run("guides"))
