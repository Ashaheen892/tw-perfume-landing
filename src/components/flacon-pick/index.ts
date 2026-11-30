import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { flag, getConfig, localizedString, t } from "../../utils/config.js";
import { renderCta, schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, linesOf, localDigits, numOf, priceText, rows } from "../../utils/ui.js";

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
`;

export default class FlaconPick extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private size = -1;
  @state() private shot = 0;
  @state() private wrap = false;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-flacon-pick", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {
    const cfg = getConfig(this.config);
    const photos = rows<Record<string, any>>(cfg, "photos").map((row) => String(row.image || "").trim()).filter(Boolean);
    const sizes = rows<Record<string, any>>(cfg, "sizes")
      .map((row) => ({ label: localizedString(row.label), ml: numOf(row.ml), price: numOf(row.price), old: numOf(row.old_price) }))
      .filter((row) => row.label && row.price > 0);
    const start = Math.max(0, Math.min(sizes.length - 1, numOf(cfg.default_size, sizes.length) - 1));
    const pick = sizes[this.size < 0 ? start : Math.min(this.size, Math.max(0, sizes.length - 1))];
    const wrapPrice = numOf(cfg.wrap_price);
    const wrapOn = flag(cfg.show_wrap) && Boolean(localizedString(cfg.wrap_label));
    const total = pick ? pick.price + (this.wrap && wrapOn ? wrapPrice : 0) : 0;
    const perks = linesOf(cfg.perks);
    const main = photos[Math.min(this.shot, Math.max(0, photos.length - 1))] || "";
    const title = localizedString(cfg.title);
    return html`<section id="product" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap nd-fp-grid">
        <div class="nd-fp-gallery nd-rev">
          <figure class="nd-fp-main">${main ? html`<img src=${main} alt=${title} />` : html`<span class="nd-ph"></span>`}</figure>
          ${photos.length > 1 ? html`<div class="nd-fp-thumbs">${photos.map((src, at) => html`<button type="button" aria-pressed=${at === this.shot ? "true" : "false"} aria-label=${`${title} ${at + 1}`} @click=${() => { this.shot = at; }}><img src=${src} alt="" loading="lazy" /></button>`)}</div>` : nothing}
        </div>
        <div class="nd-fp-info nd-rev" style="--i:1">
          ${localizedString(cfg.kicker) ? html`<p class="nd-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
          ${title ? html`<h2>${title}</h2>` : nothing}
          ${localizedString(cfg.rating) ? html`<p class="nd-fp-rate"><b aria-hidden="true">★★★★★</b>${localDigits(localizedString(cfg.rating))}</p>` : nothing}
          ${localizedString(cfg.text) ? html`<p class="nd-fp-desc">${localizedString(cfg.text)}</p>` : nothing}
          ${sizes.length ? html`
            <p class="nd-fp-label">${localizedString(cfg.size_title) || t({ ar: "الحجم", en: "Size" })}</p>
            <div class="nd-fp-sizes">${sizes.map((row, at) => html`<button type="button" class="nd-fp-size" aria-pressed=${row === pick ? "true" : "false"} @click=${() => { this.size = at; }}>
              <b>${localDigits(row.label)}</b>
              <span>${priceText(row.price)}</span>
              ${row.ml > 0 ? html`<small>${priceText((row.price / row.ml) * 10)} / ${localDigits(10)} ${t({ ar: "مل", en: "ml" })}</small>` : nothing}
            </button>`)}</div>` : emptyCopy()}
          ${wrapOn ? html`<div class="nd-fp-wrap"><label><input type="checkbox" .checked=${this.wrap} @change=${(e: Event) => { this.wrap = (e.target as HTMLInputElement).checked; }} />${localizedString(cfg.wrap_label)}</label><span>${wrapPrice > 0 ? `+ ${priceText(wrapPrice)}` : t({ ar: "مجاناً", en: "Free" })}</span></div>` : nothing}
          ${pick ? html`<div class="nd-fp-total"><span>${t({ ar: "الإجمالي", en: "Total" })}</span><div><b>${priceText(total)}</b>${pick.old > pick.price ? html`<s>${priceText(pick.old)}</s>` : nothing}</div></div>` : nothing}
          <div class="nd-fp-buy">${renderCta(cfg.button, String(cfg.url || ""))}</div>
          ${perks.length ? html`<ul class="nd-fp-perks">${perks.map((line) => html`<li>${line}</li>`)}</ul>` : nothing}
        </div>
      </div>
    </section>`;
  }
}
