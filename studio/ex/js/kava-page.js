import{STe,We,Ve}from'./kava-form.js';
window.KAVA_META={"p": {"a": [21.25, 383.25, 316.75, 248.5], "b": [26.0, 412.25, 308.75, 245.0], "s": [105.75, 405.25, 184.5, 103.5], "j": [252.0, 83.25, 132.0, 282.25], "m": [216.25, 274.5, 42.5, 197.0], "to": [796, 1703, 110, 1475, 0.61]}, "d": {"a": [247.25, 205.5, 318.5, 178.5], "b": [252.5, 207.75, 315.0, 176.25], "s": [336.25, 206.0, 158.0, 47.0], "j": [454.5, 0.0, 187.5, 152.0], "m": [420.25, 84.75, 41.5, 157.75], "to": [1645, 906, 1010, 706, 0.7]}};
{
/* слова людини з брифу студії: сторінку відкрито в рамці, і вони лежать в імені вікна */
let YOU={};try{YOU=JSON.parse(window.name)||{}}catch{}
const IMG='img/kava/';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const nb=s=>s.replace(/ /g,'\u00a0');

/* ---------- дані ---------- */
const DR=[
  {k:'капучино',p:'подвійний еспресо й молоко, збите до шовку.',pr:[75,95,115],art:1},
  {k:'фільтр',p:'чиста чорна кава. ягоди, чай і трохи цитрусу.',pr:[70,85,105]},
  {k:'айс-лате',p:'лід, холодне молоко й гарячий еспресо зверху.',pr:[95,115,135]}];
const VOL=[180,250,350],ART=['серце','тюльпан','колосок'],WITH=['із серцем','із тюльпаном','із колоском'],MIN=[10,20,40];
const FOOD=[
  ['круасан',85,'печемо о 8 і о 13. о 14 вже немає.'],
  ['сирник',120,'зі сметаною й вишнею.'],
  ['банановий хліб',90,'теплий, із солоним маслом.'],
  ['печиво',35,'одне. друге теж беруть.']];

/* ---------- розмітка з даних ---------- */
$('#cups').innerHTML=DR.map((d,i)=>`<label class="cup" style="--i:${i}"><img src="${IMG}w${i+1}.webp" alt="${d.k}">
<span class="tx"><h3>${d.k}</h3><b>від ${d.pr[0]} ₴</b><p>${d.p}</p></span>
<span class="pk"><span class="m">${d.k}</span><span class="d"></span></span><input type="radio" name="drink" id="drink${i}" ${i?'':'checked'} aria-label="${d.k}"></label>`).join('');
$('#top').innerHTML=['t1','t2','t3','k1','k2'].map(n=>`<img src="${IMG}${n}.webp" alt="" loading="lazy" data-n="${n}">`).join('');
const seg=(id,name,a,on)=>`<fieldset class="seg" id="${id}"><legend>${name}</legend><div>${a.map((t,i)=>`<label>${t}<input type="radio" name="${id}" id="${id}${i}" ${i===on?'checked':''}></label>`).join('')}</div></fieldset>`;
$('#opts').innerHTML=seg('vol','об’єм, мл',VOL,1)+seg('art','малюнок',ART,2)+seg('min','заберу за, хв',MIN,1);
if(YOU.items?.length)FOOD.splice(0,9,...YOU.items.map(a=>[esc(a.n),+String(a.p||'').replace(/\D/g,'')||0,'',a.im&&esc(a.im)]));
$('#food').innerHTML=FOOD.map(([n,pr,p,im],i)=>`<li><div class="pic r"><img src="${im||IMG+`c${i+1}.webp`}" alt="${n}" loading="lazy"><label class="add"><input type="checkbox" id="food${i}" aria-label="додати ${n}"></label></div><b><span>${n}</span><span>${pr?pr+' ₴':''}</span></b><p>${p}</p></li>`).join('');

/* ---------- стан ---------- */
const pick=n=>Math.max(0,$$(`input[name=${n}]`).findIndex(e=>e.checked));
function draw(){
  const d=pick('drink'),v=pick('vol'),a=pick('art'),m=pick('min'),D=DR[d];
  $('#art').disabled=!D.art;
  const img=D.art?'t'+(a+1):'k'+d;
  $$('#top img').forEach(e=>{e.classList.toggle('on',e.dataset.n===img);e.style.setProperty('--k',[1,1.1,1.2][v]+(D.art?0:.02))});
  const name=nb(`${D.k} ${VOL[v]} мл`)+(D.art?' '+nb(WITH[a]):'');
  const add=FOOD.filter((_,i)=>$('#food'+i).checked),sum=D.pr[v]+add.reduce((s,f)=>s+f[1],0);
  $('#now').textContent=name;$('#price').textContent=nb(D.pr[v]+' ₴');
  $('#sum').textContent=[name,...add.map(f=>nb(f[0]))].join(', ')+nb(`. буде за ${MIN[m]} хв.`);
  $('#total').textContent=nb(sum+' ₴');
  $('#tag').innerHTML=D.k+'<br>'+(D.art?ART[a]:VOL[v]+' мл');
}
document.addEventListener('change',e=>{if(e.target.type!=='tel')draw()});draw();

$('#date').textContent='меню на '+new Intl.DateTimeFormat('uk',{timeZone:'Europe/Kyiv',day:'numeric',month:'long'}).format(new Date());

/* ---------- форма ---------- */
$('#form').addEventListener('submit',e=>{e.preventDefault();
  const ok=$('#phone').value.replace(/\D/g,'').length>=9;
  $('#err').textContent=ok?'':'залиште телефон, щоб ми написали, коли готово';
  $('#ok').textContent=ok?'готуємо! на справжньому сайті замовлення прийшло б бариста.':'';
  if(!ok)$('#phone').focus()});
$('#way').onclick=()=>{$('#wayok').textContent='на справжньому сайті тут відкриється маршрут.'};

/* напис лежить на наліпці паперової чашки за будь-якого кадрування */
function tag(){const im=$('.shot img'),r=im.getBoundingClientRect(),n=[im.naturalWidth,im.naturalHeight];if(!n[0])return;
  const wide=im.currentSrc.includes('a-d'),L=wide?[789/1376,528/768,98/1376]:[189/430,378/560,98/430],k=Math.max(r.width/n[0],r.height/n[1]);
  const [ox,oy]=getComputedStyle(im).objectPosition.split(' ').map(v=>parseFloat(v)/100),t=$('.tag');
  t.style.left=(r.width-n[0]*k)*ox+L[0]*n[0]*k+'px';t.style.top=(r.height-n[1]*k)*oy+L[1]*n[1]*k+'px';
  t.style.fontSize=L[2]*n[0]*k*.19+'px'}
$('.shot img').addEventListener('load',tag);addEventListener('resize',tag);tag();

/* ---------- сцена: усе рухає лише гортання ---------- */
const cv=$('#cv'),g=cv.getContext('2d');
/* сирі розміри кадру, центр чашки, край блюдця */
const GEO={p:{w:384,h:688,low:606},d:{w:688,h:384}};
const META=window.KAVA_META||{};
let W=0,H=0,R=1,o='',I={},ready=0,cur=-1,goal=0,raf=0;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function load(k){
  if(o===k)return;o=k;ready=0;I={};
  const names=['1','2','0','a','b','s','j','m'];
  Promise.all(names.map(n=>new Promise(r=>{const i=new Image;i.onload=()=>{I[n]=i;if(n==='1'&&o===k){ready=.5;tick()}r()};i.onerror=r;i.src=`${IMG}${k}${n}.webp`}))).then(()=>{if(o===k){ready=1;cur=-1;tick()}});
}
function size(){
  const r=cv.getBoundingClientRect();W=r.width;H=r.height;R=Math.min(2,devicePixelRatio||1);
  cv.width=Math.round(W*R);cv.height=Math.round(H*R);
  load(W/H<1?'p':'d');cur=-1;tick();
}
function fit(){
  const G=GEO[o];let s,x,y;
  if(o==='p'){s=Math.max(W/G.w,H*.62/G.low);x=(W-G.w*s)/2;y=Math.min(0,H*.6-G.low*s)}
  else{s=Math.max(W/G.w,H/G.h);x=(W-G.w*s)*.62;y=(H-G.h*s)*.9}
  return{s,x,y}
}
function paint(p){
  const G=GEO[o],{s,x,y}=fit(),M=META[o],all=[0,0,G.w,G.h];
  const put=(i,b,dx=0,dy=0)=>{if(i)g.drawImage(i,x+(b[0]+dx)*s,y+(b[1]+dy)*s,b[2]*s,b[3]*s)};
  /* предмет, що їде столом: масштаб довкола центра чашки */
  const move=(i,b,cx,cy,tx,ty,k)=>{if(i)g.drawImage(i,x+(tx+(b[0]-cx)*k)*s,y+(ty+(b[1]-cy)*k)*s,b[2]*k*s,b[3]*k*s)};
  const mix=(a,b,t)=>a+(b-a)*t,T=M.to.map((v,i)=>i<4?v/4:v);
  g.setTransform(R,0,0,R,0,0);g.globalAlpha=1;g.fillStyle='#fdf3e2';g.fillRect(0,0,W,H);
  if(p<.44||!I[0]){                                       /* перша чашка порожніє */
    put(I[1],all);
    const e=ss(.08,.27,p);if(e&&I[2]){g.globalAlpha=e;put(I[2],all);g.globalAlpha=1}
  }else{
    const aw=ss(.45,.58,p),come=ss(.5,.63,p),art=ss(.73,.87,p),inn=ss(.6,.69,p),out=ss(.875,.95,p);
    put(I[0],all);
    move(I.a,M.a,T[0],T[1],mix(T[0],T[2],aw),mix(T[1],T[3],aw),mix(1,T[4],aw));
    if(come>0){                                           /* другу ставлять від нас */
      const q=1-come,cx=M.b[0]+M.b[2]/2,cy=M.b[1]+M.b[3]/2;
      move(I.b,M.b,cx,cy,cx+q*G.w*(o==='p'?.05:.02),cy+q*(G.h-cy+M.b[3]*.8),1+q*.35);
      if(come===1&&art<1){g.globalAlpha=1-art;put(I.s,M.s);g.globalAlpha=1}
      else if(come<1){const sx=M.s[0]+M.s[2]/2,sy=M.s[1]+M.s[3]/2,k=1+q*.35;
        move(I.s,M.s,sx,sy,cx+q*G.w*(o==='p'?.05:.02)+(sx-cx)*k,cy+q*(G.h-cy+M.b[3]*.8)+(sy-cy)*k,k)}
    }
    /* струмінь: тече згори донизу, потім тоншає і зникає */
    const a=ss(.685,.72,p),b=ss(.84,.872,p);
    if(a>0&&b<1&&I.m){const q=M.m;g.save();g.globalAlpha=1-b;g.beginPath();g.rect(x+(q[0]-2)*s,y+q[1]*s,(q[2]+4)*s,q[3]*a*s);g.clip();put(I.m,q);g.restore()}
    const k=1-inn+out;if(k<1)put(I.j,M.j,k*M.j[2]*1.1,-k*M.j[3]*(o==='p'?.55:1.05));
  }
  const day=ss(.45,.95,p);                                /* день світлішає */
  if(day>0){g.globalCompositeOperation='soft-light';g.fillStyle=`rgba(255,246,228,${day*.34})`;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  if(o==='p'){                                            /* стіл м'яко переходить у папір, текст лежить на папері */
    const b=Math.min(H,y+G.h*s),t=H*.54,f=g.createLinearGradient(0,t,0,b);
    for(let i=0;i<=8;i++){const q=i/8;f.addColorStop(q,`rgba(253,243,226,${q*q*(3-2*q)})`)}
    g.fillStyle=f;g.fillRect(0,t,W,b-t);g.fillStyle='#fdf3e2';g.fillRect(0,b-1,W,H-b+1);
  }
}
const words=$$('.w'),scene=$('#scene');
function say(p){const k=p<.2?0:p<.6?1:2;words.forEach((e,i)=>e.classList.toggle('on',i===k))}
function tick(){if(!raf)raf=requestAnimationFrame(step)}
function step(){
  raf=0;if(!ready)return;
  const r=scene.getBoundingClientRect();if(r.bottom<-50&&cur>=0)return;
  goal=clamp(-r.top/(r.height-H));
  const was=cur;cur=cur<0||still?goal:cur+(goal-cur)*.16;if(Math.abs(goal-cur)<.0004)cur=goal;
  if(cur!==was){paint(cur);say(cur);$('.bg').classList.add('on')}
  if(cur!==goal)tick();
}
addEventListener('scroll',tick,{passive:true});
let lastW=0;addEventListener('resize',()=>{if(innerWidth!==lastW||innerWidth>700){lastW=innerWidth;size()}});
lastW=innerWidth;size();

/* ---------- слова людини замість наших ---------- */
if(YOU.name){document.title=YOU.name;$('.lg svg').remove();$('.lg span').textContent=YOU.name}
if(YOU.say)$('.w p').textContent=YOU.say;
const mine=[YOU.about&&['про нас',[YOU.about]],YOU.reach?.length&&['контакти',YOU.reach]].filter(Boolean);
if(mine.length)$('.menu').insertAdjacentHTML('afterend',`<section class="mine">${mine.map(([h,a])=>`<h2>${h}</h2>${a.map(t=>`<p>${esc(t).replace(/\n+/g,'<br>')}</p>`).join('')}`).join('')}</section>`);
if(YOU.shot)document.head.insertAdjacentHTML('beforeend','<style>.lg,.eb,.w:first-child{visibility:hidden!important}</style>');

/* ---------- лого: біле чи чорне ---------- */
const lg=$('.lg'),px=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),pics=new Map();
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,lum=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b);
function pic(im,k=im.currentSrc,nw=im.naturalWidth,nh=im.naturalHeight){   /* мала копія фото, щоб знати його світло під лого */
  if(!pics.has(k)){const w=px.canvas.width=96,h=px.canvas.height=Math.round(96*nh/nw);px.drawImage(im,0,0,w,h);pics.set(k,{w,h,d:px.getImageData(0,0,w,h).data})}
  return pics.get(k);
}
function under(x,y){                                      /* світло сторінки в точці під лого */
  for(const e of document.elementsFromPoint(x,y)){
    if(e.closest('.hd,.eb,.ed'))continue;
    if(e===cv){                                           /* поки сцена стоїть, її верх темний у кожному кадрі; коли їде вгору, вона вже застигла */
      const r=cv.getBoundingClientRect();if(r.top>-4||cur<.99)return .1;
      const p=pic(cv,'cv'+cv.width+cv.height,cv.width,cv.height),i=4*(Math.min(p.h-1,(y-r.top)/r.height*p.h|0)*p.w+Math.min(p.w-1,x/r.width*p.w|0));return lum(p.d[i],p.d[i+1],p.d[i+2]);
    }
    const s=getComputedStyle(e);
    if(e.tagName==='IMG'){
      if(s.opacity<.5||!e.naturalWidth)continue;
      const r=e.getBoundingClientRect(),W=e.naturalWidth,H=e.naturalHeight,k=Math.max(r.width/W,r.height/H),[ox,oy]=s.objectPosition.split(' ').map(v=>parseFloat(v)/100),p=pic(e);
      const u=(x-r.left-(r.width-W*k)*ox)/(W*k),v=(y-r.top-(r.height-H*k)*oy)/(H*k),i=4*(Math.min(p.h-1,Math.max(0,v*p.h|0))*p.w+Math.min(p.w-1,Math.max(0,u*p.w|0)));
      return lum(p.d[i],p.d[i+1],p.d[i+2]);
    }
    const c=s.backgroundColor.match(/[\d.]+/g);if(c&&(c.length<4||+c[3]>.5))return lum(+c[0],+c[1],+c[2]);
  }
  return .9;
}
let toned=0,tt=0;
const tops=$$('.choice,.fit,.menu,.mine,.order,.shot,.place');
const inks=$$('main :is(h1,h2,h3,p,b,legend,dt,dd,input,.bt,.pk,.add,.seg label)');
function tone(){
  clearTimeout(tt);tt=0;toned=performance.now();
  const r=lg.getBoundingClientRect(),x0=r.left-4,x1=r.right+8;
  const hit=inks.some(e=>{const q=e.getBoundingClientRect();return q.bottom>10&&q.top<54&&q.left<x1&&q.right>x0&&q.height&&(e.checkVisibility?.({opacityProperty:true,visibilityProperty:true})??true)});
  const L=[];for(const fy of[.2,.4,.6,.8])for(const fx of[.03,.16,.3,.43,.57,.7,.84,.97])L.push(under(r.left+r.width*fx,10+44*fy));
  L.sort((a,b)=>a-b);const w=1.05/(L[30]+.05),k=(L[1]+.05)/.05;   /* найгірше місце, без поодиноких цяток */
  /* блок угорі екрана: сторінка студії бере його колір для смуги над сайтом */
  const now=tops.filter(e=>{const q=e.getBoundingClientRect();return q.top<=2&&q.bottom>2}).pop();tops.forEach(e=>e.classList.toggle('sz',e===now));
  lg.classList.toggle('dk',k>w);lg.classList.toggle('off',hit||Math.max(w,k)<2.8);
}
let te=0;const toneSoon=()=>{if(!tt)tt=setTimeout(tone,Math.max(0,90-(performance.now()-toned)));clearTimeout(te);te=setTimeout(tone,260)};   /* і ще раз, коли гортання стихло */
addEventListener('scroll',toneSoon,{passive:true});addEventListener('resize',toneSoon);addEventListener('load',toneSoon);
document.addEventListener('change',()=>setTimeout(tone,620));document.fonts?.ready.then(tone);tone();
window.KAVA={YOU};
}
/* ---------- «внести правки» (лише всередині сторінки студії) і поле над клавіатурою ---------- */
{
const app=document.getElementById('app'),signal=new AbortController().signal,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const at=s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top<innerHeight*.5&&r.bottom>innerHeight*.5};
const fit=STe?Ve(app,{send:STe,signal,calm,contact:KAVA.YOU.client?.contact||'',screen:()=>at('#scene')?'сцена':at('#choice')?'вибір':at('#fit')||at('.menu')?'під себе':'дія'}):null;
if(fit){fit();addEventListener('resize',fit);document.fonts?.ready.then(fit)}
We(app,signal);
}
