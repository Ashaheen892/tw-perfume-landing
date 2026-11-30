import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { endOf, partsOf } from "../../utils/clock.js";
import { renderCta, schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { arDigits, localDigits, numOf } from "../../utils/ui.js";

const css = `
.nd-dc { position: relative; overflow: hidden; padding: clamp(28px, 5vw, 60px); border-radius: 32px; background: radial-gradient(120% 140% at 100% 0, color-mix(in srgb, var(--accent-2) 40%, transparent), transparent 60%), linear-gradient(150deg, #1d1424, #0e0a12); color: #f4ece0; }
.nd-dc-grid { position: relative; display: grid; gap: 28px; align-items: center; }
@container (min-width: 880px) { .nd-dc-grid { grid-template-columns: 1.1fr .9fr; } }
.nd-dc .nd-kicker { color: #d9b36c; }
.nd-dc h2 { font-family: var(--display); font-size: clamp(1.9rem, 4.4vw, 3.2rem); line-height: 1.15; }
.nd-dc-gift { display: inline-flex; align-items: center; gap: 10px; margin: 14px 0 0; padding: 8px 16px; border-radius: 999px; border: 1px dashed rgba(217,179,108,.6); color: #f4ece0; }
.nd-dc-gift::before { content: "🎁"; }
.nd-dc-text { color: rgba(244,236,224,.7); margin-top: 12px; }
.nd-dc-time { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.nd-dc-time div { display: grid; justify-items: center; gap: 4px; padding: 16px 6px; border-radius: 20px; background: rgba(255,255,255,.06); border: 1px solid rgba(217,179,108,.25); }
.nd-dc-time b { font-size: clamp(1.6rem, 3.6vw, 2.4rem); font-weight: 700; color: #d9b36c; line-height: 1; }
.nd-dc-time small { font-size: .72rem; color: rgba(244,236,224,.7); }
.nd-dc-stock { margin-top: 20px; }
.nd-dc-stock p { display: flex; justify-content: space-between; font-size: .84rem; margin-bottom: 8px; }
.nd-dc-bar { height: 8px; border-radius: 8px; background: rgba(255,255,255,.1); overflow: hidden; }
.nd-dc-bar span { display: block; height: 100%; border-radius: 8px; background: linear-gradient(90deg, #d9b36c, #b07ac2); }
.nd-dc-cta { margin-top: 22px; }
.nd-dc .nd-btn { width: 100%; }
`;

export default class DecantClock extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private tick = 0;
  private stop = () => {};
  private timer = 0;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-decant-clock", css);
    this.timer = window.setInterval(() => { this.tick += 1; }, 1000);
  }

  disconnectedCallback() {
    this.stop();
    window.clearInterval(this.timer);
    super.disconnectedCallback();
  }

  render() {
    const cfg = getConfig(this.config);
    void this.tick;
    const end = endOf(cfg.ends_at, "nd-decant-end", numOf(cfg.evergreen_hours, 72));
    const left = partsOf(end);
    const total = numOf(cfg.stock_total);
    const remaining = Math.min(total, numOf(cfg.stock_left));
    const units = [
      [left.d, t({ ar: "يوم", en: "Days" })],
      [left.h, t({ ar: "ساعة", en: "Hours" })],
      [left.m, t({ ar: "دقيقة", en: "Min" })],
      [left.s, t({ ar: "ثانية", en: "Sec" })],
    ] as const;
    const latin = localDigits(1) === "1";
    return html`<section id="offer" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap">
        <div class="nd-dc nd-rev">
          <div class="nd-dc-grid">
            <div>
              ${localizedString(cfg.kicker) ? html`<p class="nd-kicker">${localizedString(cfg.kicker)}</p>` : nothing}
              ${localizedString(cfg.title) ? html`<h2>${localizedString(cfg.title)}</h2>` : nothing}
              ${localizedString(cfg.gift) ? html`<p class="nd-dc-gift">${localizedString(cfg.gift)}</p>` : nothing}
              ${localizedString(cfg.text) ? html`<p class="nd-dc-text">${localizedString(cfg.text)}</p>` : nothing}
            </div>
            <div>
              <div class="nd-dc-time" role="timer" aria-live="off">${units.map(([n, label]) => html`<div><b>${latin ? String(n).padStart(2, "0") : arDigits(n)}</b><small>${label}</small></div>`)}</div>
              ${total > 0 ? html`<div class="nd-dc-stock">
                <p><span>${localizedString(cfg.stock_label)}</span><b>${localDigits(remaining)} / ${localDigits(total)}</b></p>
                <div class="nd-dc-bar"><span style=${`width:${Math.max(4, (remaining / total) * 100)}%`}></span></div>
              </div>` : nothing}
              <div class="nd-dc-cta">${renderCta(cfg.button, String(cfg.url || ""), "light")}</div>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }
}
