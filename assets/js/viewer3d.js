/* ZS International — interactive, parametric 3D product viewer (three.js).
   Every profile is generated from its dimensions, so specs can be changed live
   (and later edited by ZS staff) without re-modelling. Usage:
   import { mountViewer } from ".../viewer3d.js"; mountViewer(el, "h-beam", { controls: true });
*/
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const DENSITY = 7850; // kg/m³ steel

// ------------------------------------------------------------------ parameter schemas (mm)
export const SCHEMAS = {
  "h-beam": { label: "H-Beam", type: "solid", finish: "black", params: { h: ["Depth", 200, 100, 400], b: ["Flange width", 200, 100, 400], tw: ["Web", 8, 5, 20], tf: ["Flange", 12, 6, 30], L: ["Length", 1200, 400, 3000] } },
  "i-beam": { label: "I-Beam", type: "solid", finish: "black", params: { h: ["Depth", 200, 100, 400], b: ["Flange width", 100, 50, 200], tw: ["Web", 5.6, 4, 15], tf: ["Flange", 8.5, 5, 20], L: ["Length", 1200, 400, 3000] } },
  "c-purlin": { label: "C Purlin", type: "solid", finish: "galv", params: { h: ["Depth", 150, 80, 300], b: ["Flange", 65, 40, 100], c: ["Lip", 20, 10, 30], t: ["Thickness", 2, 1.2, 4], L: ["Length", 1200, 400, 3000] } },
  "z-purlin": { label: "Z Purlin", type: "solid", finish: "galv", params: { h: ["Depth", 200, 100, 300], b: ["Flange", 70, 50, 100], c: ["Lip", 20, 10, 30], t: ["Thickness", 2, 1.5, 4], L: ["Length", 1200, 400, 3000] } },
  "angle-bar": { label: "Angle Bar", type: "solid", finish: "black", params: { a: ["Leg", 75, 25, 150], t: ["Thickness", 6, 3, 15], L: ["Length", 1200, 400, 3000] } },
  "flat-bar": { label: "Flat Bar", type: "solid", finish: "black", params: { w: ["Width", 75, 20, 200], t: ["Thickness", 8, 3, 25], L: ["Length", 1200, 400, 3000] } },
  "square-tube": { label: "Square Hollow Section", type: "solid", finish: "galv", params: { w: ["Size", 50, 20, 150], t: ["Wall", 2, 1.2, 6], L: ["Length", 1200, 400, 3000] } },
  "rect-tube": { label: "Rectangular Hollow Section", type: "solid", finish: "galv", params: { w: ["Width", 100, 40, 200], h: ["Height", 50, 20, 150], t: ["Wall", 2, 1.2, 6], L: ["Length", 1200, 400, 3000] } },
  "round-pipe": { label: "Round Pipe", type: "solid", finish: "galv", params: { d: ["Outside diameter", 60, 20, 170], t: ["Wall", 3, 1.5, 8], L: ["Length", 1200, 400, 3000] } },
  "steel-plate": { label: "Steel Plate", type: "solid", finish: "bright", params: { w: ["Width", 1220, 400, 1500], t: ["Thickness", 10, 2, 40], L: ["Length", 1600, 400, 2440] } },
  "roof-ibr": { label: "IBR Sheet", type: "sheet", profile: "ibr", params: { cover: ["Cover width", 686, 600, 900], rib: ["Rib height", 34, 20, 45], t: ["Gauge (mm)", 0.4, 0.3, 0.5], L: ["Length", 2400, 1000, 6000] } },
  "roof-longspan": { label: "Long-Span Sheet", type: "sheet", profile: "longspan", params: { cover: ["Cover width", 1000, 760, 1100], rib: ["Rib height", 28, 18, 40], t: ["Gauge (mm)", 0.4, 0.3, 0.5], L: ["Length", 2400, 1000, 6000] } },
  "roof-corrugated": { label: "Corrugated Sheet", type: "sheet", profile: "corrugated", params: { cover: ["Cover width", 762, 600, 900], rib: ["Wave depth", 18, 10, 25], t: ["Gauge (mm)", 0.35, 0.25, 0.5], L: ["Length", 2400, 1000, 6000] } },
  "roof-selflock": { label: "Self-Lock Sheet", type: "sheet", profile: "selflock", params: { cover: ["Cover width", 380, 300, 500], rib: ["Seam height", 50, 30, 70], t: ["Gauge (mm)", 0.45, 0.35, 0.6], L: ["Length", 2400, 1000, 6000] } },
  "roof-steptile": { label: "Step Tile Sheet", type: "sheet", profile: "steptile", params: { cover: ["Cover width", 1000, 800, 1100], rib: ["Wave depth", 24, 15, 35], t: ["Gauge (mm)", 0.4, 0.3, 0.5], L: ["Length", 2100, 700, 4200] } },
};

const FINISHES = {
  black: { color: 0x2d3036, metalness: 0.75, roughness: 0.48 },
  galv: { color: 0xb7bcc4, metalness: 0.9, roughness: 0.32 },
  bright: { color: 0xd4d7dc, metalness: 0.95, roughness: 0.22 },
  primer: { color: 0x7a2a1a, metalness: 0.2, roughness: 0.6 },
};

const COLOURS = { brick: "#8B2A1A", red: "#B3201B", blue: "#1F3F8F", green: "#1F5E37", charcoal: "#2E3236", white: "#E7E5DE", silver: "#B9BEC4" };

// ------------------------------------------------------------------ shapes (mm, section in XY)
function poly(pts, holes = []) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  holes.forEach((h) => s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))));
  return s;
}
function rrect(w, h, r, cw = true) {
  const p = [], seg = 6;
  [[w / 2 - r, -h / 2 + r, -90], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180]].forEach(([cx, cy, a0]) => {
    for (let s = 0; s <= seg; s++) { const a = ((a0 + (90 * s) / seg) * Math.PI) / 180; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  });
  return cw ? p : p.reverse();
}
const circ = (r, n = 64) => Array.from({ length: n }, (_, k) => [r * Math.cos((2 * Math.PI * k) / n), r * Math.sin((2 * Math.PI * k) / n)]);

function sectionShape(id, v) {
  switch (id) {
    case "h-beam": case "i-beam": {
      const { h, b, tw, tf } = v, tp = id === "i-beam" ? tf * 0.25 : 0;
      return poly([[-b / 2, -h / 2], [b / 2, -h / 2], [b / 2, -h / 2 + tf - tp], [tw / 2, -h / 2 + tf + tp], [tw / 2, h / 2 - tf - tp], [b / 2, h / 2 - tf + tp], [b / 2, h / 2], [-b / 2, h / 2], [-b / 2, h / 2 - tf + tp], [-tw / 2, h / 2 - tf - tp], [-tw / 2, -h / 2 + tf + tp], [-b / 2, -h / 2 + tf - tp]]);
    }
    case "c-purlin": {
      const { h, b, c, t } = v;
      return poly([[0, -h / 2], [b, -h / 2], [b, -h / 2 + c], [b - t, -h / 2 + c], [b - t, -h / 2 + t], [t, -h / 2 + t], [t, h / 2 - t], [b - t, h / 2 - t], [b - t, h / 2 - c], [b, h / 2 - c], [b, h / 2], [0, h / 2]]);
    }
    case "z-purlin": {
      const { h, b, c, t } = v;
      return poly([[-b, -h / 2 + c], [-b, -h / 2], [t / 2, -h / 2], [t / 2, h / 2 - t], [b, h / 2 - t], [b, h / 2 - c], [b + t, h / 2 - c], [b + t, h / 2], [-t / 2, h / 2], [-t / 2, -h / 2 + t], [-b + t, -h / 2 + t], [-b + t, -h / 2 + c]]);
    }
    case "angle-bar": { const { a, t } = v; return poly([[0, 0], [a, 0], [a, t], [t, t], [t, a], [0, a]]); }
    case "flat-bar": { const { w, t } = v; return poly([[-w / 2, -t / 2], [w / 2, -t / 2], [w / 2, t / 2], [-w / 2, t / 2]]); }
    case "steel-plate": { const { w, t } = v; return poly([[-w / 2, -t / 2], [w / 2, -t / 2], [w / 2, t / 2], [-w / 2, t / 2]]); }
    case "square-tube": { const { w, t } = v; return poly(rrect(w, w, t * 2), [rrect(w - 2 * t, w - 2 * t, t, false)]); }
    case "rect-tube": { const { w, h, t } = v; return poly(rrect(w, h, t * 2), [rrect(w - 2 * t, h - 2 * t, t, false)]); }
    case "round-pipe": { const { d, t } = v; return poly(circ(d / 2), [circ(d / 2 - t).reverse()]); }
  }
}

// roof profile functions: x in mm across cover width -> height (mm)
const PROFILES = {
  ibr(x, rib) { const p = 171.5, u = (x % p) / p; if (u < 0.12) return 0; if (u < 0.24) return (rib * (u - 0.12)) / 0.12; if (u < 0.36) return rib; if (u < 0.48) return (rib * (0.48 - u)) / 0.12; return 0; },
  longspan(x, rib) { const p = 200, u = (x % p) / p; if (u < 0.1) return 0; if (u < 0.2) return (rib * (u - 0.1)) / 0.1; if (u < 0.3) return rib; if (u < 0.4) return (rib * (0.4 - u)) / 0.1; return 1.5 * Math.sin(u * 30); },
  corrugated(x, rib) { return (rib / 2) * Math.sin((2 * Math.PI * x) / 76); },
  selflock(x, rib, cover) { const u = (x % cover) / cover; if (u < 0.06) return (rib * u) / 0.06; if (u < 0.1) return rib; if (u < 0.16) return (rib * (0.16 - u)) / 0.06; return 0; },
  steptile(x, rib) { return (rib / 2) * (1 - Math.cos((2 * Math.PI * x) / 200)); },
};

function sheetGeometry(def, v) {
  const fn = PROFILES[def.profile], W = v.cover, steps = 320, t = Math.max(v.t, 0.3) * 2.2; // visual thickness exaggerated slightly
  const top = [];
  for (let s = 0; s <= steps; s++) { const x = (W * s) / steps; top.push([x - W / 2, fn(x, v.rib, W)]); }
  const pts = [...top, ...top.slice().reverse().map(([x, y]) => [x, y - t])];
  const g = new THREE.ExtrudeGeometry(poly(pts), { depth: v.L, bevelEnabled: false, steps: def.profile === "steptile" ? Math.round(v.L / 25) : 1 });
  if (def.profile === "steptile") { // add the tile "steps" every 350 mm along the length
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const z = pos.getZ(i), u = (z % 350) / 350; pos.setY(i, pos.getY(i) + (u > 0.85 ? -10 * (u - 0.85) / 0.15 : 0) + 4 * u); }
    g.computeVertexNormals();
  }
  return g;
}

function areaOf(shape) {
  let a = Math.abs(THREE.ShapeUtils.area(shape.getPoints()));
  shape.holes.forEach((h) => (a -= Math.abs(THREE.ShapeUtils.area(h.getPoints()))));
  return a; // mm²
}

// ------------------------------------------------------------------ viewer
export function mountViewer(root, id, opts = {}) {
  const def = SCHEMAS[id];
  if (!def) { root.innerHTML = '<div class="v3d-empty">3D model not available for this item.</div>'; return null; }
  const values = Object.fromEntries(Object.entries(def.params).map(([k, p]) => [k, (opts.values && opts.values[k]) ?? p[1]]));
  let colour = opts.colour || "blue", finish = def.finish;

  root.classList.add("v3d");
  root.innerHTML = `
    <div class="v3d-stage"><canvas></canvas>
      <div class="v3d-hud"><span class="v3d-tag">Interactive 3D · drag to rotate · scroll to zoom</span></div>
      <div class="v3d-tools">
        <button type="button" data-act="spin" title="Auto-rotate" aria-pressed="true">⟳</button>
        <button type="button" data-act="reset" title="Reset view">⌂</button>
        <button type="button" data-act="shot" title="Download image">⤓</button>
      </div>
      <div class="v3d-readout"></div>
    </div>
    ${opts.controls === false ? "" : `<div class="v3d-panel"><div class="v3d-panel-head"><b>${def.label}</b><button type="button" class="v3d-defaults">Reset sizes</button></div><div class="v3d-fields"></div><div class="v3d-extra"></div></div>`}`;

  const canvas = root.querySelector("canvas"), stage = root.querySelector(".v3d-stage");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.autoRotate = opts.autoRotate !== false; controls.autoRotateSpeed = 0.9; controls.enablePan = false;

  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.camera.near = 0.1; key.shadow.camera.far = 20; key.shadow.radius = 6;
  scene.add(key, new THREE.HemisphereLight(0xdfe8ff, 0x8090a8, 0.6));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  let mesh = null, fitDone = false;
  const group = new THREE.Group(); scene.add(group);

  function material() {
    if (def.type === "sheet") {
      const c = colour === "silver" ? { color: 0xc3c8ce, metalness: 0.9, roughness: 0.28 } : { color: new THREE.Color(COLOURS[colour] || "#1F3F8F"), metalness: 0.25, roughness: 0.42 };
      return new THREE.MeshPhysicalMaterial({ ...c, clearcoat: 0.4, clearcoatRoughness: 0.3, side: THREE.DoubleSide });
    }
    return new THREE.MeshStandardMaterial({ ...FINISHES[finish] });
  }

  function build() {
    if (mesh) { group.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); }
    let geo, kgm = null;
    if (def.type === "sheet") {
      geo = sheetGeometry(def, values);
      kgm = (values.cover / 1000) * (values.t / 1000) * 1.12 * DENSITY; // approx incl. profile
    } else {
      const shape = sectionShape(id, values);
      geo = new THREE.ExtrudeGeometry(shape, { depth: values.L, bevelEnabled: false, curveSegments: 24 });
      kgm = (areaOf(shape) / 1e6) * DENSITY;
    }
    geo.computeBoundingBox(); geo.center();
    mesh = new THREE.Mesh(geo, material()); mesh.castShadow = true; mesh.receiveShadow = true;
    const s = 0.001; mesh.scale.setScalar(s);
    if (def.type === "sheet") { mesh.rotation.y = Math.PI / 2; }
    else { mesh.rotation.y = Math.PI / 2; }
    group.add(mesh);
    const box = new THREE.Box3().setFromObject(mesh);
    mesh.position.y -= box.min.y; // sit on ground
    if (!fitDone) fit();
    const r = root.querySelector(".v3d-readout");
    if (r) r.innerHTML = `<span>${Object.entries(def.params).filter(([k]) => k !== "L").map(([k, p]) => `${p[0]} ${values[k]}${k === "t" && def.type === "sheet" ? "" : " mm"}`).join(" · ")}</span><b>${kgm.toFixed(2)} kg/m</b>`;
    root.dispatchEvent(new CustomEvent("v3d:change", { detail: { values: { ...values }, kgm, colour, finish } }));
  }

  function fit() {
    const box = new THREE.Box3().setFromObject(group), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const r = size.length() * 0.78 * Math.max(1, 1.25 / (camera.aspect || 1));
    camera.position.set(c.x + r * 1.15, c.y + r * 0.75, c.z + r * 1.35);
    controls.target.copy(c); controls.minDistance = r * 0.6; controls.maxDistance = r * 4; controls.update();
    key.shadow.camera.left = key.shadow.camera.bottom = -r * 2; key.shadow.camera.right = key.shadow.camera.top = r * 2; key.shadow.camera.updateProjectionMatrix();
    fitDone = true;
  }

  // ---- UI
  const fields = root.querySelector(".v3d-fields");
  if (fields) {
    fields.innerHTML = Object.entries(def.params).map(([k, [label, d, min, max]]) => {
      const step = max <= 1 ? 0.05 : max <= 10 ? 0.1 : 1;
      return `<label class="v3d-field"><span>${label}<output>${values[k]}</output></span><input type="range" min="${min}" max="${max}" step="${step}" value="${values[k]}" data-k="${k}"></label>`;
    }).join("");
    fields.addEventListener("input", (e) => {
      const k = e.target.dataset.k; if (!k) return;
      values[k] = +e.target.value; e.target.previousElementSibling.querySelector("output").textContent = values[k];
      if (k === "L") fitDone = false;
      build();
    });
    root.querySelector(".v3d-defaults").addEventListener("click", () => {
      Object.entries(def.params).forEach(([k, p]) => (values[k] = p[1]));
      fields.querySelectorAll("input").forEach((i) => { i.value = values[i.dataset.k]; i.previousElementSibling.querySelector("output").textContent = i.value; });
      fitDone = false; build();
    });
    const extra = root.querySelector(".v3d-extra");
    if (def.type === "sheet") {
      extra.innerHTML = `<div class="v3d-sw">${Object.entries(COLOURS).map(([k, hex]) => `<button type="button" data-c="${k}" title="${k}" style="background:${hex}" class="${k === colour ? "on" : ""}"></button>`).join("")}</div>`;
      extra.addEventListener("click", (e) => { const c = e.target.dataset.c; if (!c) return; setColour(c); });
    } else {
      extra.innerHTML = `<div class="v3d-fin">${Object.keys(FINISHES).map((f) => `<button type="button" data-f="${f}" class="${f === finish ? "on" : ""}">${{ black: "Hot-rolled", galv: "Galvanised", bright: "Bright", primer: "Red-oxide primed" }[f]}</button>`).join("")}</div>`;
      extra.addEventListener("click", (e) => { const f = e.target.dataset.f; if (!f) return; finish = f; extra.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.f === f)); build(); });
    }
  }
  function setColour(c) { colour = c; root.querySelectorAll(".v3d-sw button").forEach((b) => b.classList.toggle("on", b.dataset.c === c)); build(); }

  root.querySelector(".v3d-tools").addEventListener("click", (e) => {
    const a = e.target.closest("button")?.dataset.act;
    if (a === "spin") { controls.autoRotate = !controls.autoRotate; e.target.setAttribute("aria-pressed", controls.autoRotate); }
    if (a === "reset") fit();
    if (a === "shot") { const l = document.createElement("a"); l.download = `zs-${id}.png`; l.href = canvas.toDataURL("image/png"); l.click(); }
  });

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return; const a0 = camera.aspect; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a0 - camera.aspect) > 0.15 && mesh) fit();
  }
  new ResizeObserver(resize).observe(stage);
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(stage);
  renderer.setAnimationLoop(() => { if (!visible) return; controls.update(); renderer.render(scene, camera); });
  resize(); build();
  return { setColour, set(k, val) { values[k] = val; build(); }, values };
}
