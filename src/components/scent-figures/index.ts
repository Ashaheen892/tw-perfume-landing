import { html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { flag, getConfig, localizedString } from "../../utils/config.js";
import { countUp } from "../../utils/count.js";
import { schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, heading, rows } from "../../utils/ui.js";

const css = `
.nd-fig { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 18px; }
.nd-fig-item { position: relative; display: grid; justify-items: center; align-content: center; gap: 6px; aspect-ratio: 1; max-width: 220px; width: 100%; margin-inline: auto; border-radius: 50%; text-align: center; padding: 18px; }
.nd-fig-item::before { content: ""; position: absolute; inset: -7px; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent); }
.nd-fig-item b { font-family: var(--display); font-size: clamp(1.9rem, 4vw, 2.7rem); line-height: 1; background: linear-gradient(120deg, var(--accent), var(--accent-2)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.nd-fig-item span { color: var(--muted); font-size: .86rem; max-width: 14ch; }
`;

export default class ScentFigures extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};
  private stopCount = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-scent-figures", css);
  }

  disconnectedCallback() {
    this.stop();
    this.stopCount();
    super.disconnectedCallback();
  }

  protected updated() {
    const cfg = getConfig(this.config);
    if (cfg.count_up !== undefined && cfg.count_up !== "" && !flag(cfg.count_up)) return;
    this.stopCount();
    this.stopCount = countUp(this, ".nd-fig-item b");
  }

  render() {
    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ value: localizedString(row.value), label: localizedString(row.label) }))
      .filter((row) => row.value);
    return html`<section id="stats" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="nd-fig">${items.map((row, at) => html`<article class="nd-fig-item nd-glass nd-rev" style=${`--i:${at}`}><b .textContent=${row.value}></b><span>${row.label}</span></article>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
