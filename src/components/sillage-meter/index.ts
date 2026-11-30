import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { flag, getConfig, localizedString } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, heading, localDigits, numOf, rows } from "../../utils/ui.js";

const css = `
.nd-sm-grid { display: grid; gap: clamp(28px, 4vw, 56px); align-items: center; }
@container (min-width: 880px) { .nd-sm-grid { grid-template-columns: .9fr 1.1fr; } }
.nd-sm-photo { position: relative; aspect-ratio: 4/5; border-radius: 200px 200px 24px 24px; overflow: hidden; }
.nd-sm-photo img, .nd-sm-photo .nd-ph { width: 100%; height: 100%; object-fit: cover; }
.nd-sm-photo figcaption { position: absolute; inset-inline: 16px; bottom: 16px; padding: 12px 16px; font-size: .84rem; }
.nd-sm-gauges { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 18px; }
.nd-sm-gauge { display: grid; justify-items: center; gap: 8px; padding: 18px 10px; text-align: center; }
.nd-sm-gauge svg { width: 112px; height: 112px; transform: rotate(-90deg); }
.nd-sm-gauge circle { fill: none; stroke-width: 7; }
.nd-sm-gauge .bg { stroke: var(--soft); }
.nd-sm-gauge .fg { stroke: url(#nd-sm-grad); stroke-linecap: round; stroke-dasharray: 289; stroke-dashoffset: 289; transition: stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1); }
.nd-sm-gauge.on .fg { stroke-dashoffset: var(--off); }
.nd-sm-ring { position: relative; display: grid; place-items: center; }
.nd-sm-ring b { position: absolute; font-family: var(--display); font-size: 1.35rem; }
.nd-sm-gauge h3 { font-size: .95rem; font-weight: 600; }
.nd-sm-gauge p { color: var(--muted); font-size: .8rem; }
.nd-sm-seasons { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 22px; }
.nd-sm-seasons li { padding: 8px 16px; border-radius: 999px; border: 1px solid var(--line); font-size: .84rem; color: var(--muted); }
.nd-sm-seasons li.on { border-color: var(--accent); color: var(--ink); background: color-mix(in srgb, var(--accent) 12%, transparent); }
.nd-sm-seasons li.on::before { content: "✓ "; color: var(--accent); }
`;

export default class SillageMeter extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private on = false;
  private stop = () => {};
  private io?: IntersectionObserver;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-sillage-meter", css);
  }

  disconnectedCallback() {
    this.stop();
    this.io?.disconnect();
    super.disconnectedCallback();
  }

  protected firstUpdated() {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      this.on = true;
      return;
    }
    this.io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      this.on = true;
      this.io?.disconnect();
    }, { threshold: 0.3 });
    this.io.observe(this);
  }

  render() {
    const cfg = getConfig(this.config);
    const gauges = rows<Record<string, any>>(cfg, "gauges")
      .map((row) => ({ label: localizedString(row.label), value: localizedString(row.value), caption: localizedString(row.caption), level: Math.min(100, Math.max(0, numOf(row.level, 0))) }))
      .filter((row) => row.label);
    const seasons = rows<Record<string, any>>(cfg, "seasons")
      .map((row) => ({ label: localizedString(row.label), on: flag(row.on) }))
      .filter((row) => row.label);
    const image = String(cfg.image || "").trim();
    return html`<section id="sillage" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><linearGradient id="nd-sm-grad" x1="0" x2="1"><stop offset="0" stop-color="var(--accent)" /><stop offset="1" stop-color="var(--accent-2)" /></linearGradient></defs></svg>
      <div class="nd-wrap nd-sm-grid">
        <figure class="nd-sm-photo nd-rev">
          ${image ? html`<img src=${image} alt=${localizedString(cfg.title)} loading="lazy" />` : html`<span class="nd-ph"></span>`}
          ${localizedString(cfg.caption) ? html`<figcaption class="nd-glass">${localizedString(cfg.caption)}</figcaption>` : nothing}
        </figure>
        <div>
          ${heading(cfg, "is-start")}
          ${gauges.length ? html`<div class="nd-sm-gauges">${gauges.map((g, at) => html`<article class="nd-sm-gauge nd-glass nd-rev ${this.on ? "on" : ""}" style=${`--i:${at};--off:${289 - (289 * g.level) / 100}`}>
            <div class="nd-sm-ring"><svg viewBox="0 0 112 112" aria-hidden="true"><circle class="bg" cx="56" cy="56" r="46" /><circle class="fg" cx="56" cy="56" r="46" /></svg><b>${localDigits(g.value)}</b></div>
            <h3>${g.label}</h3>
            ${g.caption ? html`<p>${g.caption}</p>` : nothing}
          </article>`)}</div>` : emptyCopy()}
          ${seasons.length ? html`<ul class="nd-sm-seasons">${seasons.map((s) => html`<li class=${s.on ? "on" : ""}>${s.label}</li>`)}</ul>` : nothing}
        </div>
      </div>
    </section>`;
  }
}
