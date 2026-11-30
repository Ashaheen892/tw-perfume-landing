var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: !0 });
import { nothing, html, LitElement } from "lit";
import { property, state } from "lit/decorators.js";
function getConfig(raw) {
  return raw ? raw.component && typeof raw.component == "object" ? raw.component : raw : {};
}
__name(getConfig, "getConfig");
function getLocale() {
  var _a, _b, _c;
  const lang = ((_c = (_b = (_a = window.Salla) == null ? void 0 : _a.lang) == null ? void 0 : _b.getLocale) == null ? void 0 : _c.call(_b)) || document.documentElement.lang || "ar";
  return String(lang).toLowerCase().startsWith("en") ? "en" : "ar";
}
__name(getLocale, "getLocale");
function localizedString(value) {
  if (value == null || value === "") return "";
  if (typeof value == "string") return value;
  if (typeof value == "object") {
    const obj = value, text = obj[getLocale()] || obj.ar || obj.en;
    return typeof text == "string" ? text : "";
  }
  return String(value);
}
__name(localizedString, "localizedString");
function t(strings) {
  return getLocale() === "ar" ? strings.ar : strings.en;
}
__name(t, "t");
function unwrapValue(value) {
  var _a;
  return Array.isArray(value) ? unwrapValue(((_a = value[0]) == null ? void 0 : _a.value) ?? value[0] ?? "") : value && typeof value == "object" && "value" in value ? value.value : value ?? "";
}
__name(unwrapValue, "unwrapValue");
function flag(value) {
  const raw = unwrapValue(value);
  if (raw === !0 || raw === 1) return !0;
  if (typeof raw == "string") {
    const text = raw.trim().toLowerCase();
    return text === "true" || text === "1" || text === "on" || text === "yes";
  }
  return !1;
}
__name(flag, "flag");
function getCollectionItems(items, prefix) {
  return Array.isArray(items) ? items.map((item) => {
    if (!item || typeof item != "object") return {};
    const normalized = {};
    for (const [key, val] of Object.entries(item))
      normalized[key.startsWith(`${prefix}.`) ? key.slice(prefix.length + 1) : key] = val;
    return normalized;
  }) : [];
}
__name(getCollectionItems, "getCollectionItems");
function watchLocale(host) {
  const update = /* @__PURE__ */ __name(() => host.requestUpdate(), "update");
  return window.addEventListener("language-changed", update), () => window.removeEventListener("language-changed", update);
}
__name(watchLocale, "watchLocale");
function schemeOf(cfg) {
  const scheme = String(unwrapValue(cfg.color_scheme) || "auto");
  return scheme === "dark" ? "nd-dark" : scheme === "light" ? "nd-light" : "nd-auto";
}
__name(schemeOf, "schemeOf");
function markEditing() {
  var _a, _b;
  const root = document.documentElement, read = /* @__PURE__ */ __name(() => {
    var _a2, _b2;
    let on = !0;
    try {
      const salla = window.Salla;
      on = window.self !== window.top || ((_b2 = (_a2 = salla == null ? void 0 : salla.config) == null ? void 0 : _a2.get) == null ? void 0 : _b2.call(_a2, "page.is_landing_page")) !== !0;
    } catch {
      on = !0;
    }
    root.dataset.lpEditing = on ? "1" : "0";
  }, "read");
  if (!root.dataset.lpEditing) {
    read();
    try {
      (_b = (_a = window.Salla) == null ? void 0 : _a.onReady) == null || _b.call(_a, read);
    } catch {
    }
  }
}
__name(markEditing, "markEditing");
function injectStyles(id, css2) {
  markEditing();
  let style = document.getElementById(id);
  style || (style = document.createElement("style"), style.id = id, document.head.appendChild(style)), style.textContent !== css2 && (style.textContent = css2);
}
__name(injectStyles, "injectStyles");
const KIT_FONT = "https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Almarai:wght@300;400;700&display=swap";
function setKitFont(on) {
  if (document.documentElement.classList.toggle("nd-kit-font", on), document.getElementById("nd-fonts")) return;
  const link = document.createElement("link");
  link.id = "nd-fonts", link.rel = "stylesheet", link.href = KIT_FONT, document.head.appendChild(link);
}
__name(setKitFont, "setKitFont");
function injectFonts() {
  document.documentElement.classList.contains("nd-kit-font") && setKitFont(!0);
}
__name(injectFonts, "injectFonts");
function sectionStyle(cfg) {
  return cfg.bg_color ? `--nd-section-bg:${cfg.bg_color}` : "";
}
__name(sectionStyle, "sectionStyle");
function watchReveal(host) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window))
    return host.querySelectorAll(".nd-rev").forEach((el) => el.classList.add("in")), () => {
    };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.isIntersecting && (entry.target.classList.add("in"), io.unobserve(entry.target));
    });
  }, { threshold: 0.12 }), scan = /* @__PURE__ */ __name(() => host.querySelectorAll(".nd-rev:not(.in)").forEach((el) => io.observe(el)), "scan"), mo = new MutationObserver(scan);
  return mo.observe(host, { childList: !0, subtree: !0 }), scan(), () => {
    io.disconnect(), mo.disconnect();
  };
}
__name(watchReveal, "watchReveal");
const LIGHT = "--ink:#1d1424; --ink-soft:#3a2a44; --muted:#7a6a80; --line:#e6dccd; --page:#f8f3ea; --card:#fffdf9; --soft:#efe5d6; --soft-2:#e2d3bd; --accent:#b8893e; --accent-2:#6b3a7a; --glass:rgba(255,255,255,.62); --glow:rgba(184,137,62,.22);", DARK = "--ink:#f4ece0; --ink-soft:#ddd0bd; --muted:#b3a3b8; --line:rgba(244,236,224,.14); --page:#0e0a12; --card:#171020; --soft:#22182c; --soft-2:#2e2038; --accent:#d9b36c; --accent-2:#b07ac2; --glass:rgba(30,20,40,.55); --glow:rgba(217,179,108,.25);", baseCss = `
html[data-lp-editing="0"] .nd-empty, html[data-lp-editing="0"] .nd-hint { display: none !important; }
.nd-host { display: block; width: 100%; min-width: 0; container-type: inline-size; }
body:has(.nd-host) { background: #f8f3ea; }
html.nd-mode-light { ${LIGHT} }
html.nd-mode-dark { ${DARK} }
html.nd-mode-dark body:has(.nd-host) { background: #0e0a12; }
.component-card:has(> .nd-host:not(:empty)) { min-height: 0; }
.nd-root {
  ${LIGHT}
  --max:1200px; --pad:clamp(18px,4vw,44px);
  --display:inherit; --sans:inherit;
  display: block; box-sizing: border-box; color: var(--ink); background: var(--nd-section-bg, var(--page)); font-family: var(--font-main, inherit); line-height: 1.75;
  -webkit-font-smoothing: antialiased;
}
html.nd-kit-font .nd-root { --display:'Aref Ruqaa', serif; --sans:'Almarai', system-ui, sans-serif; font-family: var(--sans); }
.nd-root.nd-light { ${LIGHT} }
.nd-root.nd-dark, html.nd-mode-dark .nd-root.nd-auto { ${DARK} }
@media (prefers-color-scheme: dark) {
  html:not(.nd-mode-light) body:has(.nd-host) { background: #0e0a12; }
  html:not(.nd-mode-light) .nd-root.nd-auto { ${DARK} }
}
.nd-root *, .nd-root *::before, .nd-root *::after { box-sizing: border-box; }
.nd-root img { max-width: 100%; display: block; }
.nd-root a { color: inherit; text-decoration: none; }
.nd-root h1, .nd-root h2, .nd-root h3, .nd-root h4, .nd-root p, .nd-root ul, .nd-root ol, .nd-root figure { margin: 0; }
.nd-root ul, .nd-root ol { padding: 0; list-style: none; }
.nd-root button, .nd-root a, .nd-root input, .nd-root select { font: inherit; }
.nd-wrap { max-width: var(--max); margin-inline: auto; padding-inline: var(--pad); }
.nd-sec { padding-block: clamp(56px, 8vw, 112px); }
.nd-head { max-width: 680px; margin: 0 auto clamp(28px, 4vw, 52px); text-align: center; }
.nd-head.is-start { margin-inline: 0; text-align: start; }
.nd-lead { color: var(--muted); margin-top: 10px; }
.nd-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 3rem; padding: 12px 28px; font-weight: 600; cursor: pointer; text-decoration: none; transition: background .3s, color .3s, border-color .3s, transform .3s; border: 1px solid var(--color-primary, var(--accent)); background: var(--color-primary, var(--accent)); color: var(--color-primary-reverse, #fff); }
.nd-root a.nd-btn, .nd-root button.nd-btn { color: var(--color-primary-reverse, #fff); }
.nd-root a.nd-btn.ghost, .nd-root button.nd-btn.ghost { background: transparent; color: var(--ink); border-color: var(--line); }
.nd-root a.nd-btn.ghost:hover, .nd-root button.nd-btn.ghost:hover { border-color: var(--ink); }
.nd-root a.nd-btn.light, .nd-root button.nd-btn.light { background: #fff; border-color: #fff; color: #1a1a1a; }
.nd-btn:focus-visible, .nd-root a:focus-visible, .nd-root button:focus-visible, .nd-root input:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.nd-rev { opacity: 0; transform: translateY(22px); transition: opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1); transition-delay: calc(var(--i, 0) * 90ms); }
.nd-rev.in { opacity: 1; transform: none; }
.nd-empty { padding: 1.2rem; border: 1px dashed var(--line); color: var(--muted); text-align: center; }
.nd-ph { display: block; width: 100%; height: 100%; min-height: 120px; background: linear-gradient(135deg, var(--soft), var(--soft-2)); }
.nd-hint { font-size: .72rem; color: var(--muted); }
.nd-kicker { display: inline-flex; align-items: center; gap: 12px; margin: 0 0 12px; font-size: .74rem; letter-spacing: .32em; text-transform: uppercase; color: var(--accent); }
.nd-kicker::before, .nd-kicker::after { content: ""; width: 34px; height: 1px; background: linear-gradient(90deg, transparent, var(--accent)); }
.nd-kicker::after { transform: scaleX(-1); }
.nd-head.is-start .nd-kicker::before { display: none; }
.nd-h2 { font-family: var(--display); font-weight: 700; font-size: clamp(1.9rem, 4.2vw, 3.2rem); line-height: 1.2; background: linear-gradient(120deg, var(--ink) 30%, var(--accent) 70%, var(--ink)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.nd-btn { border-radius: 999px; box-shadow: 0 10px 30px -12px var(--glow); }
.nd-btn:hover { transform: translateY(-2px); }
.nd-root a.nd-btn.ghost, .nd-root button.nd-btn.ghost { background: var(--glass); backdrop-filter: blur(10px); border-color: color-mix(in srgb, var(--accent) 45%, transparent); }
.nd-glass { background: var(--glass); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent); border-radius: 22px; }
.nd-ph { background: radial-gradient(60% 60% at 50% 40%, var(--soft-2), var(--soft)); }
@media (prefers-reduced-motion: reduce) {
  .nd-rev { opacity: 1; transform: none; transition: none; }
  .nd-root *, .nd-root *::before, .nd-root *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
}
`;
function mount(host, id, css2) {
  host.classList.add("nd-host"), injectFonts(), injectStyles("nd-base", baseCss), injectStyles(id, css2);
  const stopLocale = watchLocale(host), stopReveal = watchReveal(host);
  return () => {
    stopLocale(), stopReveal();
  };
}
__name(mount, "mount");
function localDigits(value) {
  const text = String(value);
  return getLocale() === "en" ? text : text.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
}
__name(localDigits, "localDigits");
function emptyCopy() {
  return html`<p class="nd-empty">${t({ ar: "أضف عناصر هذا القسم من الإعدادات", en: "Add this section's items in the settings" })}</p>`;
}
__name(emptyCopy, "emptyCopy");
function numOf(value, fallback = 0) {
  const raw = unwrapValue(value), n = typeof raw == "number" ? raw : Number(String(raw ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && String(raw ?? "") !== "" ? n : fallback;
}
__name(numOf, "numOf");
function rows(cfg, key) {
  return getCollectionItems(cfg[key], key);
}
__name(rows, "rows");
function heading(cfg, extra = "") {
  const kicker = localizedString(cfg.kicker), title = localizedString(cfg.title), text = localizedString(cfg.text);
  return !kicker && !title && !text ? nothing : html`<header class="nd-head ${extra}">
    ${kicker ? html`<p class="nd-kicker">${kicker}</p>` : nothing}
    ${title ? html`<h2 class="nd-h2">${title}</h2>` : nothing}
    ${text ? html`<p class="nd-lead">${text}</p>` : nothing}
  </header>`;
}
__name(heading, "heading");
var __defProp2 = Object.defineProperty, __decorateClass = /* @__PURE__ */ __name((decorators, target, key, kind) => {
  for (var result = void 0, i = decorators.length - 1, decorator; i >= 0; i--)
    (decorator = decorators[i]) && (result = decorator(target, key, result) || result);
  return result && __defProp2(target, key, result), result;
}, "__decorateClass");
const css = `
.nd-sm-grid { display: grid; gap: clamp(28px, 4vw, 56px); align-items: center; }
@container (min-width: 880px) { .nd-sm-grid { grid-template-columns: .9fr 1.1fr; } }
.nd-sm-photo { position: relative; aspect-ratio: 4/5; border-radius: 200px 200px 24px 24px; overflow: hidden; }
.nd-sm-photo img, .nd-sm-photo .nd-ph { width: 100%; height: 100%; object-fit: cover; }
.nd-sm-photo figcaption { position: absolute; inset-inline: 16px; bottom: 16px; padding: 12px 16px; font-size: .84rem; }
.nd-sm-gauges { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 18px; }
.nd-sm-gauge { display: grid; justify-items: center; gap: 8px; padding: 18px 10px; text-align: center; }
.nd-sm-gauge svg { width: 112px; height: 112px; transform: rotate(-90deg); }
.nd-sm-gauge circle { fill: none; stroke-width: 7; }
.nd-sm-gauge .bg { stroke: var(--soft); }
.nd-sm-gauge .fg { stroke: url(#nd-sm-grad); stroke-linecap: round; stroke-dasharray: 289; stroke-dashoffset: 289; transition: stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1); }
.nd-sm-gauge.on .fg { stroke-dashoffset: var(--off); }
.nd-sm-ring { position: relative; display: grid; place-items: center; }
.nd-sm-ring b { position: absolute; font-family: var(--display); font-size: 1.35rem; }
.nd-sm-gauge h3 { font-size: .95rem; font-weight: 600; }
.nd-sm-gauge p { color: var(--muted); font-size: .8rem; }
.nd-sm-seasons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; }
.nd-sm-seasons li { padding: 8px 16px; border-radius: 999px; border: 1px solid var(--line); font-size: .84rem; color: var(--muted); }
.nd-sm-seasons li.on { border-color: var(--accent); color: var(--ink); background: color-mix(in srgb, var(--accent) 12%, transparent); }
.nd-sm-seasons li.on::before { content: "✓ "; color: var(--accent); }
`, _SillageMeter = class _SillageMeter extends LitElement {
  constructor() {
    super(...arguments), this.on = !1, this.stop = () => {
    };
  }
  createRenderRoot() {
    return this;
  }
  connectedCallback() {
    super.connectedCallback(), this.stop = mount(this, "nd-sillage-meter", css);
  }
  disconnectedCallback() {
    var _a;
    this.stop(), (_a = this.io) == null || _a.disconnect(), super.disconnectedCallback();
  }
  firstUpdated() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.on = !0;
      return;
    }
    this.io = new IntersectionObserver(([entry]) => {
      var _a;
      entry.isIntersecting && (this.on = !0, (_a = this.io) == null || _a.disconnect());
    }, { threshold: 0.3 }), this.io.observe(this);
  }
  render() {
    const cfg = getConfig(this.config), gauges = rows(cfg, "gauges").map((row) => ({ label: localizedString(row.label), value: localizedString(row.value), caption: localizedString(row.caption), level: Math.min(100, Math.max(0, numOf(row.level, 0))) })).filter((row) => row.label), seasons = rows(cfg, "seasons").map((row) => ({ label: localizedString(row.label), on: flag(row.on) })).filter((row) => row.label), image = String(cfg.image || "").trim();
    return html`<section id="sillage" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><linearGradient id="nd-sm-grad" x1="0" x2="1"><stop offset="0" stop-color="var(--accent)" /><stop offset="1" stop-color="var(--accent-2)" /></linearGradient></defs></svg>
      <div class="nd-wrap nd-sm-grid">
        <figure class="nd-sm-photo nd-rev">
          ${image ? html`<img src=${image} alt=${localizedString(cfg.title)} loading="lazy" />` : html`<span class="nd-ph"></span>`}
          ${localizedString(cfg.caption) ? html`<figcaption class="nd-glass">${localizedString(cfg.caption)}</figcaption>` : nothing}
        </figure>
        <div>
          ${heading(cfg, "is-start")}
          ${gauges.length ? html`<div class="nd-sm-gauges">${gauges.map((g, at) => html`<article class="nd-sm-gauge nd-glass nd-rev ${this.on ? "on" : ""}" style=${`--i:${at};--off:${289 - 289 * g.level / 100}`}>
            <div class="nd-sm-ring"><svg viewBox="0 0 112 112" aria-hidden="true"><circle class="bg" cx="56" cy="56" r="46" /><circle class="fg" cx="56" cy="56" r="46" /></svg><b>${localDigits(g.value)}</b></div>
            <h3>${g.label}</h3>
            ${g.caption ? html`<p>${g.caption}</p>` : nothing}
          </article>`)}</div>` : emptyCopy()}
          ${seasons.length ? html`<ul class="nd-sm-seasons">${seasons.map((s) => html`<li class=${s.on ? "on" : ""}>${s.label}</li>`)}</ul>` : nothing}
        </div>
      </div>
    </section>`;
  }
};
__name(_SillageMeter, "SillageMeter");
let SillageMeter = _SillageMeter;
__decorateClass([
  property({ type: Object })
], SillageMeter.prototype, "config");
__decorateClass([
  state()
], SillageMeter.prototype, "on");
typeof SillageMeter < "u" && SillageMeter.registerSallaComponent("salla-sillage-meter");
export {
  SillageMeter as default
};
