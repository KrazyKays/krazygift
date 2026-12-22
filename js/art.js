'use strict';
(() => {
const {C,box,dot,ell,poly,TAU,rr} = K;
const at = (g,x,y,s,f,rot=0) => { g.save(); g.translate(x,y); if(rot) g.rotate(rot); g.scale(s,s); f(); g.restore(); };
const line = (g,pts,w,c=C.ink) => { g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.lineWidth=w; g.lineCap='round'; g.lineJoin='round'; g.strokeStyle=c; g.stroke(); };
const arc = (g,x,y,r,a,b,w,c=C.ink) => { g.beginPath(); g.arc(x,y,r,a,b); g.lineWidth=w; g.lineCap='round'; g.strokeStyle=c; g.stroke(); };

const Art = K.art = {
  at, line, arc,

  hat(g,x,y,s,rot=0){ at(g,x,y,s,()=>{ // chapeau de paille
    ell(g,0,0,58,14,'#f0b83c',4);
    g.beginPath(); g.moveTo(-32,-2); g.bezierCurveTo(-34,-48,34,-48,32,-2); g.quadraticCurveTo(0,10,-32,-2); g.fillStyle='#ffd05c'; g.fill(); g.lineWidth=4; g.strokeStyle=C.ink; g.stroke();
    g.beginPath(); g.moveTo(-32,-4); g.quadraticCurveTo(0,8,32,-4); g.lineTo(32,-15); g.quadraticCurveTo(0,-3,-32,-15); g.closePath(); g.fillStyle=C.red; g.fill(); g.lineWidth=3; g.stroke();
  },rot); },

  lion(g,x,y,s,o={}){ at(g,x,y,s,()=>{ // LionMahé : buste ou tête seule
    const t=o.t||0;
    if(!o.head){
      poly(g,[[-52,62],[-78,150],[78,150],[52,62],[24,50],[-24,50]],C.red,5);
      line(g,[[-46,68],[-62,150]],6,C.cream); line(g,[[46,68],[62,150]],6,C.cream);
      K.text(g,K.config.numero,0,113,58,{color:C.cream,stroke:10});
    }
    g.beginPath(); const n=14; // crinière
    for(let i=0;i<=n;i++){ const a=i/n*TAU-Math.PI/2, r=76+(o.t?Math.sin(t*3+i)*1.5:0), a2=a-TAU/n/2; if(!i) g.moveTo(Math.cos(a)*r,Math.sin(a)*r); else g.quadraticCurveTo(Math.cos(a2)*(r+22),Math.sin(a2)*(r+22),Math.cos(a)*r*.94,Math.sin(a)*r*.94); }
    g.closePath(); g.fillStyle='#b4491d'; g.fill(); g.lineWidth=5; g.strokeStyle=C.ink; g.stroke();
    dot(g,-44,-38,15,'#f7ab42',4); dot(g,44,-38,15,'#f7ab42',4);
    ell(g,0,4,54,50,'#f7ab42',4.5);
    if(o.happy){ arc(g,-21,0,9,Math.PI,TAU,5); arc(g,21,0,9,Math.PI,TAU,5); }
    else { ell(g,-21,-3,8,10,C.cream,3); ell(g,21,-3,8,10,C.cream,3); dot(g,-19,-1,4.5,C.ink); dot(g,23,-1,4.5,C.ink); line(g,[[-33,-18],[-12,-14]],5); line(g,[[33,-18],[12,-14]],5); }
    ell(g,-12,24,16,12,C.cream,0); ell(g,12,24,16,12,C.cream,0);
    poly(g,[[-10,10],[10,10],[0,20]],C.ink);
    if(o.happy){ g.beginPath(); g.moveTo(-20,27); g.quadraticCurveTo(0,58,20,27); g.closePath(); g.fillStyle='#8f1f2a'; g.fill(); g.lineWidth=4; g.stroke(); }
    else { line(g,[[0,20],[0,27]],3.5); g.beginPath(); g.moveTo(-14,29); g.quadraticCurveTo(0,38,18,26); g.lineWidth=4; g.stroke(); }
    if(o.lego!==false){ box(g,3,10,12,9,2,'#2f7fd6',2.5); dot(g,9,9,3,'#2f7fd6',2); } // le Lego, pour toujours
    Art.hat(g,0,-42,1.15,-.06);
  }); },

  cat(g,x,y,s,c,o={}){ at(g,x,y,s*(c.taille||1),()=>{ // pieds à y=0, ~100 de haut
    const up=o.arms||0, w=Math.sin((o.t||0)*5), tabby=c.robe==='tigre', dark=c.taches||c.poil;
    const tail=()=>{ g.beginPath(); g.moveTo(22,-10); g.bezierCurveTo(62,-6,58+w*6,-52,44+w*8,-60); };
    g.lineCap='round'; tail(); g.lineWidth=17; g.strokeStyle=C.ink; g.stroke(); tail(); g.lineWidth=10; g.strokeStyle=dark; g.stroke();
    g.save(); g.lineCap='butt'; g.setLineDash([5,8]); tail(); g.strokeStyle=c.motif; g.stroke(); g.restore(); // queue annelée
    const bw=tabby?26:31;
    ell(g,0,-28,bw,31,c.poil);
    g.save(); g.beginPath(); g.ellipse(0,-28,bw,31,0,0,TAU); g.clip();
    if(!tabby){ ell(g,-29,-30,17,25,dark); ell(g,30,-26,16,24,dark); for(const d of [-1,1]) for(const yy of [-42,-32,-22]) line(g,[[d*31,yy],[d*19,yy+3]],3,c.motif); }
    else { ell(g,0,-20,13,21,c.ventre); for(const d of [-1,1]) for(const yy of [-46,-37,-28,-19]) line(g,[[d*28,yy-2],[d*12,yy+4]],4,c.motif); }
    g.restore(); g.beginPath(); g.ellipse(0,-28,bw,31,0,0,TAU); g.lineWidth=4; g.strokeStyle=C.ink; g.stroke();
    for(const d of [-1,1]){ const ax=d*(26+up*8), ay=K.lerp(-22,-104,up); line(g,[[d*22,-42],[ax,ay]],17); line(g,[[d*22,-42],[ax,ay]],10,c.poil);
      if(tabby) for(const q of [.35,.65]){ const px=K.lerp(d*22,ax,q),py=K.lerp(-42,ay,q); line(g,[[px-4,py],[px+4,py]],3,c.motif); }
      dot(g,ax,ay,8,c.ventre,3.5); }
    ell(g,-14,-3,12,7,c.ventre,3.5); ell(g,14,-3,12,7,c.ventre,3.5);
    if(c.collier){ g.beginPath(); g.ellipse(0,-52,23,8,0,.15,Math.PI-.15); g.lineWidth=9; g.strokeStyle=C.ink; g.stroke(); g.lineWidth=5; g.strokeStyle=c.collier; g.stroke(); line(g,[[9,-44],[13,-31]],8); line(g,[[9,-44],[13,-31]],4,c.collier); }
    const eh=tabby?-116:-108;
    for(const d of [-1,1]){ poly(g,[[d*33,-78],[d*33,eh],[d*8,-93]],dark,4); poly(g,[[d*28,-86],[d*29,eh+10],[d*16,-92]],'#e0a498'); }
    ell(g,0,-72,35,28,c.poil);
    g.save(); g.beginPath(); g.ellipse(0,-72,35,28,0,0,TAU); g.clip();
    if(!tabby){ // calotte tigrée ouverte sur un museau blanc
      poly(g,[[-40,-104],[-1,-104],[-5,-88],[-10,-78],[-24,-70],[-40,-66]],dark); poly(g,[[40,-104],[1,-104],[5,-88],[10,-78],[24,-70],[40,-66]],dark); }
    for(const i of [-1.6,-.6,.6,1.6]) line(g,[[i*9,-100],[i*7.5,-87]],3.5,c.motif);
    for(const d of [-1,1]) for(const yy of tabby?[-72,-64]:[-76]) line(g,[[d*36,yy],[d*24,yy+2]],3.5,c.motif);
    g.restore(); g.beginPath(); g.ellipse(0,-72,35,28,0,0,TAU); g.lineWidth=4; g.strokeStyle=C.ink; g.stroke();
    ell(g,0,-60,15,10,c.ventre);
    if(c.moustache){ ell(g,-7,-60,7,3.8,c.moustache,0,-.3); ell(g,7,-61,5,3,c.moustache,0,.3); }
    if(o.mad){ line(g,[[-23,-84],[-8,-77]],4); line(g,[[23,-84],[8,-77]],4); }
    ell(g,-14,-73,6.5,7.5,c.yeux,2.5); ell(g,14,-73,6.5,7.5,c.yeux,2.5); ell(g,-14,-73,2.2,6,C.ink); ell(g,14,-73,2.2,6,C.ink);
    poly(g,[[-4,-66],[4,-66],[0,-62]],c.nez||'#d98577',1.5);
    line(g,[[-6,-56],[0,-59],[6,-56]],2.5);
    if(o.whistle){ box(g,-4,-58,16,9,3,C.sun,2.5); }
  }); },

  brick(g,x,y,s,o={}){ at(g,x,y,s,()=>{ // une Brique : bandit à tête de brique
    const col=o.heavy?'#2f7fd6':C.red, hurt=o.hurt;
    box(g,-32,-52,64,64,12,o.heavy?'#26343d':'#41606b',4);
    box(g,-19,-46,38,30,5,o.heavy?'#41606b':'#26343d',3); 
    line(g,[[-27,-34],[-6,-24]],13); line(g,[[27,-34],[8,-24]],13); line(g,[[-27,-34],[-6,-24]],7,'#5e808b'); line(g,[[27,-34],[8,-24]],7,'#5e808b');
    box(g,-14,-103,11,9,2,col,3); box(g,3,-103,11,9,2,col,3);
    box(g,-25,-96,50,42,7,hurt?C.cream:col,4);
    if(o.heavy&&o.hp>1){ box(g,-28,-99,56,17,5,'#8b9aa1',4); }
    box(g,-19,-82,38,13,5,C.cream,2.5); dot(g,-9,-75,4,C.ink); dot(g,9,-75,4,C.ink); line(g,[[-17,-85],[-3,-80]],4); line(g,[[17,-85],[3,-80]],4);
    line(g,[[-7,-62],[7,-62]],3.5);
    if(o.aim>0){ dot(g,0,-24,8+o.aim*3,C.ink); dot(g,0,-24,4,o.aim>.7?C.sun:'#8b9aa1'); }
  }); },

  bowl(g,x,y,s,rot=0){ at(g,x,y,s,()=>{ // Tasty Crousty : riz, poulet croustillant, sauce
    ell(g,0,-4,25,12,C.cream,3.5);
    for(const [a,b] of [[-12,-9],[2,-13],[13,-7],[-3,-3]]){ ell(g,a,b,9,7,'#d9822b',3); dot(g,a-2,b-2,2,'#f7c06a'); }
    line(g,[[-16,-6],[-8,-12],[-2,-5],[6,-12],[14,-5]],3,C.cream);
    g.beginPath(); g.moveTo(-26,-3); g.quadraticCurveTo(0,10,26,-3); g.lineTo(17,20); g.lineTo(-17,20); g.closePath(); g.fillStyle=C.red; g.fill(); g.lineWidth=3.5; g.strokeStyle=C.ink; g.stroke();
    K.text(g,'TC',0,11,11,{stroke:0});
  },rot); },

  car(g,x,y,s,col,o={}){ at(g,x,y,s,()=>{ // vue de dessus, avant vers le haut
    g.globalAlpha*=.25; K.rr(g,-22,-40,56,96,14); g.fillStyle='#000'; g.fill(); g.globalAlpha*=4;
    for(const a of [-28,20]) for(const d of [-1,1]) box(g,d*25-4,a,8,18,3,C.ink,0);
    box(g,-26,-46,52,94,15,col,4);
    box(g,-19,-22,38,17,6,'#9fd6dc',3); box(g,-18,26,36,11,4,'#6fa7b0',3); box(g,-19,-3,38,27,5,col,2.5);
    box(g,-22,-45,11,6,2,C.cream,2); box(g,11,-45,11,6,2,C.cream,2); box(g,-22,42,11,5,2,C.red,2); box(g,11,42,11,5,2,C.red,2);
    if(o.police){ rr(g,-26,-4,52,29,3); g.fillStyle=C.cream; g.fill(); g.lineWidth=3; g.stroke(); const f=Math.sin((o.t||0)*18)>0; box(g,-17,3,16,11,3,f?'#ff5a5f':'#7d2026',3); box(g,1,3,16,11,3,f?'#1d4c86':'#58b2ff',3); }
    if(o.taxi){ box(g,-13,4,26,12,3,C.cream,3); K.text(g,'TAXI',0,10.5,9,{stroke:0,color:C.ink,thin:1}); }
    if(o.me){ box(g,-6,-45,5,93,0,C.cream,0); box(g,2,-45,5,93,0,C.cream,0); box(g,-19,-22,38,17,6,'#9fd6dc',3); Art.hat(g,0,14,.34); }
  },o.rot||0); },

  bed(g,x,y,s){ at(g,x,y,s,()=>{
    box(g,-32,-50,64,98,6,'#8a5130',4); box(g,-28,-40,56,84,8,C.cream,3); box(g,-22,-35,44,20,8,'#dce9ea',3);
    g.beginPath(); g.moveTo(-28,-8); g.quadraticCurveTo(0,0,28,-8); g.lineTo(28,36); g.quadraticCurveTo(28,44,20,44); g.lineTo(-20,44); g.quadraticCurveTo(-28,44,-28,36); g.closePath(); g.fillStyle=C.sea; g.fill(); g.lineWidth=3.5; g.stroke();
    K.text(g,'Zzz',0,20,16,{stroke:0});
  }); },

  barrier(g,x,y,w){ box(g,x-w/2,y-12,w,24,4,C.cream,4); g.save(); rr(g,x-w/2+2,y-10,w-4,20,3); g.clip(); for(let i=-w/2;i<w;i+=26) poly(g,[[x+i,y+12],[x+i+12,y+12],[x+i+26,y-12],[x+i+14,y-12]],C.red); g.restore(); dot(g,x-w/2+8,y-14,6,C.sun,3); dot(g,x+w/2-8,y-14,6,C.sun,3); },

  palm(g,x,y,s,sway=0){ at(g,x,y,s,()=>{ // de profil
    g.beginPath(); g.moveTo(-7,0); g.quadraticCurveTo(4,-70,14+sway,-138); g.lineTo(22+sway,-136); g.quadraticCurveTo(18,-60,9,0); g.closePath(); g.fillStyle=C.ink; g.fill();
    for(const [dx,dy] of [[-62,10],[-52,-22],[-20,-42],[24,-42],[58,-20],[66,14]]){ g.beginPath(); g.moveTo(18+sway,-138); g.quadraticCurveTo(18+dx*.5+sway,-142+dy*1.25-14,18+dx+sway,-138+dy+16); g.quadraticCurveTo(18+dx*.45+sway,-130+dy*.7,18+sway,-138); g.fill(); }
  }); },

  palmTop(g,x,y,s,rot){ at(g,x,y,s,()=>{ for(let i=0;i<7;i++){ g.save(); g.rotate(i/7*TAU); ell(g,18,0,20,7,i%2?'#2fa58e':'#23806f',2.5); g.restore(); } dot(g,0,0,6,'#8a5130',2.5); },rot); },

  ball(g,x,y,r,rot=0,fire=0,t=0){ g.save(); g.translate(x,y);
    if(fire){ for(let i=0;i<9;i++){ const a=i/9*TAU+t*2, k=r*(1.25+.22*Math.sin(t*20+i*2)); dot(g,Math.cos(a)*r*.45,Math.sin(a)*r*.45-r*.2,k*.75,i%2?'rgba(255,197,61,.5)':'rgba(229,56,59,.45)'); } }
    g.rotate(rot); dot(g,0,0,r,'#ee7f2d',Math.max(2,r*.12)); g.lineWidth=Math.max(1.5,r*.09); g.strokeStyle=C.ink;
    g.beginPath(); g.moveTo(-r,0); g.lineTo(r,0); g.moveTo(0,-r); g.lineTo(0,r); g.stroke();
    g.beginPath(); g.arc(-r*1.25,0,r*.95,-.85,.85); g.stroke(); g.beginPath(); g.arc(r*1.25,0,r*.95,Math.PI-.85,Math.PI+.85); g.stroke(); g.restore(); },

  sky(g,h,a='#0f4c5c',b='#f2743a',c='#ffd06b'){ const k=g.createLinearGradient(0,0,0,h); k.addColorStop(0,a); k.addColorStop(.62,b); k.addColorStop(1,c); g.fillStyle=k; g.fillRect(-20,-20,K.W+40,h+20); },

  skyline(g,base,seed,col,max,lit){ const r=K.rng(seed); let x=-10; while(x<K.W+10){ const w=26+r()*38,h=max*(.35+r()*.65); g.fillStyle=col; g.fillRect(x,base-h,w+1,h); if(r()>.6) g.fillRect(x+w/2-2,base-h-16,4,16);
    if(lit){ g.fillStyle=lit; for(let yy=base-h+10;yy<base-8;yy+=14) for(let xx=x+6;xx<x+w-6;xx+=10) if(r()>.62) g.fillRect(xx,yy,4,6); } x+=w; } },

  title(g,t){ const H=K.H, top=K.sheetTop||H*.63, hz=top-H*.07;
    Art.sky(g,hz); dot(g,K.W*.5,hz-H*.13,H*.155,'#ffe08a');
    Art.skyline(g,hz,7,'#a5472f',H*.17); Art.skyline(g,hz,12,'#1d5563',H*.1,'#ffc53d');
    g.fillStyle='#123c47'; g.fillRect(0,hz,K.W,H-hz);
    g.fillStyle='#f2743a'; for(let i=0;i<9;i++){ const y=hz+6+i*i*3.2, w=150-i*12+Math.sin(t*1.6+i)*14; g.fillRect(K.W/2-w/2,y,w,2.5+i*.4); }
    Art.palm(g,34,hz+H*.12,H/520,Math.sin(t*.9)*3); Art.palm(g,K.W-52,hz+H*.09,H/640,Math.sin(t*.9+1)*3);
    Art.lion(g,K.W/2,top-H*.075,H/900,{t});
    // les deux chats encadrent le héros
    Art.cat(g,K.W/2-112,top+6,H/820,K.config.chats.zumba,{t}); Art.cat(g,K.W/2+112,top+6,H/820,K.config.chats.colette,{t:t+1});
    poly(g,[[0,hz+H*.13],[K.W,hz+H*.11],[K.W,H],[0,H]],C.ink);
  }
};
})();
