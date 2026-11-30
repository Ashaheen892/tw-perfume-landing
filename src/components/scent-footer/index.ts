import { html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { flag, getCollectionItems, getConfig, linkHref, localizedString, t, unwrapValue, watchLocale } from "../../utils/config.js";
import { announceBar, announceCss, announceTone } from "../../utils/announce.js";
import { clearDocks, syncDocks, type DockNodes } from "../../utils/dock.js";
import { currentTone, schemeOf } from "../../utils/landing.js";
import { baseCss, injectFonts, injectStyles, sectionStyle } from "../../utils/styles.js";

const css = `.nd-foot { position: relative; overflow: hidden; background: var(--nd-section-bg, #120c17); color: rgba(244,236,224,.72); padding-block: 56px 32px; font-size: .86rem; }
.nd-foot::before { content: ""; position: absolute; inset: -40% 30% auto; height: 380px; background: radial-gradient(closest-side, rgba(217,179,108,.22), transparent); pointer-events: none; }
.nd-ft { position: relative; display: grid; gap: 34px; grid-template-columns: 1fr; }
@container (min-width: 760px) { .nd-ft { grid-template-columns: 1.4fr 1fr 1fr 1fr; } }
.nd-ft h5 { color: #d9b36c; font-size: .74rem; letter-spacing: .3em; text-transform: uppercase; margin: 0 0 14px; font-weight: 600; }
.nd-ft ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
.nd-ft ul a:hover { color: #f4ece0; }
.nd-about p { margin: 14px 0 0; max-width: 34ch; }
.nd-pay { display: flex; gap: 8px; margin-top: 18px; flex-wrap: wrap; }
.nd-pay img { width: 34px; height: 34px; object-fit: contain; background: #f8f3ea; border-radius: 50%; padding: 3px; }
.nd-pay span { border: 1px solid rgba(217,179,108,.35); border-radius: 999px; padding: 5px 12px; font-size: .7rem; }
.nd-social { display: flex; gap: 10px; flex-wrap: wrap; }
.nd-social a { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; border: 1px solid rgba(217,179,108,.4); color: #f4ece0; transition: .3s; }
.nd-social a:hover { background: #d9b36c; color: #120c17; }
.nd-social svg { width: 18px; height: 18px; display: block; }
.nd-foot-copy { position: relative; margin-top: 40px; padding-top: 20px; border-top: 1px solid rgba(217,179,108,.2); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; font-size: .76rem; }
.nd-totop, .nd-top { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 42px; padding: 8px 20px; border-radius: 999px; border: 1px solid rgba(217,179,108,.45); background: transparent; color: #f4ece0; font-size: .76rem; letter-spacing: .16em; cursor: pointer; }
.nd-foot .nd-totop { display: flex; width: fit-content; margin: 30px auto 0; }
.nd-totop:hover { background: #d9b36c; color: #120c17; }
.nd-top { display: none; }
.nd-flogo { display: inline-grid; font-family: var(--display); font-weight: 700; font-size: 1.6rem; line-height: 1; color: #f4ece0; }
.nd-flogo small { font-family: var(--sans); font-size: .58rem; letter-spacing: .5em; color: #d9b36c; font-weight: 400; margin-top: 6px; }
.nd-flogo img { height: 44px; width: auto; object-fit: contain; }
.nd-dock { position: fixed; z-index: 80; display: inline-flex; align-items: center; justify-content: center; gap: .4rem; min-width: 3.4rem; min-height: 3.4rem; padding: .35rem .9rem; border-radius: 999px; border: 1px solid #d9b36c; background: #1d1424; color: #f4ece0; font-family: var(--font-main, inherit); font-size: .82rem; cursor: pointer; text-decoration: none; box-shadow: 0 0 0 5px rgba(217,179,108,.16), 0 14px 30px rgb(0 0 0 / 30%); }
.nd-dock[hidden] { display: none; }
.nd-dock svg { width: 1.25rem; height: 1.25rem; display: block; }
.nd-dock--wa { width: 3.5rem; height: 3.5rem; padding: 0; }
`;

function socialIcon(name: string) {
  if (name === "instagram") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"></rect><circle cx="12" cy="12" r="3.2"></circle><circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none"></circle></svg>`;
  if (name === "snapchat") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4c2.4 0 4 1.8 4 4.2 0 1.2-.2 2 .4 2.6.3.3.8.4 1.1.6.4.3.3 1-.2 1.2-.8.3-1.3.2-1.7.6-.3.3-.4.8-.2 1.4.2.5-.2.9-.8.9-.7 0-1.1.4-1.6.7-.4.2-.7.2-1 .2s-.6 0-1-.2c-.5-.3-.9-.7-1.6-.7-.6 0-1-.4-.8-.9.2-.6.1-1.1-.2-1.4-.4-.4-.9-.3-1.7-.6-.5-.2-.6-.9-.2-1.2.3-.2.8-.3 1.1-.6.6-.6.4-1.4.4-2.6C8 5.8 9.6 4 12 4Z"></path></svg>`;
  if (name === "tiktok") return html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 6c.6 2.2 2 3.6 4 4v2.2c-1.4 0-2.7-.4-4-1.2v5.2a5.2 5.2 0 1 1-5.2-5.2c.3 0 .6 0 .8.1v2.3a2.9 2.9 0 1 0 2 2.8V6H14Z"></path></svg>`;
  if (name === "whatsapp") return html`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 4.2A7.8 7.8 0 0 0 5.3 16l-.7 3.2 3.3-.7A7.8 7.8 0 1 0 12 4.2Zm3.7 10.3c-.2.5-1 .9-1.4 1-.4.1-.8.1-1.3-.1-.3-.1-.7-.2-1.2-.5-2.1-1.1-3.4-3.2-3.5-3.4-.1-.2-.9-1.2-.9-2.3s.6-1.6.8-1.8c.2-.2.4-.3.6-.3h.4c.2 0 .3 0 .5.4.2.5.6 1.6.7 1.7.1.2 0 .3-.1.5l-.3.4c-.1.1-.2.2 0 .4.2.3.7 1 1.5 1.6.6.5 1.1.6 1.3.5l.4-.3c.2-.1.3-.1.5 0 .2.2 1 .8 1.1 1 .1.1.1.3 0 .5Z"></path></svg>`;
  if (name === "youtube") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="7" width="17" height="11" rx="2.5"></rect><path d="m11 10 4 2.2-4 2.2V10Z" fill="currentColor" stroke="none"></path></svg>`;
  if (name === "x") return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>`;
  return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="7"></circle></svg>`;
}

export default class ScentFooter extends LitElement {
  @property({ type: Object }) config?: Record<string, any>;
  @state() private storeName = "";
  @state() private dark = false;
  @state() private raised = false;
  @state() private atFooter = false;
  private stop = () => {};
  private docks: DockNodes = { wa: null, top: null };
  private seen?: IntersectionObserver;

  protected createRenderRoot() {
    return this;
  }

  connectedCallback() {
    super.connectedCallback();
    this.classList.add("nd-host");
    injectFonts();
    injectStyles("nd-base", baseCss);
    injectStyles("nd-announce", announceCss("nd", "drop"));
    injectStyles("nd-scent-footer", css);
    const stopLocale = watchLocale(this);
    const onTone = () => { this.dark = currentTone() === "dark"; };
    window.addEventListener("nd-tone", onTone);
    this.dark = currentTone() === "dark";
    this.stop = () => {
      stopLocale();
      window.removeEventListener("nd-tone", onTone);
    };
    document.addEventListener("scroll", this.onScroll, { capture: true, passive: true });
    const api = (window as any).Salla;
    const read = () => {
      this.storeName = api?.config?.get("store.name") || "";
    };
    read();
    api?.onReady?.().then(read);
    this.onScroll();
  }

  disconnectedCallback() {
    this.stop();
    document.removeEventListener("scroll", this.onScroll, { capture: true });
    this.seen?.disconnect();
    clearDocks(this.docks);
    super.disconnectedCallback();
  }

  protected updated() {
    this.docks = syncDocks(getConfig(this.config), "nd", this.docks, this.toTop, { hideTop: this.atFooter, topText: true });
    const button = this.querySelector(".nd-totop");
    this.seen?.disconnect();
    if (!button) {
      this.atFooter = false;
      return;
    }
    this.seen = new IntersectionObserver(([entry]) => {
      this.atFooter = entry.isIntersecting;
    }, { threshold: 0.5 });
    this.seen.observe(button);
  }

  private shown(value: unknown): boolean {
    if (value == null || value === "") return true;
    return flag(value);
  }

  private onScroll = (event?: Event) => {
    const target = event?.target;
    const nested = target instanceof Element ? target.scrollTop : 0;
    const top = Math.max(window.scrollY || 0, document.documentElement.scrollTop || 0, nested);
    const next = top > 360;
    if (next !== this.raised) this.raised = next;
  };

  private toTop = (event: Event) => {
    event.preventDefault();
    const docs = [document];
    try {
      if (window.parent && window.parent !== window) docs.push(window.parent.document);
    } catch { /* the parent page is a different site */ }
    const nodes = new Set<Element>();
    docs.forEach((doc) => {
      nodes.add(doc.documentElement);
      if (doc.body) nodes.add(doc.body);
      if (doc.scrollingElement) nodes.add(doc.scrollingElement);
      doc.querySelectorAll("*").forEach((el) => {
        if (el.scrollTop > 0) nodes.add(el);
      });
    });
    let node: Element | null = this;
    while (node) {
      nodes.add(node);
      node = node.parentElement;
    }
    nodes.forEach((el) => {
      try { el.scrollTo({ top: 0, behavior: "smooth" }); } catch { el.scrollTop = 0; }
    });
  };


  render() {
    const cfg = getConfig(this.config);
    const brand = localizedString(cfg.brand) || this.storeName || t({ ar: "المتجر", en: "Store" });
    const showTop = this.shown(cfg.show_top);
    const topLabel = localizedString(cfg.top_label) || t({ ar: "العودة للأعلى", en: "Back to top" });
    const mark = localizedString(cfg.mark);
    const columns = [1, 2].map((index) => ({
      title: localizedString(cfg[`col${index}_title`]),
      links: getCollectionItems<Record<string, any>>(cfg[`col${index}`], `col${index}`)
        .map((item) => ({ label: localizedString(item.label), url: linkHref(item.url) || "#" }))
        .filter((item) => item.label),
    })).filter((column) => column.title || column.links.length);
    const socialTitle = localizedString(cfg.col3_title);
    const socials = getCollectionItems<Record<string, any>>(cfg.social, "social")
      .map((item) => ({
        network: String(unwrapValue(item.network) || "instagram"),
        url: linkHref(item.url) || "#",
        label: ({
          instagram: t({ ar: "إنستغرام", en: "Instagram" }),
          snapchat: t({ ar: "سناب شات", en: "Snapchat" }),
          tiktok: t({ ar: "تيك توك", en: "TikTok" }),
          whatsapp: t({ ar: "واتساب", en: "WhatsApp" }),
          x: t({ ar: "إكس", en: "X" }),
          youtube: t({ ar: "يوتيوب", en: "YouTube" }),
        } as Record<string, string>)[String(unwrapValue(item.network) || "instagram")] || t({ ar: "تواصل", en: "Social" }),
      }))
      .filter((item) => item.url);
    const pays = getCollectionItems<Record<string, any>>(cfg.payments, "payments")
      .map((item) => ({ image: String(item.image || ""), label: localizedString(item.label) }))
      .filter((item) => item.image || item.label);
    const logo = (this.dark && cfg.logo_dark) || cfg.logo;
    return html`${announceBar(cfg, "nd", `nd-root ${schemeOf(cfg)}`, announceTone(cfg))}
    <footer class=${`nd-root nd-foot ${schemeOf(cfg)}`} style=${sectionStyle(cfg)}>
      <div class="nd-wrap">
        <div class="nd-ft">
          <div class="nd-about">
            <a href="#" class="nd-flogo">${logo ? html`<img src=${logo} alt=${brand} />` : html`${brand}${mark ? html`<small>${mark}</small>` : nothing}`}</a>
            ${localizedString(cfg.about) ? html`<p>${localizedString(cfg.about)}</p>` : nothing}
            ${pays.length ? html`<div class="nd-pay">${pays.map((pay) => pay.image
              ? html`<img src=${pay.image} alt=${pay.label} width="32" height="32" title=${pay.label} />`
              : html`<span>${pay.label}</span>`)}</div>` : nothing}
          </div>
          ${columns.map((column) => html`<div>
            ${column.title ? html`<h5>${column.title}</h5>` : nothing}
            <ul>${column.links.map((link) => html`<li><a href=${link.url}>${link.label}</a></li>`)}</ul>
          </div>`)}
          ${socialTitle || socials.length ? html`<div>
            ${socialTitle ? html`<h5>${socialTitle}</h5>` : nothing}
            <div class="nd-social">${socials.map((item) => html`<a href=${item.url} aria-label=${item.label} target="_blank" rel="noopener noreferrer">${socialIcon(item.network)}</a>`)}</div>
          </div>` : nothing}
        </div>
        ${showTop ? html`<button type="button" class="nd-totop" @click=${this.toTop}>${topLabel} <span aria-hidden="true">↑</span></button>` : nothing}
        <div class="nd-foot-copy">
          <span>${localizedString(cfg.copyright)}</span>
          <span>${localizedString(cfg.legal)}</span>
        </div>
      </div>
    </footer>`;
  }
}
