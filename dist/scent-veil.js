var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: !0 });
import { nothing, html, LitElement, render } from "lit";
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
function numOf(value, fallback = 0) {
  const raw = unwrapValue(value), n = typeof raw == "number" ? raw : Number(String(raw ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && String(raw ?? "") !== "" ? n : fallback;
}
__name(numOf, "numOf");
var __defProp2 = Object.defineProperty, __decorateClass = /* @__PURE__ */ __name((decorators, target, key, kind) => {
  for (var result = void 0, i = decorators.length - 1, decorator; i >= 0; i--)
    (decorator = decorators[i]) && (result = decorator(target, key, result) || result);
  return result && __defProp2(target, key, result), result;
}, "__decorateClass");
const css = `
.nd-veil-host.nd-host { height: 0; min-height: 0; overflow: visible; background: transparent; container-type: normal; }
.nd-veil-layer { height: 0; overflow: visible; }
.nd-veil-hint { position: relative; z-index: 1; margin: 12px auto; max-width: 28rem; text-align: center; }
.nd-veil-pull { position: fixed; z-index: 70; bottom: 24px; left: 50%; transform: translateX(-50%); display: grid; place-items: center; width: 64px; height: 78px; padding: 0; border: 0; background: transparent; cursor: pointer; }
.nd-veil-drop { display: grid; place-items: center; width: 54px; height: 68px; border-radius: 50% 50% 50% 50% / 42% 42% 58% 58%; background: radial-gradient(circle at 50% 30%, #fff 0 2px, transparent 3px), color-mix(in srgb, var(--color-primary, var(--accent)) 88%, #1d1424); color: var(--color-primary-reverse, #fff); box-shadow: 0 0 0 1px #d9b36c, 0 16px 28px rgb(29 20 36 / 28%); font-size: .72rem; font-weight: 700; }
.nd-veil-back { position: fixed; z-index: 120; inset: 0; display: grid; place-items: center; padding: 24px 18px; background: radial-gradient(42% 30% at 50% 30%, rgb(217 179 108 / 20%), transparent 68%), #0e0a12; }
.nd-veil-stage h2, .nd-veil-text, .nd-veil-gift { text-shadow: 0 1px 0 rgb(0 0 0 / 35%); }
.nd-veil-stage { position: relative; width: min(380px, 100%); max-height: min(640px, 92vh); overflow: auto; display: grid; justify-items: center; align-content: center; gap: 10px; padding: 22px 28px 26px; text-align: center; color: #f4ece0; font-family: var(--font-main, inherit); border-radius: 48% 48% 46% 46% / 22% 22% 34% 34%; background: #161018; box-shadow: 0 0 0 1px #d9b36c, 0 0 0 10px rgb(217 179 108 / 14%); }
.nd-veil-stage button, .nd-veil-stage a { font: inherit; }
.nd-veil-x { width: 36px; height: 36px; border-radius: 50%; border: 1px solid #d9b36c; background: #161018; color: #f4ece0; cursor: pointer; }
.nd-veil-gem { width: 168px; height: 196px; margin: 0; border-radius: 50% 50% 48% 48% / 40% 40% 60% 60%; overflow: hidden; box-shadow: 0 0 0 1px #d9b36c; }
.nd-veil-gem img { width: 100%; height: 100%; object-fit: cover; }
.nd-veil-kicker { margin: 0; letter-spacing: .18em; font-size: .72rem; color: #d9b36c; }
.nd-veil-stage h2 { margin: 0; max-width: 11em; font-size: 1.55rem; line-height: 1.35; font-weight: 600; text-wrap: balance; }
.nd-veil-gift { margin: 0; padding: 4px 12px; border: 1px dashed rgb(217 179 108 / 70%); border-radius: 999px; background: #0e0a12; font-size: .84rem; }
.nd-veil-text { margin: 0; max-width: 26ch; color: rgb(244 236 224 / 78%); text-wrap: balance; }
.nd-veil-price { margin: 0; display: flex; gap: 10px; align-items: baseline; justify-content: center; }
.nd-veil-price b { font-size: 1.35rem; color: #d9b36c; }
.nd-veil-price s { color: rgb(244 236 224 / 55%); }
.nd-veil-stage .nd-btn { min-width: 220px; border-radius: 999px; }
html.nd-veil-lock { overflow: hidden; }
html.nd-veil-lock .nd-veil-pull, html.nd-veil-lock .nd-dock { visibility: hidden; }
@media (prefers-reduced-motion: reduce) {
  .nd-veil-back, .nd-veil-stage { animation: none; }
}
`, shutKey = "nd-scent-veil-shut", _ScentVeil = class _ScentVeil extends LitElement {
  constructor() {
    super(...arguments), this.open = !1, this.stop = () => {
    }, this.layerEl = null, this.wait = 0, this.started = !1, this.onKey = (e) => {
      e.key === "Escape" && this.shut();
    };
  }
  createRenderRoot() {
    return this;
  }
  connectedCallback() {
    super.connectedCallback(), this.classList.add("nd-veil-host"), this.stop = mount(this, "nd-scent-veil", css), this.kick();
  }
  disconnectedCallback() {
    this.stop(), this.layerEl && (render(nothing, this.layerEl), this.layerEl.remove(), this.layerEl = null), window.clearTimeout(this.wait), window.removeEventListener("keydown", this.onKey), document.documentElement.classList.remove("nd-veil-lock"), super.disconnectedCallback();
  }
  kick() {
    this.started || !Object.keys(getConfig(this.config)).length || (this.started = !0, this.arm());
  }
  editing() {
    return document.documentElement.dataset.lpEditing !== "0";
  }
  remembered() {
    try {
      return sessionStorage.getItem(shutKey) === "1";
    } catch {
      return !1;
    }
  }
  arm() {
    const cfg = getConfig(this.config);
    if (!flag(cfg.show)) return;
    if (this.editing()) {
      this.open = !0;
      return;
    }
    if (flag(cfg.once) && this.remembered()) return;
    const wait = Math.max(0, numOf(cfg.delay, 4)) * 1e3;
    this.wait = window.setTimeout(() => {
      this.open = !0;
    }, wait);
  }
  shut() {
    if (this.open = !1, !this.editing())
      try {
        sessionStorage.setItem(shutKey, "1");
      } catch {
      }
  }
  updated(changed) {
    changed.has("config") && this.kick();
    const live = this.open && flag(getConfig(this.config).show);
    document.documentElement.classList.toggle("nd-veil-lock", live), live ? window.addEventListener("keydown", this.onKey) : window.removeEventListener("keydown", this.onKey), this.paint();
  }
  ensureLayer() {
    var _a;
    if ((_a = this.layerEl) != null && _a.isConnected) return this.layerEl;
    const el = document.createElement("div");
    return el.className = "nd-veil-layer", document.body.appendChild(el), this.layerEl = el, el;
  }
  paint() {
    render(this.overlay(), this.ensureLayer());
  }
  render() {
    const cfg = getConfig(this.config), title = localizedString(cfg.title), text = localizedString(cfg.text), image = String(cfg.image || "").trim(), filled = !!(title || text || image || localizedString(cfg.price));
    return flag(cfg.show), html`${filled ? nothing : html`<p class="nd-hint nd-veil-hint">${t({ ar: "أضف نص نافذة العرض من الإعدادات", en: "Add the offer window text in the settings" })}</p>`}`;
  }
  overlay() {
    const cfg = getConfig(this.config), title = localizedString(cfg.title), text = localizedString(cfg.text), image = String(cfg.image || "").trim(), filled = !!(title || text || image || localizedString(cfg.price)), show = flag(cfg.show), badge = localizedString(cfg.badge);
    return !show || !filled ? nothing : html`
      <button type="button" class="nd-veil-pull" aria-label=${t({ ar: "فتح عرض العطر", en: "Open the scent offer" })} @click=${() => {
      this.open = !0;
    }}>
        <span class="nd-veil-drop">${badge}</span>
      </button>
      ${this.open ? html`
        <div class=${`nd-root nd-veil-back ${schemeOf(cfg)}`} @click=${() => this.shut()}>
          <div class="nd-veil-stage" role="dialog" aria-modal="true" aria-label=${title || t({ ar: "عرض", en: "Offer" })} @click=${(e) => e.stopPropagation()}>
            <button type="button" class="nd-veil-x" aria-label=${t({ ar: "إغلاق", en: "Close" })} @click=${() => this.shut()}>×</button>
            ${image ? html`<figure class="nd-veil-gem"><img src=${image} alt=${title} /></figure>` : nothing}
            ${localizedString(cfg.kicker) ? html`<p class="nd-veil-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
            ${title ? html`<h2>${title}</h2>` : nothing}
            ${localizedString(cfg.gift) ? html`<p class="nd-veil-gift">${localizedString(cfg.gift)}</p>` : nothing}
            ${text ? html`<p class="nd-veil-text">${text}</p>` : nothing}
            ${localizedString(cfg.price) || localizedString(cfg.old_price) ? html`<p class="nd-veil-price">${localizedString(cfg.price) ? html`<b>${localizedString(cfg.price)}</b>` : nothing}${localizedString(cfg.old_price) ? html`<s>${localizedString(cfg.old_price)}</s>` : nothing}</p>` : nothing}
            <div @click=${(e) => {
      e.target.closest(".nd-btn") && this.shut();
    }}>${renderCta(cfg.button, String(cfg.url || ""), "light")}</div>
          </div>
        </div>
      ` : nothing}
    `;
  }
};
__name(_ScentVeil, "ScentVeil");
let ScentVeil = _ScentVeil;
__decorateClass([
  property({ type: Object })
], ScentVeil.prototype, "config");
__decorateClass([
  state()
], ScentVeil.prototype, "open");
typeof ScentVeil < "u" && ScentVeil.registerSallaComponent("salla-scent-veil");
export {
  ScentVeil as default
};
