'use strict';
(() => {
const {C,box,dot,ell,poly,text,clamp,lerp} = K, A = K.art;
const TIME=45, RIM=36, BR=31;

K.games.hoops = {
  music:{ bpm:122, bass:[0,null,null,7,null,null,12,null,0,null,7,null,10,null,7,null], lead:[24,null,19,null,22,null,19,17,null,null,19,null,null,null,null,null], prog:[0,5,3,0], type:'triangle' },
  start(done){ this.done=done; this.fx=new K.FX(); this.t=0; this.left=TIME; this.score=0; this.made=0; this.tries=0; this.streak=0; this.best=0; this.balls=[]; this.bx=K.W/2; this.ready=.2; this.ph=0; this.net=0; this.phase='play'; this.cat={x:K.W/2,on:0,a:0}; this.pt=0; this.beep=99; },
  hy(){ return K.H*.33; }, by(){ return K.H-Math.max(105,K.H*.13); }, amp(){ const e=TIME-this.left; return this.phase!=='play'?62:clamp((e-10)/12,0,1)*88; },
  hx(dt=0){ return K.W/2+Math.sin(this.ph+dt*this.sp())*this.amp(); }, sp(){ return this.phase==='play'?1.15+clamp((TIME-this.left-20)/25,0,1)*.65:1.2; },
  catX(dt=0){ return K.W/2+Math.sin((this.t+dt)*1.35+1)*105; },
  down(x,y){ this.s={x,y,t:performance.now()}; }, 
  move(x,y){ if(this.s&&this.s.y-y>95) this.up(x,y); },
  up(x,y){ const s=this.s; this.s=null; if(!s) return; const dy=s.y-y, dx=x-s.x; if(dy<28||this.ready>0||this.phase==='end') return; if(this.phase==='last'&&this.lastShot) return; if(this.phase==='wait') return;
    const T=this.phase==='last'?1.25:.8, run=this.by()-this.hy(); let tx=this.bx+dx/dy*run; const p=this.hx(T), off=tx-p; if(Math.abs(off)<85) tx=p+off*.55; // petit coup de pouce au pouce
    this.balls.push({x0:this.bx,tx,u:0,T,r:0,fire:this.streak>=3,st:'fly',last:this.phase==='last'}); this.tries++; this.ready=.42; K.sfx.thrown(); if(this.phase==='last') this.lastShot=1;
    this.bx=K.W/2+(this.tries%3===0?0:(Math.random()-.5)*150); },
  pos(b){ const u=b.u, y0=this.by(), y1=this.hy(), h=K.H*.19; return {x:lerp(b.x0,b.tx,u),y:lerp(y0,y1,u)-h*4*u*(1-u),k:lerp(1,.6,u)}; },
  update(dt){
    this.fx.update(dt); this.t+=dt; this.ph+=dt*this.sp(); this.pt+=dt; this.ready=Math.max(0,this.ready-dt); this.net=Math.max(0,this.net-dt*2.4);
    if(this.phase==='play'){ this.left-=dt; if(this.left<5&&Math.ceil(this.left)<this.beep){ this.beep=Math.ceil(this.left); K.sfx.count(); } if(this.left<=0){ this.left=0; this.phase='wait'; this.pt=0; K.sfx.buzzer(); } }
    else if(this.phase==='wait'&&!this.balls.length&&this.pt>1.3){ this.phase='last'; this.pt=0; this.bx=K.W/2; this.lastShot=0; }
    else if(this.phase==='last'&&this.lastShot&&!this.balls.length){ this.phase='end'; this.pt=0; }
    else if(this.phase==='end'&&this.pt>1.3&&!this.fin){ this.fin=1; this.done({value:this.score,lines:[['Paniers',this.made+' / '+this.tries],['Meilleure série',this.best]]}); }
    const e=TIME-this.left; this.cat.on=lerp(this.cat.on,(this.phase==='play'&&e>17)?1:0,1-Math.pow(.05,dt));
    for(const b of this.balls){ b.r+=dt*7;
      if(b.st==='fly'){ const pu=b.u; b.u+=dt/b.T; const p=this.pos(b);
        if(pu<.25&&b.u>=.25&&this.cat.on>.6&&Math.abs(p.x-this.catX())<37){ this.cat.a=1; b.st='drop'; Object.assign(b,{x:p.x,y:p.y,k:p.k,vx:(p.x-this.catX())*5,vy:180}); this.miss(); this.fx.pop('CONTRÉ PAR COLETTE !',K.W/2,p.y-60,22,C.cream); K.sfx.miaou(); K.buzz(60); continue; }
        if(b.u>=1){ const dx=b.tx-this.hx(), a=Math.abs(dx); Object.assign(b,{x:b.tx,y:this.hy(),k:.6});
          if(a<24){ b.st='in'; b.vy=230; b.vx=-dx*2.5; this.make(b,a<8); }
          else if(a<RIM+17){ b.st='drop'; b.vx=Math.sign(dx)*(90+Math.random()*70); b.vy=-260; K.sfx.rim(); this.miss(); this.fx.pop('CERCLE !',b.x,b.y-50,20,C.cream); }
          else { b.st='drop'; b.vx=(b.tx-b.x0)*.5; b.vy=260; this.miss(); this.fx.pop('DANS L’EAU',b.x,b.y-30,20,C.cream); } } }
      else { b.vy+=1000*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; if(b.y>K.H*.66&&!b.bo){ b.bo=1; b.vy=-Math.abs(b.vy)*.45; K.sfx.bounce(); } if(b.y>K.H*.66&&b.bo&&b.vy>0) b.dead=1; } }
    this.balls=this.balls.filter(b=>!b.dead); this.cat.a=Math.max(0,this.cat.a-dt*1.6);
  },
  miss(){ this.streak=0; },
  make(b,clean){ this.made++; this.streak++; this.best=Math.max(this.best,this.streak); this.net=1; const v=(clean?3:2)*(b.fire?2:1)*(b.last?3:1); this.score+=v; K.sfx.swish(); K.buzz(20); const x=this.hx(),y=this.hy();
    this.fx.pop((b.last?'BUZZER BEATER +':clean?'FICELLE +':'+')+v,x,y-74,b.last?32:clean?27:24,b.fire||b.last?C.sun:C.cream); this.fx.burst(x,y+20,b.last?50:clean?16:8,[C.sun,C.red,C.cream],b.last?430:220,8); if(this.streak===3) this.fx.pop('BALLON EN FEU ×2',K.W/2,K.H*.53,28); if(b.last){ K.sfx.win(); this.fx.shake(16); } },
  drawBall(g,b){ const p=b.st==='fly'?this.pos(b):b; A.ball(g,p.x,p.y,BR*p.k,b.r,b.fire||b.last,this.t); },
  draw(g){
    const H=K.H,W=K.W,hy=this.hy(),hx=this.hx(),sea=H*.5; this.fx.begin(g);
    A.sky(g,sea,'#1b7f94','#7cc7c0','#ffe3a3'); dot(g,310,H*.2,36,'#fff0b8');
    for(let i=0;i<4;i++){ const x=((i*137+this.t*7*(1+i%2))%(W+160))-80,y=H*(.13+i*.075); ell(g,x,y,44,13,C.cream); ell(g,x+16,y-10,24,15,C.cream); }
    ell(g,66,sea+4,72,24,'#2f8a6f'); A.palm(g,66,sea-12,.42,Math.sin(this.t)*3);
    g.fillStyle='#15697c'; g.fillRect(-20,sea,W+40,H*.2); g.fillStyle='rgba(255,243,220,.5)'; for(let i=0;i<14;i++) g.fillRect(((i*83+this.t*14)%(W+60))-40,sea+8+(i%5)*13,26,2.5);
    // mât, voile au chapeau de paille
    box(g,W/2-9,-30,18,H*.63,3,'#8a5130',4.5); g.beginPath(); const sw=Math.sin(this.t*1.1)*6; g.moveTo(52,H*.075); g.lineTo(W-52,H*.075); g.quadraticCurveTo(W-34+sw,H*.2,W-62,H*.305); g.quadraticCurveTo(W/2,H*.335+sw,62,H*.305); g.quadraticCurveTo(34+sw,H*.2,52,H*.075); g.fillStyle='#fdf6e6'; g.fill(); g.lineWidth=4.5; g.strokeStyle=C.ink; g.stroke(); box(g,38,H*.075-7,W-76,12,5,'#8a5130',4);
    // pont
    const dy=H*.6; g.fillStyle='#bd7a45'; g.fillRect(-20,dy,W+40,H); g.strokeStyle='#99592c'; g.lineWidth=3; for(let i=-9;i<=9;i++){ g.beginPath(); g.moveTo(W/2+i*34,dy); g.lineTo(W/2+i*92,H+20); g.stroke(); }
    box(g,-20,dy-34,W+40,11,3,'#8a5130',4); for(let i=0;i<9;i++) box(g,i*48-2,dy-28,9,32,2,'#8a5130',3.5); box(g,-20,dy-3,W+40,9,2,'#8a5130',4);
    g.save(); g.translate(W/2,H*.755); g.scale(1,.42); A.arc(g,0,0,118,0,K.TAU,9,C.cream); text(g,K.config.numero,0,8,150,{color:C.red,stroke:16,sc:C.cream}); g.restore();
    text(g,K.config.pseudo.toUpperCase(),W/2,dy+24,21,{color:C.cream,stroke:0});
    A.cat(g,40,H*.7,.72,K.config.chats.zumba,{t:this.t,whistle:1});
    // panneau
    A.line(g,[[hx,hy-40],[W/2,hy-40]],9); box(g,hx-66,hy-92,132,88,6,C.cream,5); g.lineWidth=5; g.strokeStyle=C.red; g.strokeRect(hx-25,hy-52,50,38); A.hat(g,hx,hy-94,.72);
    A.line(g,[[hx,hy-6],[hx,hy]],8);
    const back=()=>{ g.beginPath(); g.ellipse(hx,hy,RIM,9,0,Math.PI,K.TAU); g.lineWidth=6; g.strokeStyle='#a82226'; g.stroke(); };
    const front=()=>{ const n=this.net, nb=hy+46+Math.sin(n*9)*10*n; g.lineWidth=2.5; g.strokeStyle=C.cream; g.beginPath(); for(let i=0;i<=6;i++){ const a=-RIM+i*RIM/3, q=(-20+i*20/3); g.moveTo(hx+a,hy+5); g.lineTo(hx+q+(i<6?7:0),nb); g.moveTo(hx+a,hy+5); g.lineTo(hx+q-(i>0?7:0),nb); } g.stroke(); g.beginPath(); g.ellipse(hx,hy,RIM,9,0,0,Math.PI); g.lineWidth=7; g.strokeStyle=C.red; g.lineCap='round'; g.stroke(); };
    back(); for(const b of this.balls) if(b.st==='in'&&!b.bo) this.drawBall(g,b); front();
    if(this.cat.on>.02){ const hop=Math.abs(Math.sin(this.t*4))*8; A.cat(g,this.catX(),H*.705-hop+(1-this.cat.on)*H*.4,1.02,K.config.chats.colette,{t:this.t,arms:.8+this.cat.a*.2,mad:1}); }
    for(const b of this.balls) if(b.st!=='in'||b.bo) this.drawBall(g,b);
    if(this.phase==='play'||(this.phase==='last'&&!this.lastShot)){ const k=1-this.ready/.42; g.globalAlpha=clamp(k,0,1); ell(g,this.bx,this.by()+BR+4,28,7,'rgba(15,42,51,.35)'); A.ball(g,this.bx,this.by()+(1-k)*40,BR,0,this.streak>=3||this.phase==='last',this.t); g.globalAlpha=1;
      if(!this.tries||this.phase==='last'){ const q=(this.t%1.1)/1.1; g.globalAlpha=1-q; poly(g,[[this.bx-14,this.by()-48-q*50],[this.bx,this.by()-64-q*50],[this.bx+14,this.by()-48-q*50]],C.cream,4); g.globalAlpha=1; } }
    if(this.phase==='wait') text(g,'BUZZER !',W/2,H*.5,54,{color:C.red,max:W-40});
    if(this.phase==='last'&&!this.lastShot){ text(g,'DERNIER TIR ×3',W/2,H*.5,36,{color:C.sun,max:W-40}); text(g,'Prends ton temps.',W/2,H*.55,22,{thin:1}); }
    this.fx.end(g); const y=K.top+34; text(g,String(this.score),W/2,y,34); text(g,String(Math.ceil(this.left)),W-18,y,26,{align:'right',color:this.left<6?C.red:C.cream});
  }
};
})();
