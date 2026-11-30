import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { renderCta, schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, heading, rows } from "../../utils/ui.js";

const css = `
.nd-sf-box { display: grid; gap: clamp(22px, 3vw, 36px); padding: clamp(20px, 4vw, 44px); }
@container (min-width: 900px) { .nd-sf-box { grid-template-columns: 1.1fr .9fr; } }
.nd-sf-q { display: grid; gap: 12px; }
.nd-sf-q + .nd-sf-q { margin-top: 22px; }
.nd-sf-q h3 { display: flex; align-items: center; gap: 10px; font-size: 1rem; font-weight: 600; }
.nd-sf-q h3 span { display: inline-grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; background: var(--accent); color: var(--page); font-size: .8rem; }
.nd-sf-opts { display: flex; flex-wrap: wrap; gap: 10px; }
.nd-sf-opts button { min-height: 44px; padding: 8px 18px; border-radius: 999px; border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer; transition: .25s; }
.nd-sf-opts button[aria-pressed="true"] { border-color: var(--accent); background: var(--accent); color: var(--page); }
.nd-sf-result { position: relative; display: grid; align-content: start; gap: 14px; min-height: 100%; padding: 22px; border-radius: 20px; background: var(--card); border: 1px solid var(--line); text-align: center; }
.nd-sf-result figure { width: 140px; aspect-ratio: 1; margin: 0 auto; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 8px color-mix(in srgb, var(--accent) 12%, transparent); }
.nd-sf-result img { width: 100%; height: 100%; object-fit: cover; }
.nd-sf-result small { color: var(--accent); letter-spacing: .2em; font-size: .7rem; }
.nd-sf-result h3 { font-family: var(--display); font-size: 1.7rem; line-height: 1.2; }
.nd-sf-result p { color: var(--muted); }
.nd-sf-wait { display: grid; place-items: center; gap: 10px; min-height: 220px; color: var(--muted); text-align: center; }
.nd-sf-wait i { font-style: normal; font-size: 2rem; color: var(--accent); animation: nd-sf-pulse 2.4s ease-in-out infinite; }
@keyframes nd-sf-pulse { 50% { opacity: .35; transform: scale(.9); } }
`;

type Option = { label: string; tag: string };

export default class ScentFinder extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private picks: string[] = [];
  private stop = () => {};

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-scent-finder", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  private options(cfg: Record<string, any>, key: string): Option[] {
    return rows<Record<string, any>>(cfg, key)
      .map((row) => ({ label: localizedString(row.label), tag: String(row.tag || "").trim().toLowerCase() }))
      .filter((row) => row.label && row.tag);
  }

  private choose(step: number, tag: string) {
    const next = [...this.picks];
    next[step] = tag;
    this.picks = next;
  }

  render() {
    const cfg = getConfig(this.config);
    const questions = [1, 2, 3]
      .map((n) => ({ title: localizedString(cfg[`q${n}`]), options: this.options(cfg, `q${n}_options`) }))
      .filter((q) => q.title && q.options.length);
    const results = rows<Record<string, any>>(cfg, "results")
      .map((row) => ({
        name: localizedString(row.name),
        family: localizedString(row.family),
        text: localizedString(row.text),
        image: String(row.image || "").trim(),
        tags: String(row.tags || "").toLowerCase().split(/[,،\s]+/).filter(Boolean),
        button: row.button,
        url: String(row.url || ""),
      }))
      .filter((row) => row.name);
    const done = questions.length > 0 && questions.every((_, at) => this.picks[at]);
    let best = results[0];
    if (done) {
      let top = -1;
      for (const row of results) {
        const score = this.picks.filter((tag) => row.tags.includes(tag)).length;
        if (score > top) { top = score; best = row; }
      }
    }
    return html`<section id="finder" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap">
        ${heading(cfg)}
        ${questions.length && results.length ? html`<div class="nd-sf-box nd-glass nd-rev">
          <div>
            ${questions.map((q, step) => html`<div class="nd-sf-q">
              <h3><span>${step + 1}</span>${q.title}</h3>
              <div class="nd-sf-opts">${q.options.map((option) => html`<button type="button" aria-pressed=${this.picks[step] === option.tag ? "true" : "false"} @click=${() => this.choose(step, option.tag)}>${option.label}</button>`)}</div>
            </div>`)}
          </div>
          <div class="nd-sf-result" aria-live="polite">
            ${done && best ? html`
              ${best.image ? html`<figure><img src=${best.image} alt=${best.name} loading="lazy" /></figure>` : nothing}
              <small>${localizedString(cfg.result_label) || t({ ar: "عطرك", en: "Your scent" })}</small>
              <h3>${best.name}</h3>
              ${best.family ? html`<p><b>${best.family}</b></p>` : nothing}
              ${best.text ? html`<p>${best.text}</p>` : nothing}
              <div>${renderCta(best.button, best.url)}</div>`
            : html`<div class="nd-sf-wait"><i aria-hidden="true">✦</i><p>${localizedString(cfg.waiting) || t({ ar: "أجب عن الأسئلة لتظهر النتيجة", en: "Answer the questions to see your match" })}</p></div>`}
          </div>
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
