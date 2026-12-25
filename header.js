/* Спільний хедер alcorithm.co: лого (усе слово alcorithm одним малюнком), посилання на https://alcorithm.co/.
   Першим у <body>: тег site-header і одразу за ним цей скрипт, готовий рядок є в README.md.
   Край хедера береться зі сторінки: --screen-inset-x (Screen/inset-x). Якщо блоки сторінки мають найбільшу ширину,
   та сама ширина в --site-header-width. Праворуч можна поставити свою дію: елемент зі slot="trailing" усередині <site-header>.
   Назва розділу після лого: <site-header section="Psychology"> дає «alcorithm / Psychology», як у Hroshi. Головна й 404 без назви.
   Стилі сторінки всередину не потрапляють, колір змінюється через color на <site-header>. */
(()=>{
  if(!window.customElements||customElements.get('site-header')) return;
  const onSite=/(^|\.)alcorithm\.co$/.test(location.hostname);
  const attrs=!onSite?' target="_blank" rel="noopener"':location.pathname.replace(/index\.html$/,'')==='/'?' aria-current="page"':'';
  /* лого версії 3: усе слово шрифтом Inter SemiBold (600), міжлітерний -2%, контурами; лівий край «a» торкається краю viewBox, тому стоїть рівно на Screen/inset-x; viewBox обрізаний по літерах, тому height у правилі svg нижче = висота самого малюнка */
  const HTML=`<style>
:host{display:block;color:var(--content-primary,#e6ebf0)}
:host([hidden]){display:none}
.row{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:var(--body-gap,12px);
max-width:var(--site-header-width,none);margin:0 auto;
padding:calc(var(--body-inset-y,16px) + env(safe-area-inset-top,0px)) max(var(--screen-inset-x,24px),env(safe-area-inset-right,0px)) 0 max(var(--screen-inset-x,24px),env(safe-area-inset-left,0px));pointer-events:none}
.brand{display:flex;align-items:baseline;gap:8px;min-width:0;height:44px;white-space:nowrap;font:600 17px/22px -apple-system,Inter,system-ui,sans-serif;letter-spacing:-.02em}
/* прозорість замість окремих кольорів: на темному тлі це ті самі #787D82 і #A0A5AA, що в Hroshi, а на світлих сценах тон іде за кольором лого */
.sep{flex:none;font-weight:400;opacity:.49}
.name{min-width:0;overflow:hidden;text-overflow:ellipsis;opacity:.68}
.sep[hidden],.name[hidden]{display:none}
a,::slotted(*){pointer-events:auto}
a{display:flex;flex:none;align-items:center;height:44px;color:inherit;text-decoration:none;border-radius:8px;-webkit-tap-highlight-color:transparent}
a:active{opacity:.6}
a:focus-visible{outline:2px solid currentColor;outline-offset:4px}
svg{display:block;height:16px;width:auto;fill:currentColor;overflow:visible}
</style><div class="row"><div class="brand"><a href="https://alcorithm.co/" aria-label="alcorithm"${attrs}><svg viewBox="0 3.78 428.73 77.34" aria-hidden="true"><path d="M18.26 81.12C26.76 81.12 31.93 77.17 34.33 72.48H34.81V80H46.97V43.53C46.97 28.97 34.96 24.73 24.71 24.73C13.77 24.73 4.79 29.37 1.56 38.98L13.33 41.38C14.65 37.76 18.41 34.49 24.76 34.49C30.96 34.49 34.28 37.62 34.28 42.94V43.18C34.28 46.94 30.27 47.09 20.8 48.12C10.25 49.24 0 52.36 0 64.67C0 75.41 7.86 81.12 18.26 81.12ZM21.53 71.7C16.16 71.7 12.3 69.26 12.3 64.52C12.3 59.54 16.6 57.44 22.31 56.66C25.59 56.22 32.67 55.34 34.38 53.97V60.42C34.38 66.47 29.35 71.7 21.53 71.7Z"/><path d="M71.15 7.25H58.45V80H71.15V7.25ZM106.31 81.12C118.56 81.12 127.64 74.48 129.99 63.59L118.12 61.1C116.8 67.01 112.65 70.82 106.4 70.82C97.57 70.82 93.17 63.06 93.17 52.95C93.17 42.74 97.57 35.03 106.4 35.03C112.56 35.03 116.61 38.69 117.98 44.36L129.84 41.87C127.5 31.22 118.46 24.73 106.31 24.73C90.39 24.73 80.23 36.01 80.23 53C80.23 69.79 90.39 81.12 106.31 81.12ZM162.56 81.12C178.48 81.12 188.68 69.79 188.68 53C188.68 36.01 178.48 24.73 162.56 24.73C146.64 24.73 136.48 36.01 136.48 53C136.48 69.79 146.64 81.12 162.56 81.12ZM162.56 70.82C153.72 70.82 149.42 62.91 149.42 52.95C149.42 42.89 153.72 35.03 162.56 35.03C171.45 35.03 175.79 42.89 175.79 52.95C175.79 62.91 171.45 70.82 162.56 70.82ZM197.77 80H210.46V47.87C210.46 40.94 215.69 36.05 222.77 36.05C225.01 36.05 227.7 36.4 228.77 36.69V25.02C227.55 24.82 225.55 24.68 224.13 24.68C217.88 24.68 212.61 28.24 210.66 34.54H210.07V25.41H197.77V80ZM235.46 80H248.16V25.41H235.46V80ZM241.81 17.7C245.86 17.7 249.23 14.57 249.23 10.71C249.23 6.86 245.86 3.78 241.81 3.78C237.76 3.78 234.44 6.86 234.44 10.71C234.44 14.57 237.76 17.7 241.81 17.7ZM284.88 25.41H274.33V12.42H261.64V25.41H253.87V35.37H261.64V65.69C261.64 75.36 267.45 80.73 277.9 80.73C280.58 80.73 283.61 80.39 286.39 79.56L284.39 69.75C283.17 70.04 280.92 70.38 279.75 70.38C275.89 70.38 274.33 68.57 274.33 64.62V35.37H284.88V25.41ZM305.63 48.02C305.63 40.11 310.52 35.52 317.3 35.52C323.94 35.52 327.95 39.91 327.95 47.24V80H340.69V45.28C340.69 32.15 333.22 24.73 321.99 24.73C314.23 24.73 308.71 28.34 305.44 35.52V7.25H292.94V80H305.63V48.02ZM352.17 80H364.86V46.55C364.86 39.28 369.45 35.37 375.02 35.37C380.39 35.37 384.25 38.98 384.25 44.55V80H396.65V45.72C396.65 39.62 400.41 35.37 406.56 35.37C411.79 35.37 415.99 38.4 415.99 45.14V80H428.73V43.18C428.73 31.07 421.21 24.53 411.4 24.53C403.73 24.53 396.89 28.54 393.96 36.4C391.62 28.63 386.98 24.53 379.95 24.53C373.46 24.53 367.3 28.05 364.47 35.81L364.08 25.41H352.17V80Z"/></svg></a><span class="sep" aria-hidden="true" hidden>/</span><span class="name" hidden></span></div><slot name="trailing"></slot></div>`;
  customElements.define('site-header',class extends HTMLElement{
    constructor(){super();this.attachShadow({mode:'open'}).innerHTML=HTML;}
    connectedCallback(){
      if(!this.hasAttribute('role')) this.setAttribute('role','banner');
      const t=(this.getAttribute('section')||'').trim(),q=c=>this.shadowRoot.querySelector(c);
      q('.name').textContent=t; q('.name').hidden=q('.sep').hidden=!t;
    }
  });
})();
