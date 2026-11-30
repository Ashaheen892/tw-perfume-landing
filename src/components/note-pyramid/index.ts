import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, heading, linesOf, numOf, rows } from "../../utils/ui.js";

const css = `
.nd-np-grid { display: grid; gap: clamp(28px, 4vw, 56px); align-items: center; }
@container (min-width: 880px) { .nd-np-grid { grid-template-columns: .95fr 1.05fr; } }
.nd-np-tiers { display: grid; gap: 12px; justify-items: center; }
.nd-np-tier { width: var(--w); min-height: 88px; display: grid; place-items: center; gap: 2px; padding: 14px 18px; border: 1px solid var(--line); border-radius: 18px; background: var(--card); color: var(--ink); cursor: pointer; text-align: center; transition: .35s; }
.nd-np-tier small { color: var(--muted); font-size: .72rem; letter-spacing: .2em; }
.nd-np-tier b { font-family: var(--display); font-size: 1.2rem; }
.nd-np-tier[aria-selected="true"] { border-color: var(--accent); background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 16%, var(--card)), var(--card)); box-shadow: 0 18px 40px -26px var(--glow); }
.nd-np-panel { padding: clamp(22px, 3vw, 34px); display: grid; gap: 18px; }
.nd-np-top { display: flex; align-items: center; gap: 18px; }
.nd-np-top figure { flex: none; width: 92px; aspect-ratio: 1; border-radius: 50%; overflow: hidden; border: 2px solid color-mix(in srgb, var(--accent) 50%, transparent); }
.nd-np-top img { width: 100%; height: 100%; object-fit: cover; }
.nd-np-top h3 { font-family: var(--display); font-size: 1.6rem; line-height: 1.2; }
.nd-np-top p { color: var(--accent); font-size: .85rem; }
.nd-np-notes { display: flex; flex-wrap: wrap; gap: 8px; }
.nd-np-notes li { padding: 6px 14px; border-radius: 999px; border: 1px solid var(--line); font-size: .85rem; }
.nd-np-day { position: relative; height: 6px; border-radius: 6px; background: var(--soft); overflow: hidden; }
.nd-np-day span { position: absolute; inset-block: 0; inset-inline-start: var(--from); width: var(--span); border-radius: 6px; background: linear-gradient(90deg, var(--accent), var(--accent-2)); transition: .5s; }
.nd-np-hours { display: flex; justify-content: space-between; color: var(--muted); font-size: .72rem; }
.nd-np-panel > p { color: var(--muted); }
`;

export default class NotePyramid extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private active = 0;
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-note-pyramid", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {
    const cfg = getConfig(this.config);
    const tiers = rows<Record<string, any>>(cfg, "tiers")
      .map((row) => ({
        layer: localizedString(row.layer),
        name: localizedString(row.name),
        when: localizedString(row.when),
        notes: linesOf(row.notes),
        text: localizedString(row.text),
        image: String(row.image || "").trim(),
        from: Math.min(100, Math.max(0, numOf(row.from, 0))),
        to: Math.min(100, Math.max(0, numOf(row.to, 100))),
      }))
      .filter((row) => row.name);
    const index = Math.min(this.active, Math.max(0, tiers.length - 1));
    const tier = tiers[index];
    return html`<section id="notes" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap">
        ${heading(cfg)}
        ${tier ? html`<div class="nd-np-grid">
          <div class="nd-np-tiers nd-rev" role="tablist" aria-label=${localizedString(cfg.title) || t({ ar: "طبقات العطر", en: "Scent layers" })}>
            ${tiers.map((row, at) => html`<button type="button" role="tab" class="nd-np-tier" style=${`--w:${56 + at * (44 / Math.max(1, tiers.length - 1))}%`} aria-selected=${at === index ? "true" : "false"} @click=${() => { this.active = at; }}>
              <small>${row.layer}</small><b>${row.name}</b>
            </button>`)}
          </div>
          <div class="nd-np-panel nd-glass nd-rev" style="--i:1" role="tabpanel">
            <div class="nd-np-top">
              ${tier.image ? html`<figure><img src=${tier.image} alt=${tier.name} loading="lazy" /></figure>` : nothing}
              <div><h3>${tier.name}</h3>${tier.when ? html`<p>${tier.when}</p>` : nothing}</div>
            </div>
            ${tier.notes.length ? html`<ul class="nd-np-notes">${tier.notes.map((note) => html`<li>${note}</li>`)}</ul>` : nothing}
            ${tier.text ? html`<p>${tier.text}</p>` : nothing}
            <div class="nd-np-day" aria-hidden="true"><span style=${`--from:${tier.from}%;--span:${Math.max(4, tier.to - tier.from)}%`}></span></div>
            <div class="nd-np-hours" aria-hidden="true"><span>${localizedString(cfg.day_start)}</span><span>${localizedString(cfg.day_end)}</span></div>
          </div>
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
