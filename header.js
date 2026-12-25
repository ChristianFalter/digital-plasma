/* Спільний хедер alcorithm.co: слово alcorithm, у якому перша літера «a» є знаком, посилання на https://alcorithm.co/.
   Першим у <body>: тег site-header і одразу за ним цей скрипт, готовий рядок є в README.md.
   Край хедера береться зі сторінки: --screen-inset-x (Screen/inset-x). Якщо блоки сторінки мають найбільшу ширину,
   та сама ширина в --site-header-width. Праворуч можна поставити свою дію: елемент зі slot="trailing" усередині <site-header>.
   Стилі сторінки всередину не потрапляють, колір змінюється через color на <site-header>. */
(()=>{
  if(!window.customElements||customElements.get('site-header')) return;
  const onSite=/(^|\.)alcorithm\.co$/.test(location.hostname);
  const attrs=!onSite?' target="_blank" rel="noopener"':location.pathname.replace(/index\.html$/,'')==='/'?' aria-current="page"':'';
  /* знак висотою 1ex стоїть на базовій лінії тексту; коло торкається лівого краю viewBox, тому воно рівно на Screen/inset-x */
  const HTML=`<style>
:host{display:block;color:var(--content-primary,#e6ebf0)}
:host([hidden]){display:none}
.row{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:var(--body-gap,12px);
max-width:var(--site-header-width,none);margin:0 auto;
padding:calc(var(--body-inset-y,16px) + env(safe-area-inset-top,0px)) max(var(--screen-inset-x,16px),env(safe-area-inset-right,0px)) 0 max(var(--screen-inset-x,16px),env(safe-area-inset-left,0px));pointer-events:none}
a,::slotted(*){pointer-events:auto}
a{display:block;flex:none;height:44px;color:inherit;text-decoration:none;white-space:nowrap;border-radius:8px;
font:600 28px/44px -apple-system,BlinkMacSystemFont,"SF Pro Display",Inter,system-ui,sans-serif;letter-spacing:-.02em;
-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
a:active{opacity:.6}
a:focus-visible{outline:2px solid currentColor;outline-offset:4px}
svg{height:1ex;width:auto;vertical-align:baseline;margin-right:.1em;fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round}
</style><div class="row"><a href="https://alcorithm.co/" aria-label="alcorithm"${attrs}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11.8" cy="12" r="9.3"/><path d="M21.5 2.5v19"/></svg>lcorithm</a><slot name="trailing"></slot></div>`;
  customElements.define('site-header',class extends HTMLElement{
    constructor(){super();this.attachShadow({mode:'open'}).innerHTML=HTML;}
    connectedCallback(){if(!this.hasAttribute('role')) this.setAttribute('role','banner');}
  });
})();
