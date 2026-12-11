/* =============================================================
   Herramienta de desarrollo (NO se sube al hosting).
   Lee lib/manifest.js y reescribe, dentro de index.html, los
   bloques marcados con <!-- CHIPS / COMBOS / CARTA:START/END -->.
   Uso:  node tools/build-carta.js
   ============================================================= */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "lib", "manifest.js"), "utf8"), sandbox);
const B = sandbox.window.__BRAND__;

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const money = (n) => "S/ " + Number(n).toFixed(2);
const wa = (text) => "https://wa.me/" + B.whatsapp + "?text=" + encodeURIComponent(text);
const itemMsg = (it) =>
  "Hola, Los Pollos de Mario. Quiero pedir: 1 × " + it.name +
  (it.price ? " (" + money(it.price) + ")" : "") +
  ". ¿Me ayudan a coordinar el delivery o el recojo?";
const priceAttr = (it) => (it.price ? Number(it.price).toFixed(2) : "");
const ICON = (id) => `<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;

const allItems = {};
B.menu.forEach((cat) => {
  (cat.items || []).concat(cat.sauces || []).forEach((it) => { allItems[it.id] = it; });
});

function addLink(it, cls) {
  return `<a class="${cls}" href="${esc(wa(itemMsg(it)))}" target="_blank" rel="noopener" data-add aria-label="Agregar ${esc(it.name)} al pedido">${ICON("i-plus")}${ICON("i-check")}</a>`;
}

/* ---------- chips ---------- */
const chips = B.menu.map((cat, i) =>
  `          <a class="chip${i === 0 ? " is-active" : ""}" href="#cat-${cat.id}" data-chip="${cat.id}">${esc(cat.chip)}</a>`
).join("\n");

/* ---------- combos destacados ---------- */
const combos = B.featured.map((f, i) => {
  const it = allItems[f.id];
  if (!it) throw new Error("featured id sin plato en la carta: " + f.id);
  return `          <article class="combo reveal" style="--d:${(i * 0.08).toFixed(2)}s" data-tilt data-item data-id="${esc(it.id)}" data-name="${esc(it.name)}" data-price="${priceAttr(it)}">
            <div class="combo-media">
              <img src="${esc(f.img)}" alt="${esc(f.alt)}" width="512" height="512" loading="lazy" decoding="async">
              <span class="combo-badge">${esc(f.badge)}</span>
            </div>
            <div class="combo-body">
              <ul class="combo-chips">${f.chips.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
              <h3 class="combo-name">${esc(it.name)}</h3>
              <ul class="combo-includes">
${f.includes.map((x) => `                <li>${esc(x)}</li>`).join("\n")}
              </ul>
              <p class="combo-price"><span class="combo-cur">S/</span>${it.price ? Number(it.price).toFixed(2) : "—"}</p>
              <div class="combo-actions">
                <a class="btn btn-wa" href="${esc(wa(itemMsg(it)))}" target="_blank" rel="noopener" data-add data-open aria-label="Pedir ${esc(it.name)}: elegir delivery o recojo">${ICON("i-wa")}<span>Pedir ahora</span></a>
                <button class="btn btn-ghost js-only" type="button" data-add aria-label="Agregar ${esc(it.name)} al pedido">${ICON("i-plus")}${ICON("i-check")}<span>Agregar</span></button>
              </div>
            </div>
            <span class="combo-halo" aria-hidden="true"></span>
          </article>`;
}).join("\n");

/* ---------- carta ---------- */
function dish(it) {
  const price = it.price
    ? `<span class="dish-price">${money(it.price)}</span>`
    : `<span class="dish-price is-ask">Precio en el chat</span>`;
  const tag = it.tag ? ` <span class="dish-tag">${esc(it.tag)}</span>` : "";
  return `              <article class="dish" data-item data-id="${esc(it.id)}" data-name="${esc(it.name)}" data-price="${priceAttr(it)}">
                <div class="dish-text">
                  <div class="dish-top"><h4 class="dish-name">${esc(it.name)}${tag}</h4>${price}</div>
                  <p class="dish-desc">${esc(it.desc)}</p>
                </div>
                ${addLink(it, "dish-add")}
              </article>`;
}

function lid(s) {
  return `              <article class="lid lid--${esc(s.tone)}" data-item data-id="${esc(s.id)}" data-name="${esc(s.name)} (4 oz)" data-price="${priceAttr(s)}">
                <span class="lid-disc" aria-hidden="true"><small>Mario</small><span>${s.word}</span></span>
                <h4 class="lid-name">${esc(s.name)}</h4>
                <p class="lid-desc">${esc(s.desc)}</p>
                ${addLink(s, "dish-add")}
              </article>`;
}

const carta = B.menu.map((cat) => `          <section class="cat" id="cat-${cat.id}" aria-labelledby="h-${cat.id}" data-cat="${cat.id}">
            <header class="cat-head">
              <h3 id="h-${cat.id}">${esc(cat.title)}</h3>
              <p>${esc(cat.note)}</p>
            </header>${cat.sauces ? `
            <div class="lids">
${cat.sauces.map(lid).join("\n")}
            </div>` : ""}
            <div class="dishes">
${cat.items.map(dish).join("\n")}
            </div>
          </section>`).join("\n");

/* ---------- inject ---------- */
const file = path.join(root, "index.html");
let html = fs.readFileSync(file, "utf8");
function inject(name, inner) {
  const re = new RegExp("(<!-- " + name + ":START -->)[\\s\\S]*?([ \\t]*<!-- " + name + ":END -->)");
  if (!re.test(html)) throw new Error("Marcador no encontrado: " + name);
  html = html.replace(re, (_, a, b) => a + "\n" + inner + "\n" + b);
}
inject("CHIPS", chips);
inject("COMBOS", combos);
inject("CARTA", carta);
fs.writeFileSync(file, html);
console.log("index.html actualizado: " + Object.keys(allItems).length + " productos, " + B.featured.length + " combos destacados.");
