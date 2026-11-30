import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { renderCta, schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { localDigits, rows } from "../../utils/ui.js";

const css = `
.nd-fh { position: relative; overflow: hidden; padding-block: clamp(48px, 7vw, 96px); }
.nd-fh::before { content: ""; position: absolute; inset: -20% -10% auto auto; width: 60%; aspect-ratio: 1; background: radial-gradient(closest-side, var(--glow), transparent); pointer-events: none; }
.nd-fh-grid { position: relative; display: grid; gap: clamp(32px, 5vw, 64px); align-items: center; }
@container (min-width: 860px) { .nd-fh-grid { grid-template-columns: 1.05fr .95fr; } }
.nd-fh-title { font-family: var(--display); font-weight: 700; font-size: clamp(2.3rem, 6vw, 4.6rem); line-height: 1.08; margin: 6px 0 18px; }
.nd-fh-title em { font-style: normal; background: linear-gradient(110deg, var(--accent), var(--accent-2)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.nd-fh-text { color: var(--muted); max-width: 48ch; font-size: 1.02rem; }
.nd-fh-price { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px 14px; margin: 26px 0; }
.nd-fh-price b { font-size: clamp(1.6rem, 3vw, 2.2rem); font-weight: 700; color: var(--ink); }
.nd-fh-price s { color: var(--muted); }
.nd-fh-price span { padding: 4px 12px; border-radius: 999px; font-size: .76rem; background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--accent); }
.nd-fh-cta { display: flex; flex-wrap: wrap; gap: 12px; }
.nd-fh-chips { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-top: 26px; color: var(--ink-soft); font-size: .84rem; }
.nd-fh-chips li { display: inline-flex; align-items: center; gap: 8px; }
.nd-fh-chips li::before { content: "✦"; color: var(--accent); font-size: .7rem; }
.nd-fh-stage { position: relative; width: min(100%, 470px); aspect-ratio: 1; margin-inline: auto; display: grid; place-items: center; }
.nd-fh-ring { position: absolute; inset: 4%; border-radius: 50%; border: 1px dashed color-mix(in srgb, var(--accent) 55%, transparent); animation: nd-fh-spin 40s linear infinite; }
.nd-fh-halo { position: absolute; inset: 14%; border-radius: 50%; background: radial-gradient(circle at 50% 40%, var(--card), var(--soft) 70%); box-shadow: 0 0 0 10px color-mix(in srgb, var(--accent) 8%, transparent), 0 40px 80px -40px var(--glow); }
.nd-fh-shot { position: relative; width: 64%; aspect-ratio: 4/5; border-radius: 48% 48% 24px 24px / 36% 36% 24px 24px; overflow: hidden; animation: nd-fh-float 7s ease-in-out infinite; box-shadow: 0 30px 60px -30px rgba(0,0,0,.45); }
.nd-fh-shot img, .nd-fh-shot .nd-ph { width: 100%; height: 100%; object-fit: cover; }
.nd-fh-note { position: absolute; display: grid; gap: 2px; padding: 10px 16px; font-size: .78rem; line-height: 1.3; text-align: start; }
.nd-fh-note small { color: var(--accent); letter-spacing: .14em; font-size: .64rem; }
.nd-fh-note:nth-of-type(1) { top: 10%; inset-inline-start: 0; }
.nd-fh-note:nth-of-type(2) { top: 46%; inset-inline-end: -2%; }
.nd-fh-note:nth-of-type(3) { bottom: 6%; inset-inline-start: 8%; }
@keyframes nd-fh-spin { to { transform: rotate(360deg); } }
@keyframes nd-fh-float { 50% { transform: translateY(-12px); } }
@container (max-width: 520px) { .nd-fh-note { font-size: .7rem; padding: 8px 12px; } }
`;

export default class FlaconHero extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-flacon-hero", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {
    const cfg = getConfig(this.config);
    const title = localizedString(cfg.title);
    const accent = localizedString(cfg.title_accent);
    const price = localizedString(cfg.price);
    const old = localizedString(cfg.old_price);
    const badge = localizedString(cfg.badge);
    const chips = rows<Record<string, any>>(cfg, "chips").map((row) => localizedString(row.text)).filter(Boolean);
    const notes = rows<Record<string, any>>(cfg, "notes")
      .map((row) => ({ layer: localizedString(row.layer), name: localizedString(row.name) }))
      .filter((row) => row.name)
      .slice(0, 3);
    const image = String(cfg.image || "").trim();
    return html`<section id="hero" class=${`nd-root nd-fh ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap nd-fh-grid">
        <div class="nd-rev">
          ${localizedString(cfg.kicker) ? html`<p class="nd-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
          ${title || accent ? html`<h1 class="nd-fh-title">${title} ${accent ? html`<em>${accent}</em>` : nothing}</h1>` : nothing}
          ${localizedString(cfg.text) ? html`<p class="nd-fh-text">${localizedString(cfg.text)}</p>` : nothing}
          ${price ? html`<div class="nd-fh-price"><b>${localDigits(price)}</b>${old ? html`<s>${localDigits(old)}</s>` : nothing}${badge ? html`<span>${badge}</span>` : nothing}</div>` : nothing}
          <div class="nd-fh-cta">
            ${renderCta(cfg.primary_label, String(cfg.primary_url || ""))}
            ${renderCta(cfg.secondary_label, String(cfg.secondary_url || "#notes"), "ghost")}
          </div>
          ${chips.length ? html`<ul class="nd-fh-chips">${chips.map((chip) => html`<li>${chip}</li>`)}</ul>` : nothing}
        </div>
        <div class="nd-fh-stage nd-rev" style="--i:2">
          <span class="nd-fh-ring" aria-hidden="true"></span>
          <span class="nd-fh-halo" aria-hidden="true"></span>
          <figure class="nd-fh-shot">${image ? html`<img src=${image} alt=${localizedString(cfg.image_alt) || title} />` : html`<span class="nd-ph"></span>`}</figure>
          ${notes.map((note) => html`<p class="nd-fh-note nd-glass"><small>${note.layer}</small>${note.name}</p>`)}
        </div>
      </div>
    </section>`;
  }
}
