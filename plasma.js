/*! digital-plasma.js — WebGL wave gradient web component (Digital plasma). No dependencies.
   Копія з vohnyk.co. Відмінності: start = з якої секунди руху починати (і нерухомий кадр для «Зменшити рух»), клас on після першого кадру,
   без WebGL лишається тло зі стилів сторінки, на прихованій вкладці рух зупиняється, fps = найбільше кадрів за секунду (менше витрачає батарею). */
(() => {
  if (customElements.get('digital-plasma')) return;
  const ATTR = ['colors','background','speed','rings','ring-width','iridescence','edge-glow','flow','particles','mesh','grain','scale','quality','seed'];
  const DEF = {colors:'#3a1cff,#1e8bff,#ff3d7f,#ff8a2b,#ffd49a',background:'#111116',speed:1,rings:3,'ring-width':.16,iridescence:.7,'edge-glow':.6,flow:.5,particles:.5,mesh:0,grain:.05,scale:1,quality:1,seed:0};
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
varying vec2 v;uniform vec2 R;uniform float T,RG,RW,IR,EG,FL,PT,MS,GR,SC,SD;uniform vec3 C[5];uniform vec3 BG;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 pal(float t){t=fract(t)*5.;vec3 c=mix(C[0],C[1],clamp(t,0.,1.));c=mix(c,C[2],clamp(t-1.,0.,1.));c=mix(c,C[3],clamp(t-2.,0.,1.));c=mix(c,C[4],clamp(t-3.,0.,1.));return mix(c,C[0],clamp(t-4.,0.,1.));}
void main(){
 float a=R.x/R.y;vec2 p=v-.5;p.x*=a;float t=T+SD*37.;
 vec2 w=vec2(fb(p*1.6+t*.05),fb(p*1.6-t*.04+7.3))-.5;
 vec2 q=p*.85*SC+w*1.1;
 float m=fb(q+vec2(t*.07,-t*.05))*1.2+fb(q*1.3+vec2(-t*.05,t*.06)+3.)*.7;
 vec3 col=mix(BG,pal(m+t*.015),MS);
 vec2 c=vec2(.22*sin(t*.17),-.72);
 float d0=length((p-c)*vec2(1.,1.08))+w.x*.35*SC;
 float rm=0.;
 for(int i=0;i<5;i++){
  float fi=float(i);if(fi>=RG)break;
  float r=fract(t*.075+fi/RG)*2.;
  float d=d0-r;float wd=RW*(.55+.5*r);
  float fd=smoothstep(.1,.5,r)*(1.-smoothstep(1.3,2.,r));
  float b=exp(-(d*d)/(wd*wd));
  vec3 ir=.5+.5*cos(6.2831*(d/wd*.32+fi*.21+vec3(0.,.33,.67)));
  vec3 cc=mix(pal(d/wd*.12+fi*.27+t*.02),ir*1.1,IR*.6);
  float wake=smoothstep(0.,-.5,d)*smoothstep(-1.,-.25,d)*.14;
  col+=cc*(b+wake*(1.-MS*.7))*fd*(1.-MS*.45);
  col*=1.-smoothstep(-.02,-.7,d)*smoothstep(-1.6,-.6,d)*.25*fd*(1.-MS);
  rm=max(rm,b*fd);
 }
 vec2 e=min(v,1.-v);e.x*=a;float ed=min(e.x,e.y);
 float en=fb(v*vec2(3.,2.)+vec2(t*.12,-t*.08));
 col+=pal(v.x*.45-v.y*.35+t*.04+en*.6)*exp(-ed/(.02+.06*en))*EG*.9;
 float sc=max(.075+.045*sin(v.x*a*9.+t*1.1)+.03*sin(v.x*a*17.-t*1.7)+.05*en,.02);
 col+=pal(v.x*.6+t*.05+.5)*smoothstep(sc,0.,v.y)*FL*.9;
 vec2 g=v*vec2(a,1.)*55.;vec2 id=floor(g),f=fract(g)-.5;float k=h(id+SD);
 vec2 o=vec2(h(id+1.7),h(id+5.3))-.5;float sd=length(f-o*.7);
 float s=smoothstep(.13,0.,sd)*step(1.-.4*PT,k)*(.45+.55*sin(t*3.+k*60.));
 col+=s*(.12+1.6*rm)*mix(vec3(1.),pal(k),.55)*PT;
 col+=(h(v*R+fract(T)*91.)-.5)*GR;
 col=max(col,0.);vec3 hi=.72+.28*(1.-exp(-(col-.72)/.28));col=mix(col,hi,step(.72,col));
 gl_FragColor=vec4(col,1.);
}`;
  const hex = s => { s=(s||'').trim().replace('#',''); if(s.length===3) s=s.replace(/./g,'$&$&'); const n=parseInt(s,16)||0; return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]; };
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  class IG extends HTMLElement {
    static get observedAttributes(){ return ATTR; }
    constructor(){ super(); const r=this.attachShadow({mode:'open'});
      r.innerHTML='<style>:host{display:block;position:relative;overflow:hidden;isolation:isolate}canvas{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:-1;border-radius:inherit}</style><canvas part="canvas"></canvas><slot></slot>';
      this.cv=r.querySelector('canvas'); this.gapMs=this.hasAttribute('fps')?1000/parseFloat(this.getAttribute('fps'))-2:0; this.t=parseFloat(this.getAttribute('start'))||0; this.run=false; this.vis=true; this.user=true; }
    get(k){ const a=this.getAttribute(k); return a==null?DEF[k]:(k==='colors'||k==='background'?a:parseFloat(a)); }
    connectedCallback(){ if(!this.gl) this.init(); this.ro=new ResizeObserver(()=>this.size()); this.ro.observe(this);
      this.io=new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;this.sync();}); this.io.observe(this); this.hid=()=>this.sync(); document.addEventListener('visibilitychange',this.hid); RM.addEventListener&&RM.addEventListener('change',this.hid); this.size(); this.sync(); }
    disconnectedCallback(){ this.ro&&this.ro.disconnect(); this.io&&this.io.disconnect(); document.removeEventListener('visibilitychange',this.hid); RM.removeEventListener&&RM.removeEventListener('change',this.hid); this.stop(); }
    attributeChangedCallback(){ if(this.gl){ this.uni(); if(!this.run) this.draw(); } }
    pause(){ this.user=false; this.sync(); } play(){ this.user=true; this.sync(); }
    init(){ const gl=this.cv.getContext('webgl',{antialias:false,premultipliedAlpha:false});
      if(!gl) return;
      this.gl=gl; const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o;};
      const pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const l=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
      this.u={}; ['R','T','RG','RW','IR','EG','FL','PT','MS','GR','SC','SD','C','BG'].forEach(k=>this.u[k]=gl.getUniformLocation(pr,k));
      this.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.stop();this.gl=null;this.classList.remove('on');});
      this.cv.addEventListener('webglcontextrestored',()=>{this.init();this.size();this.sync();});
      this.uni(); }
    uni(){ const gl=this.gl,u=this.u; if(!gl) return; const c=this.get('colors').split(',').map(hex); while(c.length<5) c.push(c[c.length-1]||[1,1,1]);
      gl.uniform3fv(u.C,new Float32Array(c.slice(0,5).flat())); gl.uniform3fv(u.BG,hex(this.get('background')));
      [['RG','rings'],['RW','ring-width'],['IR','iridescence'],['EG','edge-glow'],['FL','flow'],['PT','particles'],['MS','mesh'],['GR','grain'],['SC','scale'],['SD','seed']].forEach(([a,b])=>gl.uniform1f(u[a],this.get(b)));
      this.sp=this.get('speed'); }
    size(){ if(!this.gl) return; const q=Math.min(Math.max(this.get('quality'),.25),1), d=Math.min(devicePixelRatio||1,1.5)*q;
      const w=Math.max(1,Math.round(this.clientWidth*d)), h=Math.max(1,Math.round(this.clientHeight*d));
      if(this.cv.width!==w||this.cv.height!==h){ this.cv.width=w; this.cv.height=h; this.gl.viewport(0,0,w,h); } this.draw(); }
    draw(){ const gl=this.gl; if(!gl) return; gl.uniform2f(this.u.R,this.cv.width,this.cv.height); gl.uniform1f(this.u.T,this.t); gl.drawArrays(gl.TRIANGLES,0,3); this.classList.add('on'); }
    sync(){ (this.user&&this.vis&&!document.hidden&&!RM.matches)?this.start():this.stop(); }
    start(){ if(this.run||!this.gl) return; this.run=true; let last=performance.now();
      const f=now=>{ if(!this.run) return; if(now-last<this.gapMs){ this.raf=requestAnimationFrame(f); return; } this.t+=Math.min(now-last,50)/1000*this.sp; last=now; this.draw(); this.raf=requestAnimationFrame(f); };
      this.raf=requestAnimationFrame(f); }
    stop(){ this.run=false; cancelAnimationFrame(this.raf); }
  }
  customElements.define('digital-plasma', IG);
})();
