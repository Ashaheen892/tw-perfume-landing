import { html, LitElement, nothing, render } from "lit";
import { property, state } from "lit/decorators.js";
import { flag, getConfig, localizedString, t } from "../../utils/config.js";
import { renderCta, schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { numOf } from "../../utils/ui.js";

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
`;

const shutKey = "nd-scent-veil-shut";

export default class ScentVeil extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private open = false;
  private stop = () => {};
  private layerEl: HTMLElement | null = null;
  private wait = 0;
  private started = false;
  private onKey = (e: KeyboardEvent) => { if (e.key === "Escape") this.shut(); };

  protected createRenderRoot() { return this; }

  connectedCallback() {
    super.connectedCallback();
    this.classList.add("nd-veil-host");
    this.stop = mount(this, "nd-scent-veil", css);
    this.kick();
  }

  disconnectedCallback() {
    this.stop();
    if (this.layerEl) { render(nothing, this.layerEl); this.layerEl.remove(); this.layerEl = null; }
    window.clearTimeout(this.wait);
    window.removeEventListener("keydown", this.onKey);
    document.documentElement.classList.remove("nd-veil-lock");
    super.disconnectedCallback();
  }

  private kick() {
    if (this.started || !Object.keys(getConfig(this.config)).length) return;
    this.started = true;
    this.arm();
  }

  private editing() { return document.documentElement.dataset.lpEditing !== "0"; }

  private remembered() {
    try { return sessionStorage.getItem(shutKey) === "1"; } catch { return false; }
  }

  private arm() {
    const cfg = getConfig(this.config);
    if (!flag(cfg.show)) return;
    if (this.editing()) { this.open = true; return; }
    if (flag(cfg.once) && this.remembered()) return;
    const wait = Math.max(0, numOf(cfg.delay, 4)) * 1000;
    this.wait = window.setTimeout(() => { this.open = true; }, wait);
  }

  private shut() {
    this.open = false;
    if (!this.editing()) {
      try { sessionStorage.setItem(shutKey, "1"); } catch { /* private mode */ }
    }
  }

  updated(changed: Map<string, unknown>) {
    if (changed.has("config")) this.kick();
    const live = this.open && flag(getConfig(this.config).show);
    document.documentElement.classList.toggle("nd-veil-lock", live);
    if (live) window.addEventListener("keydown", this.onKey);
    else window.removeEventListener("keydown", this.onKey);
    this.paint();
  }

  private ensureLayer() {
    if (this.layerEl?.isConnected) return this.layerEl;
    const el = document.createElement("div");
    el.className = "nd-veil-layer";
    document.body.appendChild(el);
    this.layerEl = el;
    return el;
  }

  private paint() { render(this.overlay(), this.ensureLayer()); }

  render() {
    const cfg = getConfig(this.config);
    const title = localizedString(cfg.title);
    const text = localizedString(cfg.text);
    const image = String(cfg.image || "").trim();
    const filled = Boolean(title || text || image || localizedString(cfg.price));
    const show = flag(cfg.show);
    return html`${!filled ? html`<p class="nd-hint nd-veil-hint">${t({ ar: "أضف نص نافذة العرض من الإعدادات", en: "Add the offer window text in the settings" })}</p>` : nothing}`;
  }

  private overlay() {
    const cfg = getConfig(this.config);
    const title = localizedString(cfg.title);
    const text = localizedString(cfg.text);
    const image = String(cfg.image || "").trim();
    const filled = Boolean(title || text || image || localizedString(cfg.price));
    const show = flag(cfg.show);
    const badge = localizedString(cfg.badge);
    if (!show || !filled) return nothing;
    return html`
      <button type="button" class="nd-veil-pull" aria-label=${t({ ar: "فتح عرض العطر", en: "Open the scent offer" })} @click=${() => { this.open = true; }}>
        <span class="nd-veil-drop">${badge}</span>
      </button>
      ${this.open ? html`
        <div class=${`nd-root nd-veil-back ${schemeOf(cfg)}`} @click=${() => this.shut()}>
          <div class="nd-veil-stage" role="dialog" aria-modal="true" aria-label=${title || t({ ar: "عرض", en: "Offer" })} @click=${(e: Event) => e.stopPropagation()}>
            <button type="button" class="nd-veil-x" aria-label=${t({ ar: "إغلاق", en: "Close" })} @click=${() => this.shut()}>×</button>
            ${image ? html`<figure class="nd-veil-gem"><img src=${image} alt=${title} /></figure>` : nothing}
            ${localizedString(cfg.kicker) ? html`<p class="nd-veil-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
            ${title ? html`<h2>${title}</h2>` : nothing}
            ${localizedString(cfg.gift) ? html`<p class="nd-veil-gift">${localizedString(cfg.gift)}</p>` : nothing}
            ${text ? html`<p class="nd-veil-text">${text}</p>` : nothing}
            ${localizedString(cfg.price) || localizedString(cfg.old_price) ? html`<p class="nd-veil-price">${localizedString(cfg.price) ? html`<b>${localizedString(cfg.price)}</b>` : nothing}${localizedString(cfg.old_price) ? html`<s>${localizedString(cfg.old_price)}</s>` : nothing}</p>` : nothing}
            <div @click=${(e: Event) => { if ((e.target as HTMLElement).closest(".nd-btn")) this.shut(); }}>${renderCta(cfg.button, String(cfg.url || ""), "light")}</div>
          </div>
        </div>
      ` : nothing}
    `;
  }
}
