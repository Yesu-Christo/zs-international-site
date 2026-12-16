"""Tiny page builder: wraps page bodies with the shared <head>, header, footer and scripts.
Usage: from page import write; write("v1/about.html", title=..., desc=..., version="v1", page="about", body=..., scripts=[...])
"""
import os, time

VER = time.strftime("%y%m%d%H%M%S")

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

GSAP = ('<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>\n'
        '  <script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>')

IMPORTMAP = '''<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>'''


def page_hero(eyebrow, title, lead, crumbs=None):
    cr = ""
    if crumbs:
        cr = '<div class="crumbs">' + " <span>/</span> ".join(
            f'<a href="{h}">{t}</a>' if h else f"<span>{t}</span>" for t, h in crumbs) + "</div>"
    return f'''<section class="page-hero"><div class="container">{cr}
      <span class="eyebrow">{eyebrow}</span><h1>{title}</h1><p class="lead">{lead}</p></div></section>'''


def write(path, *, title, desc, version, page, body, scripts=(), three=False, extra_head="", base="../"):
    s = "\n  ".join(x.replace(".js\"", ".js?v=" + VER + "\"") for x in scripts)
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <link rel="icon" href="{base}assets/img/logo/zs-mark.svg">
  <link rel="stylesheet" href="{base}assets/css/base.css?v={VER}">
  {extra_head}
  {IMPORTMAP if three else ""}
</head>
<body data-base="{base}" data-version="{version}" data-page="{page}">
  <div id="site-header"></div>
  <main>
{body}
  </main>
  <div id="site-footer"></div>
  {GSAP}
  <script src="{base}assets/js/data.js?v={VER}"></script>
  {f'<script src="{base}assets/js/store.js?v={VER}"></script>' if version == "v2" else ""}
  <script src="{base}assets/js/site.js?v={VER}"></script>
  {f'<script src="{base}assets/js/tour.js?v={VER}"></script>' if version == "v2" else ""}
  {s}
</body>
</html>
'''
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(html)
    print("wrote", path)


def store_section(shop_link):
    """Real-photo slideshow + China–Ghana partnership note, shared by V1 and V2 home pages."""
    slides = [
        ("real/3trees-forestcoat.webp", "#ffffff", "3TREES ForestCoat", "Outdoor universal protective paint · in store", "paint-forestcoat"),
        ("real/3trees-starry-sky.webp", "#05080f", "3TREES Starry Sky Gray", "Rubber roof waterproof coating · in store", "paint-starrysky"),
        ("real/xcmg-zl50gn-loader.webp", "#000000", "XCMG ZL50GN wheel loader", "5-tonne loader for sale", "loader"),
        ("products/roof-ibr.webp", "#eef1f5", "IBR roofing sheets", "Studio render · cut to your length", "roof-ibr"),
        ("products/h-beam.webp", "#eef1f5", "H-beams", "Studio render · 6 m and 12 m lengths", "h-beam"),
    ]
    figs = "".join(
        f'<figure{" class=\"on\"" if i == 0 else ""} style="background:{bg}"><img src="../assets/img/{src}" alt="{t}"{"" if i == 0 else " loading=\"lazy\""}>'
        f'<figcaption>{t}</figcaption><a class="store-cap" href="{shop_link}{pid}"><b>{t}</b><span>{sub}</span></a></figure>'
        for i, (src, bg, t, sub, pid) in enumerate(slides))
    return f'''
    <section class="section store-sec"><div class="container split" style="align-items:center">
      <div data-reveal>
        <span class="eyebrow">Akwaaba · 欢迎 · Welcome</span>
        <h2>Trusted Chinese brands, built for Ghanaian sites.</h2>
        <p class="lead">We bring in proven products from leading Chinese manufacturers such as <b>3TREES</b> paints and <b>XCMG</b> machinery. Our Ghanaian team in Ejisu then cuts, fabricates and delivers them to your site.</p>
        <ul class="ticks"><li>Genuine 3TREES paints and coatings, in stock at our yard</li><li>Steel and roofing rolled and cut here in Kumasi</li><li>Sourced from Chinese mills, delivered across Ghana</li></ul>
        <div class="cn-seal" aria-hidden="true"><span>中国</span><i></i><span>加纳</span><small>China · Ghana partnership</small></div>
      </div>
      <div class="store-show" data-reveal data-delay=".08">
        <div class="store-frame" data-slides data-interval="5000">{figs}</div>
        <div class="flex between center" style="margin-top:1rem"><div class="hero-dots dark" data-dots></div>
          <div class="flex gap"><button class="icon-btn" data-prev aria-label="Previous">‹</button><button class="icon-btn" data-next aria-label="Next">›</button></div></div>
      </div>
    </div></section>'''
