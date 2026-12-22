'use strict';
K.games = {};
(() => {
const {C,box,dot,ell,poly,text,clamp,lerp} = K, A = K.art;
const FIELD = 36; // secondes de fusillade avant le 1 contre 5

K.games.clutch = {
  music:{ bpm:112, bass:[0,null,null,0,null,null,3,null,0,null,null,0,null,5,3,null], lead:[null,null,12,null,null,15,null,null,null,12,null,null,10,null,null,null], prog:[0,0,-4,-2] },
  start(done){
    const H=K.H; this.done=done; this.fx=new K.FX(); this.t=0; this.score=0; this.streak=0; this.best=0; this.phase='field'; this.spawn=.5; this.gun={x:K.W/2,k:0}; this.shots=0; this.hits=0; this.heads=0; this.pt=0; this.last=-1;
    this.slots=[ // du plus loin au plus près ; y = ligne de couverture
      {x:78, y:H*.335,s:.72,win:1},{x:195,y:H*.335,s:.72,win:1},{x:312,y:H*.335,s:.72,win:1},
      {x:128,y:H*.52,s:.95},{x:282,y:H*.52,s:.95},
      {x:76, y:H*.73,s:1.25},{x:308,y:H*.73,s:1.25}
    ].map(o=>({...o,e:null}));
  },
  mult(){ return Math.min(3, 1+Math.floor(this.streak/5)*.5); },
  put(i,type,stay){ this.slots[i].e={type,p:0,age:0,stay,hp:type==='heavy'?2:1,st:'up',hurt:0}; },
  update(dt){
    this.fx.update(dt); this.t+=dt; this.pt+=dt; this.gun.k=Math.max(0,this.gun.k-dt*7);
    if(this.phase==='nose') return this.updNose(dt);
    if(this.phase==='end') { if(this.pt>2.1&&!this.fin){ this.fin=1; this.done({value:this.score,lines:[['Têtes',this.heads],['Précision',Math.round(100*this.hits/Math.max(1,this.shots))+' %'],['Meilleure série',this.best]]}); } return; }
    const diff=clamp(this.t/FIELD,0,1);
    if(this.phase==='field'){
      this.spawn-=dt;
      if(this.t>=FIELD){ if(this.slots.every(s=>!s.e)){ this.phase='warn'; this.pt=0; K.sfx.siren(); } }
      else if(this.spawn<=0){
        const free=this.slots.map((s,i)=>i).filter(i=>!this.slots[i].e&&i!==this.last);
        if(free.length>2){ const i=free[Math.random()*free.length|0], r=Math.random(); this.last=i;
          const type=r<.17?(Math.random()<.5?'zumba':'colette'):r<.17+diff*.25?'heavy':'brick';
          this.put(i,type,type==='heavy'?lerp(2.7,1.9,diff):lerp(2.1,1.15,diff)); }
        this.spawn=lerp(1.05,.48,diff)*(.8+Math.random()*.4);
      }
    } else if(this.phase==='warn'){ if(this.pt>1.7){ this.phase='clutch'; this.pt=0; this.kills=0; [0,2,3,4,5].forEach((i,k)=>this.put(i,'brick',2+k*.75)); } }
    else if(this.phase==='clutch'&&this.slots.every(s=>!s.e)){
      if(this.kills===5){ this.score+=1500; this.fx.pop('CLUTCH ! +1500',K.W/2,K.H*.45,34); K.sfx.win(); }
      this.phase='toNose'; this.pt=0; }
    else if(this.phase==='toNose'&&this.pt>1.5){ this.phase='nose'; this.pt=0; this.round=0; this.out=0; this.cur=0; this.newZone(); }
    for(const s of this.slots){ const e=s.e; if(!e) continue; e.hurt=Math.max(0,e.hurt-dt);
      if(e.st==='up'){ e.p=Math.min(1,e.p+dt*6.5); e.age+=dt;
        if(e.age>=e.stay){ if(e.type==='brick'||e.type==='heavy'){ this.score=Math.max(0,this.score-150); this.streak=0; this.fx.flash(C.red); this.fx.shake(14); this.fx.pop('TOUCHÉ -150',s.x,s.y-90*s.s,20,C.red); K.sfx.hurt(); K.buzz(90); } e.st='down'; } }
      else { e.p-=dt*(e.st==='dead'?5:6); if(e.p<=0) s.e=null; } }
  },
  newZone(){ this.zw=[.24,.19,.14][this.round]; this.zx=.14+Math.random()*(.72-this.zw); this.wait=0; this.cs=[.95,1.25,1.6][this.round]; },
  updNose(dt){
    if(this.wait>0){ this.wait-=dt; this.out=lerp(this.out,this.round,1-Math.pow(.002,dt)); if(this.wait<=0){ if(this.round>=3){ this.phase='end'; this.pt=0; K.sfx.atchoum(); K.buzz([60,40,200]); this.fx.shake(24); this.fx.burst(K.W/2-38,K.H*.5,46,['#2f7fd6',C.cream,'#9fd36a'],420,9); } else this.newZone(); } }
    else this.cur+=dt*this.cs;
  },
  curX(){ const c=this.cur%2; return c<1?c:2-c; },
  down(x,y){
    if(this.phase==='end'||this.phase==='toNose'||this.phase==='warn') return;
    if(this.phase==='nose'){ if(this.wait>0||this.pt<.5) return; const d=Math.abs(this.curX()-(this.zx+this.zw/2))/(this.zw/2);
      if(d<=1){ const p=d<.35; const v=p?1000:600; this.score+=v; this.fx.pop((p?'PARFAIT +':'ÇA GLISSE +')+v,K.W/2,K.H*.32,28); K.sfx.head(); K.buzz(30); } else { this.fx.pop('AÏE ! DOUCEMENT !',K.W/2,K.H*.32,28,C.red); K.sfx.hurt(); this.fx.shake(12); }
      this.round++; this.wait=.8; return; }
    this.shots++; this.gun.x=x; this.gun.y=y; this.gun.k=1; K.sfx.shot();
    for(let i=this.slots.length-1;i>=0;i--){ const s=this.slots[i], e=s.e; if(!e||e.st!=='up'||e.p<.25) continue;
      if(!s.win ? y>s.y+4 : y>s.y+4) continue;
      const rise=(1-e.p)*112*s.s, dx=(x-s.x)/s.s, dy=(y-s.y-rise)/s.s, cat=e.type==='zumba'||e.type==='colette';
      if(Math.abs(dx)>42||dy<-116||dy>6) continue;
      if(cat){ this.score=Math.max(0,this.score-500); this.streak=0; e.st='down'; this.fx.pop(K.config.chats[e.type].nom.toUpperCase()+' ?! -500',s.x,s.y-100*s.s,22,C.red); K.sfx.miaou(); K.buzz([40,40,40]); return; }
      const head=dy<-54; this.hits++; e.hp-=head?2:1; e.hurt=.1;
      if(e.hp>0){ K.sfx.hit(); this.fx.burst(x,y,6,['#8b9aa1',C.cream],160,5); e.age=Math.max(0,e.age-.35); return; }
      this.streak++; this.best=Math.max(this.best,this.streak); if(head) this.heads++; if(this.phase==='clutch') this.kills++;
      const v=Math.round((head?200:100)*this.mult()*(e.type==='heavy'?1.5:1)); this.score+=v; e.st='dead';
      this.fx.pop((head?'TÊTE +':'+')+v,s.x,s.y-104*s.s,head?24:19,head?C.sun:C.cream); this.fx.burst(x,y,head?16:9,[e.type==='heavy'?'#2f7fd6':C.red,C.sun,C.cream],260,8); head?K.sfx.head():K.sfx.hit(); K.buzz(15);
      if(this.streak%5===0&&this.streak<=20) this.fx.pop('SÉRIE ×'+String(this.mult()).replace('.',','),K.W/2,K.H*.42,30);
      return; }
    this.streak=Math.max(0,this.streak-3); this.fx.burst(x,y,5,['#d9b98a',C.cream],130,5);
  },
  target(g,s){ const e=s.e; if(!e) return; g.save(); g.beginPath(); s.win?g.rect(s.x-40,s.y-92,80,92):g.rect(s.x-90,s.y-190,180,190); g.clip();
    const y=s.y+(1-e.p)*112*s.s; g.globalAlpha=1;
    if(e.type==='zumba'||e.type==='colette') A.cat(g,s.x,y+4,s.s*.98,K.config.chats[e.type],{t:this.t,arms:.75*e.p});
    else A.brick(g,s.x,y,s.s,{heavy:e.type==='heavy',hp:e.hp,hurt:e.hurt>0||e.st==='dead',aim:e.age/e.stay});
    g.restore();
    if(e.st==='up'&&(e.type==='brick'||e.type==='heavy')){ const k=1-e.age/e.stay, bw=50*s.s; g.fillStyle=C.ink; g.fillRect(s.x-bw/2-2,s.y-116*s.s-3,bw+4,8); g.fillStyle=k<.35?C.red:C.sun; g.fillRect(s.x-bw/2,s.y-116*s.s-1,bw*k,4); }
  },
  draw(g){
    const H=K.H,W=K.W,S=this.slots; this.fx.begin(g);
    if(this.phase==='nose'||this.phase==='end') this.drawNose(g); else {
      A.sky(g,H*.3); A.skyline(g,H*.2,31,'#a5472f',H*.1);
      // façade
      g.fillStyle='#e9b872'; g.fillRect(-20,H*.17,W+40,H*.32); g.fillStyle='#d79c55'; for(let i=0;i<9;i++) g.fillRect(-20+((i*97)%W),H*.2+((i*53)%(H*.26)),34,9);
      g.fillStyle=C.sea; g.fillRect(-20,H*.155,W+40,14); g.fillStyle=C.ink; g.fillRect(-20,H*.155+14,W+40,4);
      for(let i=0;i<3;i++){ const s=S[i]; box(g,s.x-44,s.y-96,88,100,6,'#8a5130',4); g.fillStyle='#123c47'; g.fillRect(s.x-38,s.y-90,76,92); this.target(g,s); box(g,s.x-50,s.y,100,12,3,C.cream,4); }
      // auvents et rue
      for(let i=0;i<8;i++) poly(g,[[i*52-12,H*.385],[i*52+40,H*.385],[i*52+34,H*.425],[i*52-18,H*.425]],i%2?C.cream:C.red,3);
      g.fillStyle='#c88b4a'; g.fillRect(-20,H*.49,W+40,H); poly(g,[[90,H*.49],[300,H*.49],[W+60,H+20],[-60,H+20]],'#dba764');
      text(g,'TASTY CROUSTY',W/2,H*.456,17,{color:C.sun});
      for(const i of [3,4]){ const s=S[i]; this.target(g,s); this.crate(g,s.x-52,s.y,104,H*.085,'#b5703a'); }
      for(const i of [5,6]){ const s=S[i]; this.target(g,s); if(i===5) this.crate(g,s.x-72,s.y,144,H*.13,'#9a5a2c'); else { box(g,s.x-70,s.y,144,H*.13,6,C.sea,4.5); for(let k=0;k<5;k++) box(g,s.x-58+k*26,s.y+12,10,H*.13-24,3,'#23806f',0); } }
      // gants et blaster
      const a=clamp((this.gun.x-W/2)/W,-.5,.5), k=this.gun.k*18; g.save(); g.translate(W/2+a*70,H+18+k); g.rotate(a*.75);
      box(g,-17,-124,34,80,8,'#41606b',4.5); box(g,-9,-140,18,24,4,C.ink,0); box(g,-23,-84,46,96,10,C.red,4.5); box(g,-5,-133,10,9,2,C.sun,2.5); ell(g,-26,-28,21,26,'#f7ab42',4.5,.3); ell(g,27,-18,21,26,'#f7ab42',4.5,-.3);
      if(this.gun.k>.55){ for(let i=0;i<8;i++){ const q=i/8*K.TAU; poly(g,[[Math.cos(q-.25)*9,-146+Math.sin(q-.25)*9],[Math.cos(q)*34,-146+Math.sin(q)*34],[Math.cos(q+.25)*9,-146+Math.sin(q+.25)*9]],i%2?C.sun:C.cream); } } g.restore();
      if(this.gun.k>0&&this.gun.y){ g.globalAlpha=this.gun.k; dot(g,this.gun.x,this.gun.y,5,C.cream,3); A.arc(g,this.gun.x,this.gun.y,16,0,K.TAU,3,C.cream); g.globalAlpha=1; }
      if(this.phase==='warn'){ text(g,'1 CONTRE 5',W/2,H*.42,46,{color:C.red,max:W-30}); text(g,'Personne ne t’aidera.',W/2,H*.48,24,{thin:1}); }
      if(this.phase==='toNose') text(g,'LA DERNIÈRE EST DANS LE NEZ',W/2,H*.55,24,{max:W-30});
    }
    this.fx.end(g); this.hud(g);
  },
  crate(g,x,y,w,h,c){ box(g,x,y,w,h,5,c,4.5); g.save(); K.rr(g,x+3,y+3,w-6,h-6,3); g.clip(); A.line(g,[[x,y+h],[x+w,y]],12,'#7d4622'); A.line(g,[[x+3,y+9],[x+w-3,y+9]],9,'#c98a50'); A.line(g,[[x+3,y+h-9],[x+w-3,y+h-9]],9,'#7d4622'); g.restore(); K.rr(g,x,y,w,h,5); g.lineWidth=4.5; g.strokeStyle=C.ink; g.stroke(); },
  drawNose(g){ const H=K.H,W=K.W,cy=H*.4, end=this.phase==='end', q=end?Math.min(1,this.pt*1.5):0;
    g.fillStyle='#f0ab7c'; g.fillRect(-30,-30,W+60,H+60);
    ell(g,58,cy-170,62,40,C.cream,5); ell(g,W-58,cy-170,62,40,C.cream,5); const lk=end?-8:12; dot(g,58+(end?0:22),cy-170+lk,21,C.ink); dot(g,W-58-(end?0:22),cy-170+lk,21,C.ink); dot(g,65+(end?0:22),cy-178+lk,6,C.cream); dot(g,W-51-(end?0:22),cy-178+lk,6,C.cream);
    g.lineWidth=5; g.strokeStyle=C.ink; g.beginPath(); g.moveTo(W/2-44,cy-130); g.bezierCurveTo(W/2-56,cy-10,W/2-120,cy,W/2-112,cy+72); g.bezierCurveTo(W/2-104,cy+122,W/2-50,cy+116,W/2-28,cy+96); g.quadraticCurveTo(W/2,cy+124,W/2+28,cy+96); g.bezierCurveTo(W/2+50,cy+116,W/2+104,cy+122,W/2+112,cy+72); g.bezierCurveTo(W/2+120,cy,W/2+56,cy-10,W/2+44,cy-130); g.fillStyle='#f7bd90'; g.fill(); g.stroke();
    ell(g,W/2-52,cy+76,32,23,'#6e2a2a',5,.2); ell(g,W/2+52,cy+76,32,23,'#6e2a2a',5,-.2);
    // la brique : sort un peu à chaque manche, puis s'envole
    const o=this.out||0, bx=W/2-52-q*30, by=cy+76+o*15+q*q*H*.9; 
    g.save(); if(!end){ g.beginPath(); g.ellipse(W/2-52,cy+76,30,21,.2,0,K.TAU); g.rect(0,cy+70,W,H); g.clip(); }
    g.translate(bx,by); g.rotate(-.12+q*9+(this.wait>0?Math.sin(this.t*50)*.05:0)); const z=1+q*1.6; g.scale(z,z); box(g,-25,-26,50,36,4,'#2f7fd6',4.5); box(g,-18,10,14,9,2,'#2f7fd6',4); box(g,5,10,14,9,2,'#2f7fd6',4); dot(g,-8,-9,3.5,C.ink); dot(g,9,-9,3.5,C.ink); A.line(g,[[-5,1],[6,1]],3); g.restore();
    if(end){ text(g,'ATCHOUM !',W/2,H*.2,54,{color:C.sun,max:W-40}); text(g,'LEGO DÉSAMORCÉ',W/2,H*.27,24); return; }
    const y=H*.74,x0=40,w=W-80; text(g,'EXTRACTION '+Math.min(3,this.round+1)+'/3',W/2,y-56,26); text(g,'Touche l’écran dans la zone verte',W/2,y-26,20,{thin:1,color:C.ink,stroke:0});
    box(g,x0-5,y-5,w+10,46,10,C.ink,0); box(g,x0,y,w,36,6,'#c9d6d2',0);
    if(this.round<3||this.wait>0){ g.fillStyle=C.sea; g.fillRect(x0+this.zx*w,y,this.zw*w,36); g.fillStyle=C.sun; g.fillRect(x0+(this.zx+this.zw*.325)*w,y,this.zw*.35*w,36); }
    box(g,x0+this.curX()*w-4,y-10,8,56,3,C.red,3);
  },
  hud(g){ const y=K.top+34; text(g,Math.round(this.score).toLocaleString('fr-FR'),K.W/2,y,30); if(this.phase==='field'){ text(g,String(Math.max(0,Math.ceil(FIELD-this.t))),K.W-18,y,26,{align:'right',color:FIELD-this.t<6?C.red:C.cream}); }
    if(this.mult()>1) text(g,'×'+String(this.mult()).replace('.',','),K.W/2,y+32,20,{color:C.sun}); }
};
})();
