"""Tiny page builder: wraps page bodies with the shared <head>, header, footer and scripts.
Usage: from page import write; write("v1/about.html", title=..., desc=..., version="v1", page="about", body=..., scripts=[...])
"""
import os, time

VER = time.strftime("%y%m%d%H%M")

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
  {s}
</body>
</html>
'''
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(html)
    print("wrote", path)
