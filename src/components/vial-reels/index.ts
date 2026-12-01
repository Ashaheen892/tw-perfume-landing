import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { getConfig, localizedString, t } from "../../utils/config.js";
import { schemeOf } from "../../utils/landing.js";
import { mount } from "../../utils/section.js";
import { sectionStyle } from "../../utils/styles.js";
import { emptyCopy, heading, rows } from "../../utils/ui.js";

const css = `
.nd-vial { display: grid; justify-items: center; gap: 16px; }
.nd-vial-stage { position: relative; width: min(280px, 74vw); aspect-ratio: 3 / 4; padding: 0; border: 0; overflow: hidden; cursor: pointer; background: #1d1424; border-radius: 50% 50% 46% 46% / 34% 34% 66% 66%; box-shadow: 0 0 0 1px #d9b36c, 0 0 0 12px rgb(217 179 108 / 16%); }
.nd-vial-stage video, .nd-vial-stage img { width: 100%; height: 100%; object-fit: cover; }
.nd-vial-mark { position: absolute; inset: 0; display: grid; place-items: center; background: rgb(14 10 18 / 28%); }
.nd-vial-mark i { width: 0; height: 0; border-style: solid; border-width: 11px 0 11px 18px; border-color: transparent transparent transparent #f4ece0; margin-inline-start: 4px; }
.nd-vial-stage.is-on .nd-vial-mark { display: none; }
.nd-vial-cap { margin: 0; text-align: center; max-width: 28ch; }
.nd-vial-cap b { display: block; }
.nd-vial-cap span { color: var(--muted); font-size: .9rem; }
.nd-vial-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }
.nd-vial-pick { width: 62px; height: 80px; padding: 0; border: 0; overflow: hidden; cursor: pointer; background: var(--card); border-radius: 50% 50% 46% 46% / 34% 34% 66% 66%; box-shadow: 0 0 0 1px var(--line); }
.nd-vial-pick img { width: 100%; height: 100%; object-fit: cover; }
.nd-vial-pick.is-on { box-shadow: 0 0 0 2px #d9b36c; }
.nd-vial-sound { min-height: 2.4rem; padding: 0 16px; border: 1px solid #d9b36c; border-radius: 999px; background: transparent; color: inherit; cursor: pointer; font: inherit; }
`;

type Clip = { title: string; caption: string; poster: string; video: string };

export default class VialReels extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private at = 0;
  @state() private playing = false;
  @state() private sound = false;
  private stop = () => {};

  protected createRenderRoot() { return this; }

  connectedCallback() {
    super.connectedCallback();
    this.stop = mount(this, "nd-vial-reels", css);
  }

  disconnectedCallback() {
    this.stop();
    super.disconnectedCallback();
  }

  updated() { this.sync(); }

  private clips(): Clip[] {
    return rows<Record<string, any>>(getConfig(this.config), "clips")
      .map((row) => ({ title: localizedString(row.title), caption: localizedString(row.caption), poster: String(row.poster || "").trim(), video: String(row.video || "").trim() }))
      .filter((row) => row.video || row.poster);
  }

  private sync() {
    this.querySelectorAll("video").forEach((node) => {
      const video = node as HTMLVideoElement;
      const on = video.dataset.on === "1";
      video.muted = !this.sound;
      if (on && this.playing) video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
      else video.pause();
    });
  }

  private open(index: number) {
    if (this.at === index) this.playing = !this.playing;
    else { this.at = index; this.playing = true; }
  }

  render() {
    const cfg = getConfig(this.config);
    const clips = this.clips();
    const at = Math.min(this.at, Math.max(0, clips.length - 1));
    const clip = clips[at];
    return html`<section id="reels" class=${`nd-root nd-sec ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap">
        ${heading(cfg)}
        ${clips.length && clip ? html`<div class="nd-vial">
          <button type="button" class=${`nd-vial-stage${this.playing ? " is-on" : ""}`} aria-label=${clip.title || t({ ar: "تشغيل الريل", en: "Play the reel" })} @click=${() => this.open(at)}>
            ${clip.video ? html`<video data-on=${this.playing && this.at === at ? "1" : "0"} src=${clip.video} poster=${clip.poster} playsinline preload="metadata" loop></video>` : html`<img src=${clip.poster} alt=${clip.title} />`}
            <span class="nd-vial-mark"><i></i></span>
          </button>
          ${clip.title || clip.caption ? html`<p class="nd-vial-cap">${clip.title ? html`<b>${clip.title}</b>` : nothing}${clip.caption ? html`<span>${clip.caption}</span>` : nothing}</p>` : nothing}
          <div class="nd-vial-row">
            ${clips.map((row, index) => html`<button type="button" class=${`nd-vial-pick${index === at ? " is-on" : ""}`} aria-label=${row.title || t({ ar: "قطرة", en: "Drop" })} @click=${() => this.open(index)}>${row.poster ? html`<img src=${row.poster} alt="" />` : nothing}</button>`)}
          </div>
          <button type="button" class="nd-vial-sound" @click=${() => { this.sound = !this.sound; }}>${this.sound ? t({ ar: "كتم الصوت", en: "Mute" }) : t({ ar: "تشغيل الصوت", en: "Sound on" })}</button>
        </div>` : emptyCopy()}
      </div>
    </section>`;
  }
}
