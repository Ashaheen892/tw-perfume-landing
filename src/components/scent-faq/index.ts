import { html, LitElement } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, heading, localDigits, rows } from "../../utils/ui.js";

const css = `
.nd-faq { max-width: 860px; margin-inline: auto; display: grid; gap: 12px; }
.nd-faq details { border-radius: 22px; overflow: hidden; }
.nd-faq summary { list-style: none; display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 16px; padding: 18px 22px; cursor: pointer; font-weight: 600; }
.nd-faq summary::-webkit-details-marker { display: none; }
.nd-faq summary span { font-family: var(--display); color: var(--accent); font-size: 1.1rem; }
.nd-faq summary::after { content: "+"; display: inline-grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--accent) 50%, transparent); color: var(--accent); transition: transform .3s; }
.nd-faq details[open] summary::after { transform: rotate(45deg); }
.nd-faq details p { padding: 0 22px 20px; padding-inline-start: 62px; color: var(--muted); }
`;

export default class ScentFaq extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-scent-faq", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {
    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ q: localizedString(row.q), a: localizedString(row.a) }))
      .filter((row) => row.q);
    return html`<section id="faq" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap">
        ${heading(cfg)}
        ${items.length ? html`<div class="nd-faq">${items.map((row, at) => html`<details class="nd-glass nd-rev" style=${`--i:${at % 4}`} ?open=${at === 0}>
          <summary><span>${localDigits(String(at + 1).padStart(2, "0"))}</span>${row.q}</summary>
          <p>${row.a}</p>
        </details>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
