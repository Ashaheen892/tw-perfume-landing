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
function salla() {
  return window.Salla;
}
__name(salla, "salla");
function landingSettings() {
  var _a, _b;
  return ((_b = (_a = salla()) == null ? void 0 : _a.config) == null ? void 0 : _b.get("theme.settings")) || {};
}
__name(landingSettings, "landingSettings");
function isLandingPage() {
  var _a, _b;
  return ((_b = (_a = salla()) == null ? void 0 : _a.config) == null ? void 0 : _b.get("page.is_landing_page")) === !0;
}
__name(isLandingPage, "isLandingPage");
function pageMode() {
  var _a;
  const value = landingSettings().page_for_product;
  return typeof value == "boolean" || value == null ? value === !1 ? "promotion" : "product" : typeof value == "string" ? value === "promotion" ? "promotion" : "product" : Array.isArray(value) && ((_a = value[0]) == null ? void 0 : _a.value) === "promotion" ? "promotion" : "product";
}
__name(pageMode, "pageMode");
function landingProductId() {
  var _a, _b;
  if (!isLandingPage() || pageMode() !== "product") return null;
  const id = (_b = (_a = landingSettings().product) == null ? void 0 : _a.value) == null ? void 0 : _b[0];
  return id ? String(id) : null;
}
__name(landingProductId, "landingProductId");
function mainButton() {
  const settings = landingSettings();
  return { text: String(settings.main_btn_text || ""), url: String(settings.main_btn_url || "") };
}
__name(mainButton, "mainButton");
function openCheckout() {
  const checkout = document.querySelector(".s-block--fast-checkout"), layout = checkout == null ? void 0 : checkout.getAttribute("data-layout");
  if (window.innerWidth < 1024 || layout === "side-drawer" || !checkout) {
    window.dispatchEvent(new CustomEvent("open-checkout-drawer"));
    return;
  }
  checkout.scrollIntoView({ behavior: "smooth", block: "center" });
}
__name(openCheckout, "openCheckout");
function renderCta(labelValue, fallbackUrl = "", tone = "solid") {
  const label = localizedString(labelValue).trim();
  if (!label) return nothing;
  const cls = tone === "ghost" ? "nd-btn ghost" : tone === "light" ? "nd-btn light" : "nd-btn", productPage = !!landingProductId(), demo = !isLandingPage();
  if (productPage || demo && !fallbackUrl)
    return html`<button type="button" class=${cls} @click=${() => openCheckout()}>${label}</button>`;
  const href = (isLandingPage() && pageMode() === "promotion" ? mainButton().url : "") || fallbackUrl;
  return href ? html`<a class=${cls} href=${href}>${label}</a>` : html`<button type="button" class=${cls} @click=${() => openCheckout()}>${label}</button>`;
}
__name(renderCta, "renderCta");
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
      const salla2 = window.Salla;
      on = window.self !== window.top || ((_b2 = (_a2 = salla2 == null ? void 0 : salla2.config) == null ? void 0 : _a2.get) == null ? void 0 : _b2.call(_a2, "page.is_landing_page")) !== !0;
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
function linesOf(value) {
  return localizedString(value).split(`
`).map((line) => line.trim()).filter(Boolean);
}
__name(linesOf, "linesOf");
function numOf(value, fallback = 0) {
  const raw = unwrapValue(value), n = typeof raw == "number" ? raw : Number(String(raw ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && String(raw ?? "") !== "" ? n : fallback;
}
__name(numOf, "numOf");
function rows(cfg, key) {
  return getCollectionItems(cfg[key], key);
}
__name(rows, "rows");
function priceText(amount) {
  const api = window.Salla;
  if (api != null && api.money)
    try {
      return String(api.money(amount));
    } catch {
    }
  return `${localDigits(Math.round(amount).toLocaleString("en-US"))} ${t({ ar: "ر.س", en: "SAR" })}`;
}
__name(priceText, "priceText");
var __defProp2 = Object.defineProperty, __decorateClass = /* @__PURE__ */ __name((decorators, target, key, kind) => {
  for (var result = void 0, i = decorators.length - 1, decorator; i >= 0; i--)
    (decorator = decorators[i]) && (result = decorator(target, key, result) || result);
  return result && __defProp2(target, key, result), result;
}, "__decorateClass");
const css = `
.nd-fp-grid { display: grid; gap: clamp(28px, 4vw, 60px); align-items: start; }
@container (min-width: 880px) { .nd-fp-grid { grid-template-columns: 1fr 1fr; } }
.nd-fp-gallery { display: grid; gap: 12px; }
.nd-fp-main { aspect-ratio: 1; border-radius: 28px; overflow: hidden; background: var(--soft); }
.nd-fp-main img, .nd-fp-main .nd-ph { width: 100%; height: 100%; object-fit: cover; }
.nd-fp-thumbs { display: flex; gap: 10px; }
.nd-fp-thumbs button { width: 72px; aspect-ratio: 1; padding: 0; border-radius: 16px; overflow: hidden; border: 2px solid transparent; cursor: pointer; background: var(--soft); }
.nd-fp-thumbs button[aria-pressed="true"] { border-color: var(--accent); }
.nd-fp-thumbs img { width: 100%; height: 100%; object-fit: cover; }
.nd-fp-info h2 { font-family: var(--display); font-size: clamp(1.9rem, 4vw, 2.8rem); line-height: 1.15; }
.nd-fp-rate { display: flex; align-items: center; gap: 8px; margin: 8px 0 16px; color: var(--muted); font-size: .86rem; }
.nd-fp-rate b { color: var(--accent); letter-spacing: .1em; }
.nd-fp-desc { color: var(--muted); }
.nd-fp-label { margin: 22px 0 10px; font-size: .78rem; letter-spacing: .18em; color: var(--accent); }
.nd-fp-sizes { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 10px; }
.nd-fp-size { display: grid; gap: 2px; padding: 12px; border-radius: 18px; border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; text-align: center; transition: .25s; }
.nd-fp-size b { font-size: 1.05rem; }
.nd-fp-size small { color: var(--muted); font-size: .72rem; }
.nd-fp-size[aria-pressed="true"] { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 20%, transparent); }
.nd-fp-wrap { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-top: 16px; padding: 14px 16px; border-radius: 18px; border: 1px dashed color-mix(in srgb, var(--accent) 50%, transparent); }
.nd-fp-wrap label { display: flex; align-items: center; gap: 10px; cursor: pointer; }
.nd-fp-wrap input { width: 20px; height: 20px; accent-color: var(--accent); }
.nd-fp-total { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 22px 0 16px; padding-top: 16px; border-top: 1px solid var(--line); }
.nd-fp-total b { font-size: 1.8rem; }
.nd-fp-total s { color: var(--muted); margin-inline-start: 8px; }
.nd-fp-buy { display: grid; }
.nd-fp-buy .nd-btn { width: 100%; }
.nd-fp-perks { display: grid; gap: 8px; margin-top: 18px; color: var(--ink-soft); font-size: .86rem; }
.nd-fp-perks li::before { content: "✦"; color: var(--accent); margin-inline-end: 10px; font-size: .7rem; }
`, _FlaconPick = class _FlaconPick extends LitElement {
  constructor() {
    super(...arguments), this.size = -1, this.shot = 0, this.wrap = !1, this.stop = () => {
    };
  }
  createRenderRoot() {
    return this;
  }
  connectedCallback() {
    super.connectedCallback(), this.stop = mount(this, "nd-flacon-pick", css);
  }
  disconnectedCallback() {
    this.stop(), super.disconnectedCallback();
  }
  render() {
    const cfg = getConfig(this.config), photos = rows(cfg, "photos").map((row) => String(row.image || "").trim()).filter(Boolean), sizes = rows(cfg, "sizes").map((row) => ({ label: localizedString(row.label), ml: numOf(row.ml), price: numOf(row.price), old: numOf(row.old_price) })).filter((row) => row.label && row.price > 0), start = Math.max(0, Math.min(sizes.length - 1, numOf(cfg.default_size, sizes.length) - 1)), pick = sizes[this.size < 0 ? start : Math.min(this.size, Math.max(0, sizes.length - 1))], wrapPrice = numOf(cfg.wrap_price), wrapOn = flag(cfg.show_wrap) && !!localizedString(cfg.wrap_label), total = pick ? pick.price + (this.wrap && wrapOn ? wrapPrice : 0) : 0, perks = linesOf(cfg.perks), main = photos[Math.min(this.shot, Math.max(0, photos.length - 1))] || "", title = localizedString(cfg.title);
    return html`<section id="product" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap nd-fp-grid">
        <div class="nd-fp-gallery nd-rev">
          <figure class="nd-fp-main">${main ? html`<img src=${main} alt=${title} />` : html`<span class="nd-ph"></span>`}</figure>
          ${photos.length > 1 ? html`<div class="nd-fp-thumbs">${photos.map((src, at) => html`<button type="button" aria-pressed=${at === this.shot ? "true" : "false"} aria-label=${`${title} ${at + 1}`} @click=${() => {
      this.shot = at;
    }}><img src=${src} alt="" loading="lazy" /></button>`)}</div>` : nothing}
        </div>
        <div class="nd-fp-info nd-rev" style="--i:1">
          ${localizedString(cfg.kicker) ? html`<p class="nd-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
          ${title ? html`<h2>${title}</h2>` : nothing}
          ${localizedString(cfg.rating) ? html`<p class="nd-fp-rate"><b aria-hidden="true">★★★★★</b>${localDigits(localizedString(cfg.rating))}</p>` : nothing}
          ${localizedString(cfg.text) ? html`<p class="nd-fp-desc">${localizedString(cfg.text)}</p>` : nothing}
          ${sizes.length ? html`
            <p class="nd-fp-label">${localizedString(cfg.size_title) || t({ ar: "الحجم", en: "Size" })}</p>
            <div class="nd-fp-sizes">${sizes.map((row, at) => html`<button type="button" class="nd-fp-size" aria-pressed=${row === pick ? "true" : "false"} @click=${() => {
      this.size = at;
    }}>
              <b>${localDigits(row.label)}</b>
              <span>${priceText(row.price)}</span>
              ${row.ml > 0 ? html`<small>${priceText(row.price / row.ml * 10)} / ${localDigits(10)} ${t({ ar: "مل", en: "ml" })}</small>` : nothing}
            </button>`)}</div>` : emptyCopy()}
          ${wrapOn ? html`<div class="nd-fp-wrap"><label><input type="checkbox" .checked=${this.wrap} @change=${(e) => {
      this.wrap = e.target.checked;
    }} />${localizedString(cfg.wrap_label)}</label><span>${wrapPrice > 0 ? `+ ${priceText(wrapPrice)}` : t({ ar: "مجاناً", en: "Free" })}</span></div>` : nothing}
          ${pick ? html`<div class="nd-fp-total"><span>${t({ ar: "الإجمالي", en: "Total" })}</span><div><b>${priceText(total)}</b>${pick.old > pick.price ? html`<s>${priceText(pick.old)}</s>` : nothing}</div></div>` : nothing}
          <div class="nd-fp-buy">${renderCta(cfg.button, String(cfg.url || ""))}</div>
          ${perks.length ? html`<ul class="nd-fp-perks">${perks.map((line) => html`<li>${line}</li>`)}</ul>` : nothing}
        </div>
      </div>
    </section>`;
  }
};
__name(_FlaconPick, "FlaconPick");
let FlaconPick = _FlaconPick;
__decorateClass([
  property({ type: Object })
], FlaconPick.prototype, "config");
__decorateClass([
  state()
], FlaconPick.prototype, "size");
__decorateClass([
  state()
], FlaconPick.prototype, "shot");
__decorateClass([
  state()
], FlaconPick.prototype, "wrap");
typeof FlaconPick < "u" && FlaconPick.registerSallaComponent("salla-flacon-pick");
export {
  FlaconPick as default
};
