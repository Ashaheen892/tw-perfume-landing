import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, heading, localDigits, numOf, rows } from "../../utils/ui.js";

const css = `
.nd-sn-filter { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 26px; }
.nd-sn-filter button { min-height: 40px; padding: 6px 16px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--ink-soft); cursor: pointer; }
.nd-sn-filter button[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--page); }
.nd-sn-grid { columns: 1; column-gap: 18px; }
@container (min-width: 700px) { .nd-sn-grid { columns: 2; } }
@container (min-width: 1040px) { .nd-sn-grid { columns: 3; } }
.nd-sn-card { break-inside: avoid; display: grid; gap: 12px; margin-bottom: 18px; padding: 22px; }
.nd-sn-stars { color: var(--accent); letter-spacing: .12em; }
.nd-sn-card blockquote { margin: 0; font-size: 1rem; line-height: 1.8; }
.nd-sn-card footer { display: flex; align-items: center; gap: 12px; }
.nd-sn-card footer span { display: inline-grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: #fff; font-weight: 700; }
.nd-sn-card footer b { display: block; }
.nd-sn-card footer small { color: var(--muted); }
.nd-sn-note { justify-self: start; padding: 4px 12px; border-radius: 999px; font-size: .74rem; background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--accent); }
.nd-sn-sum { display: flex; justify-content: center; align-items: baseline; gap: 10px; margin-top: 10px; color: var(--muted); }
.nd-sn-sum b { font-family: var(--display); font-size: 2.4rem; color: var(--ink); }
`;

export default class SkinNotes extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private note = "";
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-skin-notes", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  render() {
    const cfg = getConfig(this.config);
    const items = rows<Record<string, any>>(cfg, "items")
      .map((row) => ({ name: localizedString(row.name), city: localizedString(row.city), text: localizedString(row.text), note: localizedString(row.note), stars: Math.min(5, Math.max(1, numOf(row.stars, 5))) }))
      .filter((row) => row.text);
    const notes = [...new Set(items.map((row) => row.note).filter(Boolean))];
    const shown = this.note ? items.filter((row) => row.note === this.note) : items;
    const score = localizedString(cfg.score);
    return html`<section id="reviews" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap">
        ${heading(cfg)}
        ${score ? html`<p class="nd-sn-sum"><b>${localDigits(score)}</b>${localizedString(cfg.score_label)}</p>` : nothing}
        ${notes.length > 1 ? html`<div class="nd-sn-filter" role="group" aria-label=${t({ ar: "تصفية حسب النفحة", en: "Filter by note" })}>
          <button type="button" aria-pressed=${this.note ? "false" : "true"} @click=${() => { this.note = ""; }}>${t({ ar: "الكل", en: "All" })}</button>
          ${notes.map((note) => html`<button type="button" aria-pressed=${this.note === note ? "true" : "false"} @click=${() => { this.note = note; }}>${note}</button>`)}
        </div>` : nothing}
        ${shown.length ? html`<div class="nd-sn-grid">${shown.map((row, at) => html`<article class="nd-sn-card nd-glass nd-rev" style=${`--i:${at % 3}`}>
          <span class="nd-sn-stars" aria-label=${`${row.stars}/5`}>${"★".repeat(row.stars)}${"☆".repeat(5 - row.stars)}</span>
          <blockquote>${row.text}</blockquote>
          ${row.note ? html`<span class="nd-sn-note">${t({ ar: "لاحظ", en: "Noticed" })}: ${row.note}</span>` : nothing}
          <footer><span aria-hidden="true">${row.name.slice(0, 1)}</span><div><b>${row.name}</b>${row.city ? html`<small>${row.city}</small>` : nothing}</div></footer>
        </article>`)}</div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
