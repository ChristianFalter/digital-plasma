/* Живе тло головної, /products/ і /tools/ не починається спочатку при переході між ними: час шейдера їде в sessionStorage.
   Стоїть одразу після <digital-plasma id="bgfx"> і перед plasma.js, обидва без defer: тоді перший кадр готовий до першого показу сторінки. */
(()=>{const bg=document.getElementById('bgfx'),K='menu-bg-t';
try{const t=parseFloat(sessionStorage.getItem(K));if(t>0)bg.setAttribute('start',t);}catch(e){}
/* сторінка з пам'яті браузера («Назад»): тло теж іде далі, а не з місця, де її лишили */
addEventListener('pageshow',e=>{if(e.persisted)try{bg.t=parseFloat(sessionStorage.getItem(K))||bg.t;}catch(e){}});
/* «Назад» у .bar: туди, звідки прийшли на сайті; відкрили за прямим посиланням, тоді на головну */
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-back]');
if(a&&!e.metaKey&&!e.ctrlKey&&history.length>1&&document.referrer.startsWith(location.origin+'/')){e.preventDefault();history.back();}});
addEventListener('pagehide',()=>{try{if(bg.t)sessionStorage.setItem(K,bg.t.toFixed(3));}catch(e){}});
})();
