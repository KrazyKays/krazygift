'use strict';
(() => {
const TAU = Math.PI * 2;
K.TAU = TAU;
K.C = { ink:'#0f2a33', cream:'#fff3dc', sun:'#ffc53d', orange:'#f2743a', red:'#e5383b', sea:'#2fa58e', deep:'#0f4c5c' };
K.clamp = (v,a,b) => v<a?a:v>b?b:v;
K.lerp = (a,b,t) => a+(b-a)*t;
K.rng = seed => () => { seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
K.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Sauvegarde ---------- */
const KEY = 'loskrazy-v1';
K.save = { step:0, best:{}, mute:false, busted:0 };
try { Object.assign(K.save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch(e) {}
K.persist = () => { try { localStorage.setItem(KEY, JSON.stringify(K.save)); } catch(e) {} };

/* ---------- Canvas ---------- */
const cv = document.getElementById('cv'), g = cv.getContext('2d');
K.cv = cv; K.g = g; K.W = 390; K.H = 844; K.top = 0;
K.resize = () => {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio||1, 2.5);
  if (!r.width) return;
  cv.width = Math.round(r.width*d); cv.height = Math.round(r.height*d);
  K.H = Math.max(480, K.W*r.height/r.width);
  K.px = cv.width/K.W;
  K.top = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat-px')) || 0);
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top)';
  document.body.appendChild(probe);
  K.top = parseFloat(getComputedStyle(probe).paddingTop)*K.W/r.width || 0;
  probe.remove();
};
K.point = e => { const r = cv.getBoundingClientRect(); return { x:(e.clientX-r.left)*K.W/r.width, y:(e.clientY-r.top)*K.H/r.height }; };

/* ---------- Dessin ---------- */
K.rr = (g,x,y,w,h,r) => { r=Math.min(r,w/2,h/2); g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
K.box = (g,x,y,w,h,r,fill,lw=3,stroke=K.C.ink) => { K.rr(g,x,y,w,h,r); g.fillStyle=fill; g.fill(); if(lw){ g.lineWidth=lw; g.strokeStyle=stroke; g.stroke(); } };
K.dot = (g,x,y,r,fill,lw=0,stroke=K.C.ink) => { g.beginPath(); g.arc(x,y,r,0,TAU); g.fillStyle=fill; g.fill(); if(lw){ g.lineWidth=lw; g.strokeStyle=stroke; g.stroke(); } };
K.ell = (g,x,y,rx,ry,fill,lw=0,rot=0) => { g.beginPath(); g.ellipse(x,y,rx,ry,rot,0,TAU); g.fillStyle=fill; g.fill(); if(lw){ g.lineWidth=lw; g.strokeStyle=K.C.ink; g.stroke(); } };
K.poly = (g,pts,fill,lw=0) => { g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fillStyle=fill; g.fill(); if(lw){ g.lineWidth=lw; g.lineJoin='round'; g.strokeStyle=K.C.ink; g.stroke(); } };
K.text = (g,s,x,y,size,o={}) => {
  g.font = o.thin ? `700 ${size}px "Barlow Condensed",sans-serif` : `${size}px "Bowlby One",sans-serif`;
  g.textAlign = o.align||'center'; g.textBaseline = 'middle'; g.lineJoin='round';
  let sc = 1;
  if (o.max) { const w=g.measureText(s).width; if (w>o.max) sc=o.max/w; }
  g.save(); g.translate(x,y); g.scale(sc,sc);
  if (o.stroke!==0) { g.lineWidth=o.stroke||size*.24; g.strokeStyle=o.sc||K.C.ink; g.strokeText(s,0,0); }
  g.fillStyle=o.color||K.C.cream; g.fillText(s,0,0); g.restore();
};

/* ---------- Effets ---------- */
K.FX = class {
  constructor(){ this.p=[]; this.t=[]; this.sh=0; this.fl=null; }
  burst(x,y,n,colors,sp=220,size=6){ for(let i=0;i<n;i++){ const a=Math.random()*TAU,v=sp*(.3+Math.random()*.7); this.p.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:.4+Math.random()*.5,m:.9,s:size*(.5+Math.random()),c:colors[i%colors.length],r:Math.random()*6}); } }
  pop(s,x,y,size=24,color=K.C.sun){ this.t.push({s,x:K.clamp(x,70,K.W-70),y,size,color,l:1}); if(this.t.length>8) this.t.shift(); }
  shake(v){ if(!K.calm) this.sh=Math.max(this.sh,v); }
  flash(c,a=.45){ this.fl={c,a:K.calm?a*.5:a}; }
  update(dt){
    for(const p of this.p){ p.l-=dt; p.vy+=600*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.r+=6*dt; }
    this.p=this.p.filter(p=>p.l>0);
    for(const t of this.t){ t.l-=dt*1.1; t.y-=46*dt; } this.t=this.t.filter(t=>t.l>0);
    this.sh=Math.max(0,this.sh-dt*40); if(this.fl){ this.fl.a-=dt*1.6; if(this.fl.a<=0) this.fl=null; }
  }
  begin(g){ g.save(); if(this.sh) g.translate((Math.random()-.5)*this.sh,(Math.random()-.5)*this.sh); }
  end(g){
    for(const p of this.p){ g.save(); g.globalAlpha=K.clamp(p.l*3,0,1); g.translate(p.x,p.y); g.rotate(p.r); g.fillStyle=p.c; g.fillRect(-p.s/2,-p.s/2,p.s,p.s); g.restore(); }
    for(const t of this.t){ g.save(); g.globalAlpha=K.clamp(t.l*2.5,0,1); const s=1+Math.max(0,t.l-.85)*2.5; g.translate(t.x,t.y); g.scale(s,s); K.text(g,t.s,0,0,t.size,{color:t.color,max:K.W-40}); g.restore(); }
    g.restore();
    if(this.fl){ g.save(); g.globalAlpha=this.fl.a; g.fillStyle=this.fl.c; g.fillRect(0,0,K.W,K.H); g.restore(); }
  }
};

/* ---------- Son : tout est synthétisé ---------- */
let ac, master, noise;
const A = K.audio = {
  unlock(){
    if(!ac){
      const AC = window.AudioContext||window.webkitAudioContext; if(!AC) return;
      ac = new AC(); master = ac.createGain(); master.gain.value = K.save.mute?0:.5; master.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    }
    if(ac.state!=='running') ac.resume().catch(()=>{});
  },
  mute(m){ K.save.mute=m; K.persist(); if(master) master.gain.value=m?0:.5; },
  tone(f,d=.12,type='square',v=.2,to=0,at=0){ if(!ac) return; const t=at||ac.currentTime,o=ac.createOscillator(),n=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(to) o.frequency.exponentialRampToValueAtTime(to,t+d); n.gain.setValueAtTime(v,t); n.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(n).connect(master); o.start(t); o.stop(t+d+.02); },
  hiss(d=.1,v=.3,freq=2000,type='lowpass',at=0){ if(!ac) return; const t=at||ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),n=ac.createGain(); s.buffer=noise; f.type=type; f.frequency.value=freq; n.gain.setValueAtTime(v,t); n.gain.exponentialRampToValueAtTime(.001,t+d); s.connect(f).connect(n).connect(master); s.start(t,Math.random()*.5); s.stop(t+d+.02); },
  seq(notes,step=.09,type='square',v=.16){ if(!ac) return; notes.forEach((f,i)=>f&&A.tone(f,step*1.7,type,v,0,ac.currentTime+i*step)); },
  music(m){ // m = {bpm, bass:[demi-tons|null x16], lead:[...], type}
    A.stop(); if(!ac||!m) return; let i=0, next=ac.currentTime+.08; const st=60/m.bpm/4, hz=n=>55*Math.pow(2,n/12);
    A.timer=setInterval(()=>{ if(ac.state!=='running') return; if(next<ac.currentTime-.3) next=ac.currentTime+.05;
      while(next<ac.currentTime+.16){ const k=i%16, bar=(i>>4)%4, sh=(m.prog||[0,0,0,0])[bar];
        if(m.bass[k]!=null) A.tone(hz(m.bass[k]+sh),st*1.6,'triangle',.3,0,next);
        const l=m.lead[(i)%m.lead.length]; if(l!=null) A.tone(hz(l+sh+24),st*1.3,m.type||'square',.035,0,next);
        if(k%8===0) A.tone(130,.14,'sine',.5,42,next); if(k%8===4) A.hiss(.12,.14,1800,'bandpass',next); if(k%2===0) A.hiss(.03,.05,7000,'highpass',next);
        next+=st; i++; } },40);
  },
  stop(){ clearInterval(A.timer); A.timer=null; },
  suspend(){ if(ac&&ac.state==='running') ac.suspend().catch(()=>{}); }
};
K.sfx = {
  tap(){ A.tone(520,.06,'square',.1); }, sms(){ A.seq([880,1175],.07,'sine',.2); },
  count(){ A.tone(440,.12,'square',.16); }, go(){ A.tone(880,.3,'square',.18); },
  shot(){ A.hiss(.12,.5,2600); A.tone(320,.09,'sawtooth',.2,70); },
  hit(){ A.tone(700,.07,'square',.16,300); }, head(){ A.seq([1320,1760],.05,'triangle',.3); },
  hurt(){ A.tone(180,.25,'sawtooth',.28,60); A.hiss(.2,.3,700); }, miaou(){ A.tone(620,.16,'sawtooth',.13,980); setTimeout(()=>A.tone(960,.28,'sawtooth',.13,430),150); },
  box(){ A.seq([660,880,1100],.05,'square',.13); }, crash(){ A.hiss(.4,.6,900); A.tone(110,.3,'sawtooth',.3,40); },
  lane(){ A.hiss(.07,.1,3500,'bandpass'); }, siren(){ A.tone(620,.35,'sine',.07,880); setTimeout(()=>A.tone(880,.35,'sine',.07,620),350); },
  swish(){ A.hiss(.22,.35,4200,'bandpass'); A.tone(988,.14,'triangle',.18); }, rim(){ A.tone(410,.16,'triangle',.3,350); },
  bounce(){ A.tone(120,.1,'sine',.45,60); }, thrown(){ A.hiss(.12,.1,1200,'bandpass'); }, buzzer(){ A.tone(196,.8,'sawtooth',.22); },
  win(){ A.seq([523,659,784,1047,784,1047],.1,'square',.15); }, lose(){ A.seq([392,349,311,262],.16,'square',.14); },
  clunk(){ A.tone(90,.25,'square',.3,50); A.hiss(.1,.3,1500); }, atchoum(){ A.tone(300,.3,'sawtooth',.1,700); setTimeout(()=>{A.hiss(.5,.7,3000);},280); }
};
K.buzz = p => { if(!K.save.mute && navigator.vibrate) try{ navigator.vibrate(p); }catch(e){} };
K.fmt = (id,v) => id==='run' ? v.toFixed(2).replace('.',',')+' s' : Math.round(v).toLocaleString('fr-FR')+' pts';
K.better = (id,a,b) => b==null || (id==='run' ? a<b : a>b);
K.medal = (id,v) => { const m=K.config.medailles[id]; for(let i=0;i<3;i++) if(id==='run'?v<=m[i]:v>=m[i]) return i; return 3; };
})();
