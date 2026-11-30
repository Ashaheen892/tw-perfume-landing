import { html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { contactActions } from "../../utils/contact.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy } from "../../utils/ui.js";

const css = `
.nd-call { position: relative; overflow: hidden; display: grid; gap: 26px; align-items: center; padding: clamp(28px, 5vw, 56px); }
@container (min-width: 880px) { .nd-call { grid-template-columns: 1fr auto; } }
.nd-call::after { content: ""; position: absolute; width: 240px; aspect-ratio: 1; inset-inline-end: -60px; top: -80px; border-radius: 50%; background: radial-gradient(closest-side, var(--glow), transparent); pointer-events: none; }
.nd-call .nd-h2 { margin-bottom: 8px; }
.nd-call-text { color: var(--muted); }
.nd-call-hours { margin-top: 10px; font-size: .82rem; color: var(--accent); }
.nd-call-acts { position: relative; z-index: 1; display: grid; gap: 10px; min-width: min(100%, 300px); }
.nd-call-acts a { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: 3.2rem; padding: 10px 22px; border-radius: 999px; border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent); transition: .3s; }
.nd-call-acts a:hover { background: var(--accent); color: var(--page); border-color: var(--accent); }
.nd-call-acts small { color: var(--accent); font-size: .74rem; letter-spacing: .14em; }
.nd-call-acts a:hover small { color: inherit; }
.nd-call-acts b { overflow-wrap: anywhere; }
`;

export default class ScentCall extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-scent-call", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {
    const cfg = getConfig(this.config);
    const actions = contactActions(cfg);
    return html`<section id="contact" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)} aria-label=${localizedString(cfg.title) || t({ ar: "تواصل", en: "Contact" })}>
      <div class="nd-wrap">
        <div class="nd-call nd-glass nd-rev">
          <div>
            ${localizedString(cfg.kicker) ? html`<p class="nd-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
            ${localizedString(cfg.title) ? html`<h2 class="nd-h2">${localizedString(cfg.title)}</h2>` : nothing}
            ${localizedString(cfg.text) ? html`<p class="nd-call-text">${localizedString(cfg.text)}</p>` : nothing}
            ${localizedString(cfg.hours) ? html`<p class="nd-call-hours">${localizedString(cfg.hours)}</p>` : nothing}
          </div>
          ${actions.length ? html`<div class="nd-call-acts">${actions.map((item) => html`<a href=${item.href} target=${item.kind === "wa" ? "_blank" : "_self"} rel="noopener"><small>${item.kicker}</small><b>${item.value}</b></a>`)}</div>` : emptyCopy()}
        </div>
      </div>
    </section>`;
  }
}
