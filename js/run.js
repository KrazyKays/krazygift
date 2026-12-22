'use strict';
(() => {
const {C,box,dot,text,clamp,lerp} = K, A = K.art;
const LEN=29500, LANES=[105,195,285], EDGE=88;
const SIGNS=['TASTY CROUSTY : 2 KM','MUSÉE DU LEGO DANS LE NEZ','LIT SQUATTÉ 2 ANS : ON N’OUBLIE PAS','ZUMBA & COLETTE, MAIRES DE LOS KRAZY','ONE PIECE : TOUT DROIT','URGENCES NASALES, SORTIE 1','TASTY CROUSTY : DEMI-TOUR !'];
const COLS=['#3f8fb5','#efe6d2','#8c6bb0','#5f9e55','#c9743b'];

K.games.run = {
  follow:true, // la voiture suit la position exacte du pouce
  music:{ bpm:138, bass:[0,null,0,12,0,null,0,10,0,null,0,12,0,7,10,12], lead:[12,null,null,15,null,null,17,null,null,15,null,12,null,null,10,null], prog:[0,0,3,-2], type:'sawtooth' },
  start(done){
    this.done=done; this.fx=new K.FX(); this.t=0; this.d=0; this.v=260; this.lane=1; this.x=this.tx=LANES[1]; this.tilt=0; this.stars=0; this.inv=0; this.boost=0; this.n=0; this.meals=0; this.total=0; this.crashes=0; this.over=0; this.shown=0; this.sir=0; this.obs=[]; this.items=[]; this.skids=[];
    // même tracé à chaque partie : les temps sont comparables
    const r=K.rng(666), pick=a=>a[r()*a.length|0]; let z=1100, free=1, lastTwo=false;
    while(z<LEN-700){ const k=z/LEN; free=(free+(r()<.5?1:2))%3; const others=[0,1,2].filter(l=>l!==free);
      const add=(l,type)=>this.obs.push({z,l,type,c:pick(COLS),hit:0});
      const q=r();
      if(q<.18+k*.12){ this.obs.push({z,l:others[0],l2:others[1],type:'block',hit:0}); if(others[1]-others[0]===2){ const b=this.obs.pop(); add(b.l,'bed'); add(b.l2,'police'); } }
      else if(q<.5+k*.25){ others.forEach(l=>add(l,r()<.25?'bed':r()<.3?'taxi':'car')); }
      else add(pick(others),r()<.4?'bed':r()<.5?'taxi':'car');
      if(r()<.62){ this.items.push({z:z+(r()<.5?0:190),l:free}); this.total++; }
      z+=lerp(650,510,k)+r()*110; }
    this.signs=SIGNS.map((s,i)=>({s,z:1500+i*(LEN-3000)/(SIGNS.length-1)}));
  },
  py(){ return K.H-Math.max(170,K.H*.23); },
  go(dir){ if(this.over) return; const n=clamp(this.lane+dir,0,2); if(n!==this.lane){ this.lane=n; this.tx=LANES[n]; K.sfx.lane(); } },
  down(x){ this.move(x); },
  move(x){ if(this.over) return; this.tx=clamp(x,EDGE,K.W-EDGE); this.lane=clamp(Math.round((this.tx-LANES[0])/90),0,2); },
  key(k){ if(k==='ArrowLeft') this.go(-1); if(k==='ArrowRight') this.go(1); },
  update(dt){
    this.fx.update(dt); this.shown=lerp(this.shown,this.stars,1-Math.pow(.02,dt));
    if(this.over){ this.over+=dt; if(this.busted) this.v*=Math.pow(.05,dt); this.d+=this.v*dt; if(this.over>2.2&&!this.fin){ this.fin=1; this.done(this.busted?{busted:true}:{value:this.t,lines:[['Tasty Crousty',this.meals+' / '+this.total],['Chocs',this.crashes]]}); } return; }
    this.t+=dt; this.inv=Math.max(0,this.inv-dt); this.boost=Math.max(0,this.boost-dt);
    const top=lerp(470,590,clamp(this.d/LEN,0,1))*(this.boost>0?1.26:1); this.v+=clamp(top-this.v,-500*dt,340*dt); this.d+=this.v*dt;
    const px=this.x; this.x+=clamp(this.tx-this.x,-1500*dt,1500*dt); this.tilt=lerp(this.tilt,clamp((this.x-px)/dt/640,-1,1)*.24,1-Math.pow(.0001,dt));
    if(this.stars>0){ this.sir-=dt; if(this.sir<=0){ this.sir=2.8-this.stars*.3; K.sfx.siren(); } }
    for(const o of this.obs){ if(o.z<this.d-300||o.hit) continue; if(o.z>this.d+1000) break; if(o.type==='car'||o.type==='taxi') o.z+=55*dt;
      const ox=o.type==='block'?(LANES[o.l]+LANES[o.l2])/2:LANES[o.l], hw=o.type==='block'?88:27, hh=o.type==='block'?16:44;
      if(!this.inv&&Math.abs(o.z-this.d)<hh+42&&Math.abs(ox-this.x)<hw+10){ o.hit=1; this.crash(o); } }
    for(const i of this.items){ if(i.got||Math.abs(i.z-this.d)>62||Math.abs(LANES[i.l]-this.x)>46) continue; i.got=1; this.meals++; this.n++; this.boost=1.3; K.sfx.box(); K.buzz(12); const y=this.py()-40; this.fx.burst(this.x,y,10,['#d9822b',C.cream,C.sun],230,7);
      if(this.n%5===0&&this.stars>0){ this.stars--; this.fx.pop('UNE ÉTOILE DE MOINS',K.W/2,y-60,22); } else this.fx.pop(['CROUSTY !','MIAM !','BOOST !'][this.meals%3],this.x,y-40,20); }
    if(this.d>=LEN){ this.over=.01; K.sfx.win(); this.fx.burst(K.W/2,K.H*.5,60,[C.sun,C.red,C.sea,C.cream],460,10); }
  },
  crash(o){ this.crashes++; this.t+=2; this.fx.pop('+2 s',K.W/2,K.top+90,26,C.red); this.stars++; this.n=0; this.inv=1.3; this.boost=0; this.v=130; this.fx.shake(22); this.fx.flash(C.red,.35); K.sfx.crash(); K.buzz(140); this.fx.burst(this.x,this.py()-40,18,[C.cream,C.sun,'#8b9aa1'],300,8);
    this.fx.pop(o.type==='bed'?'COMME À L’ÉPOQUE !':o.type==='block'?'BARRAGE !':o.type==='police'?'PAS LA POLICE !':'CONSTAT À L’AMIABLE ?',K.W/2,this.py()-130,22,C.cream);
    if(this.stars>=5){ this.over=.01; this.busted=true; K.sfx.lose(); } },
  draw(g){
    const H=K.H,W=K.W,py=this.py(),d=this.d,sy=z=>py-(z-d); this.fx.begin(g);
    g.fillStyle='#e9b872'; g.fillRect(-20,-20,W+40,H+40);
    // bas-côtés : toits et palmiers
    const step=190; for(let i=Math.floor((d-(H-py)-200)/step);i*step<d+py+200;i++){ const r=K.rng(i*77+5), y=sy(i*step);
      for(const side of [0,1]){ const x=side?W-44:-26, c=['#d9704a','#4f97a3','#c9a04e','#b85a5a'][r()*4|0]; box(g,x,y-150,70,138,4,c,4); box(g,x+14,y-134,42,30,3,'rgba(255,243,220,.35)',0); const pr=r(); if(pr>.35) A.palmTop(g,side?W-52:52,y-6,.62,pr*6); } }
    g.fillStyle=C.cream; g.fillRect(54,-20,W-108,H+40); g.fillStyle='#3c4a50'; g.fillRect(60,-20,W-120,H+40);
    g.fillStyle=C.sun; for(const x of [149,239]) for(let y=((d%80)-80);y<H+80;y+=80) g.fillRect(x-1,y,4,40);
    // arrivée
    const fy=sy(LEN); if(fy>-80&&fy<H+80){ for(let i=0;i<10;i++) for(let j=0;j<2;j++){ g.fillStyle=(i+j)%2?C.ink:C.cream; g.fillRect(60+i*27,fy-j*20,27,20); } }
    for(const i of this.items){ if(i.got||i.z<d-300||i.z>d+py+80) continue; const y=sy(i.z); g.globalAlpha=.35; dot(g,LANES[i.l],y+4,32,C.sun); g.globalAlpha=1; A.bowl(g,LANES[i.l],y,1.05+Math.sin(this.t*7)*.06); }
    for(const o of this.obs){ if(o.z<d-300||o.z>d+py+90) continue; const y=sy(o.z),x=LANES[o.l]; if(o.type==='bed') A.bed(g,x,y,.98); else if(o.type==='block') A.barrier(g,(x+LANES[o.l2])/2,y,170); else A.car(g,x,y,1,o.type==='police'?C.ink:o.type==='taxi'?C.sun:o.c,{police:o.type==='police',taxi:o.type==='taxi',t:this.t,rot:o.type==='police'?1.2:0}); }
    // la police colle plus fort à chaque étoile
    if(this.shown>.05){ const cy=py+lerp(210,this.busted?86:104,clamp(this.shown/4,0,1)); A.car(g,clamp(this.x+Math.sin(this.t*2)*22,90,300),cy+Math.sin(this.t*5)*5,1,C.ink,{police:true,t:this.t+this.over}); if(this.shown>2.5) A.car(g,clamp(this.x-86+Math.sin(this.t*1.6)*14,90,300),cy+46,1,C.ink,{police:true,t:this.t+.2+this.over}); }
    if(this.boost>0){ for(const k of [-13,13]) K.poly(g,[[this.x+k-8,py+46],[this.x+k+8,py+46],[this.x+k,py+72+Math.random()*24]],Math.random()>.4?C.sun:C.orange,0); }
    if(!(this.inv>0&&Math.sin(this.t*40)>0)) A.car(g,this.x,py,1.02,C.red,{me:true,rot:this.tilt});
    for(const s of this.signs){ const y=sy(s.z); if(y<-60||y>H+60) continue; g.fillStyle='rgba(0,0,0,.22)'; g.fillRect(60,y+30,W-120,10); box(g,46,y-23,W-92,46,5,'#1c7a63',4.5); text(g,s.s,W/2,y+1,19,{stroke:0,max:W-120}); }
    if(this.busted) { text(g,'ATTRAPÉ',W/2,H*.38,58,{color:C.red,max:W-40}); text(g,'Ils ont mangé la preuve.',W/2,H*.45,24,{thin:1}); }
    else if(this.over){ text(g,'LIVRÉ !',W/2,H*.38,60,{color:C.sun}); text(g,'Encore tiède.',W/2,H*.45,24,{thin:1}); }
    this.fx.end(g); this.hud(g);
  },
  hud(g){ const y=K.top+34,W=K.W; text(g,this.t.toFixed(1).replace('.',','),W/2,y,30);
    for(let i=0;i<5;i++){ const x=W-22-i*20, on=i<this.stars; K.poly(g,[...Array(10)].map((_,k)=>{ const a=k/10*K.TAU-Math.PI/2,q=k%2?4.4:10; return [x+Math.cos(a)*q,y+Math.sin(a)*q]; }),on?C.sun:'rgba(15,42,51,.35)',on?3:0); }
    const p=clamp(this.d/LEN,0,1); box(g,70,y+24,W-140,9,5,C.ink,0); box(g,72,y+26,Math.max(5,(W-144)*p),5,3,C.sun,0); }
};
})();
