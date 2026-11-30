import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, linkHref, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, rows } from "../../utils/ui.js";

const css = `
.nd-bp { display: grid; gap: clamp(24px, 4vw, 48px); align-items: center; }
@container (min-width: 880px) { .nd-bp { grid-template-columns: .8fr 1.2fr; } }
.nd-bp-copy .nd-h2 { margin-bottom: 10px; }
.nd-bp-copy p:last-child { color: var(--muted); }
.nd-bp-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
.nd-bp-item { display: grid; gap: 4px; justify-items: center; align-content: center; min-height: 120px; padding: 18px; text-align: center; border-radius: 999px 999px 22px 22px; }
.nd-bp-item img { max-height: 54px; width: auto; object-fit: contain; }
.nd-bp-item b { font-size: .98rem; }
.nd-bp-item small { color: var(--accent); font-size: .74rem; letter-spacing: .08em; }
`;

export default class BottlePartners extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-bottle-partners", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {
    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ name: localizedString(row.name), role: localizedString(row.role), logo: String(row.logo || "").trim(), url: linkHref(row.url) }))
      .filter((row) => row.name || row.logo);
    const inner = (row: (typeof items)[number]) => html`${row.logo ? html`<img src=${row.logo} alt=${row.name} loading="lazy" />` : html`<b>${row.name}</b>`}${row.role ? html`<small>${row.role}</small>` : nothing}`;
    return html`<section id="partners" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap nd-bp">
        <div class="nd-bp-copy nd-rev">
          ${localizedString(cfg.kicker) ? html`<p class="nd-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
          ${localizedString(cfg.title) ? html`<h2 class="nd-h2">${localizedString(cfg.title)}</h2>` : nothing}
          ${localizedString(cfg.text) ? html`<p>${localizedString(cfg.text)}</p>` : nothing}
        </div>
        ${items.length ? html`<div class="nd-bp-list">${items.map((row, at) => row.url
          ? html`<a class="nd-bp-item nd-glass nd-rev" style=${`--i:${at % 6}`} href=${row.url}>${inner(row)}</a>`
          : html`<div class="nd-bp-item nd-glass nd-rev" style=${`--i:${at % 6}`}>${inner(row)}</div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
