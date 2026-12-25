/* Спільний хедер alcorithm.co: лого (усе слово alcorithm одним малюнком), посилання на https://alcorithm.co/.
   Першим у <body>: тег site-header і одразу за ним цей скрипт, готовий рядок є в README.md.
   Край хедера береться зі сторінки: --screen-inset-x (Screen/inset-x). Якщо блоки сторінки мають найбільшу ширину,
   та сама ширина в --site-header-width. Праворуч можна поставити свою дію: елемент зі slot="trailing" усередині <site-header>.
   Стилі сторінки всередину не потрапляють, колір змінюється через color на <site-header>. */
(()=>{
  if(!window.customElements||customElements.get('site-header')) return;
  const onSite=/(^|\.)alcorithm\.co$/.test(location.hostname);
  const attrs=!onSite?' target="_blank" rel="noopener"':location.pathname.replace(/index\.html$/,'')==='/'?' aria-current="page"':'';
  /* лого версії 2: ліве коло «a» торкається краю viewBox, тому стоїть рівно на Screen/inset-x; viewBox обрізаний по літерах, тому height у правилі svg нижче = висота самого малюнка */
  const HTML=`<style>
:host{display:block;color:var(--content-primary,#e6ebf0)}
:host([hidden]){display:none}
.row{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:var(--body-gap,12px);
max-width:var(--site-header-width,none);margin:0 auto;
padding:calc(var(--body-inset-y,16px) + env(safe-area-inset-top,0px)) max(var(--screen-inset-x,24px),env(safe-area-inset-right,0px)) 0 max(var(--screen-inset-x,24px),env(safe-area-inset-left,0px));pointer-events:none}
a,::slotted(*){pointer-events:auto}
a{display:flex;flex:none;align-items:center;height:44px;color:inherit;text-decoration:none;border-radius:8px;-webkit-tap-highlight-color:transparent}
a:active{opacity:.6}
a:focus-visible{outline:2px solid currentColor;outline-offset:4px}
svg{display:block;height:24px;width:auto;fill:currentColor;overflow:visible}
</style><div class="row"><a href="https://alcorithm.co/" aria-label="alcorithm"${attrs}><svg viewBox="0 3.78 440.35 77.34" aria-hidden="true"><path d="M0 52.92A28.20 28.20 0 1 1 56.40 52.92A28.20 28.20 0 1 1 0 52.92ZM12.2 52.92A16.00 16.00 0 1 0 44.20 52.92A16.00 16.00 0 1 0 12.2 52.92Z"/><path d="M46.01 25.41H58.59A0.01 0.01 0 0 1 58.60 25.42V79.99A0.01 0.01 0 0 1 58.59 80.00H46.01A0.01 0.01 0 0 1 46.00 79.99V25.42A0.01 0.01 0 0 1 46.01 25.41Z"/><path d="M82.77 7.25H70.07V80H82.77Z M117.93 81.12C130.18 81.12 139.26 74.48 141.61 63.59L129.74 61.1C128.42 67.01 124.27 70.82 118.02 70.82C109.19 70.82 104.79 63.06 104.79 52.95C104.79 42.74 109.19 35.03 118.02 35.03C124.18 35.03 128.23 38.69 129.6 44.36L141.46 41.87C139.12 31.22 130.08 24.73 117.93 24.73C102.01 24.73 91.85 36.01 91.85 53C91.85 69.79 102.01 81.12 117.93 81.12Z M174.18 81.12C190.1 81.12 200.3 69.79 200.3 53C200.3 36.01 190.1 24.73 174.18 24.73C158.26 24.73 148.1 36.01 148.1 53C148.1 69.79 158.26 81.12 174.18 81.12ZM174.18 70.82C165.34 70.82 161.04 62.91 161.04 52.95C161.04 42.89 165.34 35.03 174.18 35.03C183.07 35.03 187.41 42.89 187.41 52.95C187.41 62.91 183.07 70.82 174.18 70.82Z M209.39 80H222.08V47.87C222.08 40.94 227.31 36.05 234.39 36.05C236.63 36.05 239.32 36.4 240.39 36.69V25.02C239.17 24.82 237.17 24.68 235.75 24.68C229.5 24.68 224.23 28.24 222.28 34.54H221.69V25.41H209.39Z M247.08 80H259.78V25.41H247.08ZM253.43 17.7C257.48 17.7 260.85 14.57 260.85 10.71C260.85 6.86 257.48 3.78 253.43 3.78C249.38 3.78 246.06 6.86 246.06 10.71C246.06 14.57 249.38 17.7 253.43 17.7Z M296.5 25.41H285.95V12.42H273.26V25.41H265.49V35.37H273.26V65.69C273.26 75.36 279.07 80.73 289.52 80.73C292.2 80.73 295.23 80.39 298.01 79.56L296.01 69.75C294.79 70.04 292.54 70.38 291.37 70.38C287.51 70.38 285.95 68.57 285.95 64.62V35.37H296.5Z M317.25 48.02C317.25 40.11 322.14 35.52 328.92 35.52C335.56 35.52 339.57 39.91 339.57 47.24V80H352.31V45.28C352.31 32.15 344.84 24.73 333.61 24.73C325.85 24.73 320.33 28.34 317.06 35.52V7.25H304.56V80H317.25Z M363.79 80H376.48V46.55C376.48 39.28 381.07 35.37 386.64 35.37C392.01 35.37 395.87 38.98 395.87 44.55V80H408.27V45.72C408.27 39.62 412.03 35.37 418.18 35.37C423.41 35.37 427.61 38.4 427.61 45.14V80H440.35V43.18C440.35 31.07 432.83 24.53 423.02 24.53C415.35 24.53 408.51 28.54 405.58 36.4C403.24 28.63 398.6 24.53 391.57 24.53C385.08 24.53 378.92 28.05 376.09 35.81L375.7 25.41H363.79Z"/></svg></a><slot name="trailing"></slot></div>`;
  customElements.define('site-header',class extends HTMLElement{
    constructor(){super();this.attachShadow({mode:'open'}).innerHTML=HTML;}
    connectedCallback(){if(!this.hasAttribute('role')) this.setAttribute('role','banner');}
  });
})();
