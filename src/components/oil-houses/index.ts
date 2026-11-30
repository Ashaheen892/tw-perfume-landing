import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, linkHref, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, heading, rows } from "../../utils/ui.js";

const css = `
.nd-oh { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 26px 18px; }
.nd-oh-item { display: grid; justify-items: center; gap: 10px; text-align: center; }
.nd-oh-item figure { position: relative; width: min(132px, 100%); aspect-ratio: 1; border-radius: 50% 50% 50% 8px; overflow: hidden; background: var(--soft); box-shadow: 0 18px 30px -22px var(--glow); transition: border-radius .5s; }
.nd-oh-item:hover figure { border-radius: 50%; }
.nd-oh-item img { width: 100%; height: 100%; object-fit: cover; }
.nd-oh-item figure span { display: grid; place-items: center; height: 100%; font-family: var(--display); font-size: 2rem; color: var(--accent); }
.nd-oh-item b { font-size: .98rem; }
.nd-oh-item small { color: var(--muted); font-size: .78rem; }
`;

export default class OilHouses extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-oil-houses", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {
    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ name: localizedString(row.name), note: localizedString(row.note), logo: String(row.logo || "").trim(), url: linkHref(row.url) }))
      .filter((row) => row.name || row.logo);
    const card = (row: (typeof items)[number]) => html`<figure>${row.logo ? html`<img src=${row.logo} alt=${row.name} loading="lazy" />` : html`<span aria-hidden="true">${row.name.slice(0, 1)}</span>`}</figure>
      ${row.name ? html`<b>${row.name}</b>` : nothing}${row.note ? html`<small>${row.note}</small>` : nothing}`;
    return html`<section id="brands" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="nd-oh">${items.map((row, at) => row.url
          ? html`<a class="nd-oh-item nd-rev" style=${`--i:${at % 6}`} href=${row.url}>${card(row)}</a>`
          : html`<div class="nd-oh-item nd-rev" style=${`--i:${at % 6}`}>${card(row)}</div>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
