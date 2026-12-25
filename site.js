/* Visit counter for every page of alcorithm.co: no cookies, no IDs that follow a visitor. Keeps only the dates of the last visits in this browser.
   On a new page: <script src="/site.js" defer></script> before </body>, then name the page in the Sheet, tab «Сторінки».
   Skip your own visits on all pages: open alcorithm.co/?nocount=1 once (undo with ?nocount=0). */
(()=>{try{
  const URL_='https://script.google.com/macros/s/AKfycbwSTTvefevw5anvMIPVAGQUpn-0uttdyBd4dd18N2ggndbxlPm7V7RM9h2dt34o4K666w/exec', H=location.hostname.replace(/^www\./,''), q=new URLSearchParams(location.search);
  if(H!=='alcorithm.co') return;
  let ls=null,ss=null; try{ls=localStorage;ss=sessionStorage;}catch(e){}
  const get=(s,k)=>{try{return s&&s.getItem(k);}catch(e){return null;}}, set=(s,k,v)=>{try{s&&s.setItem(k,v);}catch(e){}};
  if(q.has('nocount')) set(ls,'dp-nocount',q.get('nocount')==='0'?'':'1');
  if(get(ls,'dp-nocount')) return;
  const UA=navigator.userAgent, test=q.get('src')==='test';
  if(!test&&(navigator.webdriver||/bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|python|curl|wget/i.test(UA))) return;

  const ipad=navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  const os=/iPhone|iPod/.test(UA)?'iOS':/iPad/.test(UA)||ipad?'iPadOS':/Android/.test(UA)?'Android':/Windows/.test(UA)?'Windows':/Mac OS/.test(UA)?'macOS':/CrOS/.test(UA)?'ChromeOS':/Linux/.test(UA)?'Linux':'інша';
  const dv=os==='iPadOS'||(os==='Android'&&!/Mobile/.test(UA))?'планшет':os==='iOS'||os==='Android'?'телефон':'компʼютер';
  const br=/Instagram/.test(UA)?'Instagram':/FBAN|FBAV/.test(UA)?'Facebook':/Edg/.test(UA)?'Edge':/OPR\//.test(UA)?'Opera':/SamsungBrowser/.test(UA)?'Samsung':/Firefox|FxiOS/.test(UA)?'Firefox':/Chrome|CriOS/.test(UA)?'Chrome':/Safari/.test(UA)?'Safari':'інший';
  let r=''; try{r=new URL(document.referrer).hostname.replace(/^www\./,'');}catch(e){} if(r===H) r='';
  const pick=(...k)=>{for(const x of k){const v=q.get(x);if(v) return v.toLowerCase().slice(0,60);}return '';};
  let tz=''; try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  const P=location.pathname.replace(/index\.html$/,'').replace(/([^/])$/,'$1/');
  const base={p:P,s:pick('src','utm_source','ref')||r,r,c:pick('utm_campaign'),dv,os,br,l:navigator.language||'',tz};

  /* Kyiv calendar day, week (from Monday) and month of a moment */
  const cal=t=>{const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Kiev',year:'numeric',month:'2-digit',day:'2-digit'}).format(t);
    const u=Date.parse(d+'T00:00:00Z'); return {d,w:u-((new Date(u).getUTCDay()+6)%7)*864e5,m:d.slice(0,7)};};
  let id=get(ss,'dp-visit'); if(!id){id=Math.random().toString(36).slice(2,12);set(ss,'dp-visit',id);}
  const send=(e,x)=>{try{fetch(URL_,{method:'POST',mode:'no-cors',credentials:'omit',keepalive:true,body:JSON.stringify({e,id,...base,...x})}).catch(()=>{});}catch(err){}};

  /* One row per page opened. «вхід» starts a visit to the site, «перехід» is one more page within the same visit.
     The words after it say that this browser is first on THIS page: ever (новий), today (доба), this week, this month.
     The number flags say the same for the whole site. */
  const HALF=18e5, key=p=>'dp-page:'+p;
  let done=0;
  const visit=()=>{if(done) return; done=1; const now=Date.now(), last=+get(ls,'dp-last')||0;
    if(!get(ls,'dp-v')){ if(last) set(ls,key('/design/'),last); set(ls,'dp-v','2'); }   /* until 25.12.2026 only Digital plasma was counted */
    const mine=+get(ls,key(P))||0, fresh=t=>t&&t<=now&&now-t<HALF;
    if(fresh(mine)) return;                         /* a reload within 30 minutes is the same visit */
    const inside=fresh(last), a=cal(now), b=last?cal(last):{}, m=mine?cal(mine):{};
    set(ls,'dp-last',now); set(ls,key(P),now);
    const w=[mine?'':'новий',a.d!==m.d?'доба':'',a.w!==m.w?'тиждень':'',a.m!==m.m?'місяць':''].filter(Boolean).join(' ');
    send('visit',{d:(inside?'перехід':'вхід')+(w?': '+w:''),s:base.s||(inside?H:''),
      n:last?0:1,fd:+(a.d!==b.d),fw:+(a.w!==b.w),fm:+(a.m!==b.m)});};
  const later=()=>setTimeout(visit,1500);
  const seen=()=>{if(document.visibilityState!=='visible') return; document.removeEventListener('visibilitychange',seen); later();};
  const start=()=>document.visibilityState==='visible'?later():document.addEventListener('visibilitychange',seen);
  /* a quick tap on the menu counts too */
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('a[href]')) visit();},true);
  /* a forward page leaves at once: <script src="/site.js" data-now></script>, then location.replace */
  if(document.currentScript&&'now' in document.currentScript.dataset) visit();
  else document.readyState==='complete'?start():addEventListener('load',start,{once:true});

  /* Digital plasma: copied the code, made a video */
  if(P!=='/design/') return;
  document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('#copy')){const t=document.querySelector('#tabs [aria-pressed=true]');send('copy',{d:t?t.textContent.trim():''});} });
  const v=document.getElementById('vres');
  if(v) new MutationObserver(()=>{const f=document.querySelector('.fm[aria-pressed=true] small');send('video',{d:f?f.textContent.split('·').pop().trim():''});}).observe(v,{attributes:true,attributeFilter:['src']});
}catch(e){}})();
