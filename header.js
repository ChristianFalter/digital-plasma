/* Спільний хедер alcorithm.co: літера «a» + напис alcorithm, разом посилання на https://alcorithm.co/.
   На сторінці, першим у <body>:
     <site-header></site-header><script src="/header.js"></script>
   Край хедера береться зі сторінки: --screen-inset-x (Screen/inset-x). Якщо блоки сторінки мають найбільшу ширину,
   та сама ширина в --site-header-width. Праворуч можна поставити свою дію: елемент зі slot="trailing" усередині <site-header>.
   Стилі сторінки всередину не потрапляють, колір змінюється через color на <site-header>. Докладніше в README.md. */
(()=>{
  if(!window.customElements||customElements.get('site-header')) return;
  const onSite=/(^|\.)alcorithm\.co$/.test(location.hostname);
  const attrs=!onSite?' target="_blank" rel="noopener"':location.pathname.replace(/index\.html$/,'')==='/'?' aria-current="page"':'';
  /* viewBox обрізаний точно по літері, тому її лівий край стоїть на Screen/inset-x */
  const HTML=`<style>
:host{display:block;color:var(--content-primary,#e6ebf0)}
:host([hidden]){display:none}
.row{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:var(--body-gap,12px);
max-width:var(--site-header-width,none);margin:0 auto;
padding:calc(var(--body-inset-y,16px) + env(safe-area-inset-top,0px)) max(var(--screen-inset-x,16px),env(safe-area-inset-right,0px)) 0 max(var(--screen-inset-x,16px),env(safe-area-inset-left,0px));pointer-events:none}
a,::slotted(*){pointer-events:auto}
a{display:flex;align-items:center;gap:var(--cell-gap,10px);height:44px;color:inherit;text-decoration:none;border-radius:8px;
font:600 22px/28px -apple-system,BlinkMacSystemFont,"SF Pro Display",Inter,system-ui,sans-serif;letter-spacing:-.02em;
-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
a:active{opacity:.6}
a:focus-visible{outline:2px solid currentColor;outline-offset:4px}
svg{flex:none;width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
</style><div class="row"><a href="https://alcorithm.co/"${attrs}><svg viewBox="3 4 16 16" aria-hidden="true"><circle cx="11" cy="12" r="7"/><path d="M18 5v14"/></svg><span>alcorithm</span></a><slot name="trailing"></slot></div>`;
  customElements.define('site-header',class extends HTMLElement{
    constructor(){super();this.attachShadow({mode:'open'}).innerHTML=HTML;}
    connectedCallback(){if(!this.hasAttribute('role')) this.setAttribute('role','banner');}
  });
})();
