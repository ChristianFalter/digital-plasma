/* Light від шейдера: де проходить бурштинова смуга, рахуємо тією самою формулою, що й plasma.js, без читання пікселів з відеокарти.
   Для кожної картки: --light-angle (куди рухається смуга), --light-pos (де вона на картці, 0…100), --light-power (наскільки близько). */
(()=>{
const bg=document.getElementById('bgfx'),hosts=[...document.querySelectorAll('[data-band]')];
const fr=Math.fround,K1=fr(123.34),K2=fr(456.21),K3=fr(45.32),fract=x=>x-Math.floor(x);
const h=(x,y)=>{x=fract(fr(x*K1));y=fract(fr(y*K2));const d=fr(x*fr(x+K3)+y*fr(y+K3));return fract(fr(fr(x+d)*fr(y+d)));};
const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=h(i,j),b=h(i+1,j),c=h(i,j+1),d=h(i+1,j+1);return a+(b-a)*u+(c+(d-c)*u-a-(b-a)*u)*v;};
const fb=(x,y)=>{let s=0,a=.5;for(let i=0;i<4;i++){s+=a*n(x,y);x=x*2.03+17.1;y=y*2.03+17.1;a*=.5;}return s;};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const SC=parseFloat(bg.getAttribute('scale'))||1,RG=parseFloat(bg.getAttribute('rings'))||3;
const field=(x,y,t)=>Math.hypot(x-.22*Math.sin(t*.17),(y+.72)*1.08)+(fb(x*1.6+t*.05,y*1.6+t*.05)-.5)*.35*SC;
/* смуга для точки екрана; REACH = як далеко від краю картки її ще видно, у висотах екрана */
const REACH=.26,E=.1;
function band(r,W,H,t){
  const x=((r.left+r.width/2)/W-.5)*W/H,y=.5-(r.top+r.height/2)/H,f=field(x,y,t);
  let gx=(field(x+E,y,t)-field(x-E,y,t))/(2*E),gy=(field(x,y+E,t)-field(x,y-E,t))/(2*E);const g=Math.hypot(gx,gy)||1;
  const ang=Math.atan2(gx,gy),len=Math.abs(r.width*Math.sin(ang))+Math.abs(r.height*Math.cos(ang));
  let best=0,rest=0,pos=100;
  for(let i=0;i<RG;i++){
    const q=fract(t*.075+i/RG)*2,off=(q-f)/g*H,far=Math.max(0,Math.abs(off)-len/2)/H;
    const w=ss(.1,.5,q)*(1-ss(1.3,2,q))*Math.exp(-(far*far)/(REACH*REACH));
    if(w>best){rest=best;best=w;pos=50+100*off/len;}else if(w>rest)rest=w;
  }
  return {ang,pos:Math.min(100,Math.max(0,pos)),power:best-rest};
}
function light(){
  const W=bg.clientWidth,H=bg.clientHeight,rs=hosts.map(e=>e.getBoundingClientRect());
  hosts.forEach((e,i)=>{const r=rs[i];if(r.bottom<-40||r.top>H+40)return;const b=band(r,W,H,bg.t),s=e.style;
    s.setProperty('--light-angle',b.ang.toFixed(3)+'rad');s.setProperty('--light-pos',b.pos.toFixed(1));s.setProperty('--light-power',b.power.toFixed(3));});
}
/* світло рахуємо на кожному другому кадрі шейдера (15 разів на секунду): смуга повільна, різниці не видно, а роботи вдвічі менше */
const draw=bg.draw;let k=0;bg.draw=function(){draw.call(this);if(this.gl&&(!this.run||++k%2))light();};
addEventListener('scroll',()=>{if(!bg.run)light();},{passive:true});
document.addEventListener('touchstart',()=>{},{passive:true}); /* iOS показує натиснутий стан (:active) лише так */
/* без WebGL смуги немає: лишається сталий кут із токена */
if(bg.gl) light(); else hosts.forEach(e=>e.style.setProperty('--light-power',1));
})();
