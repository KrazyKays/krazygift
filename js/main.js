'use strict';
(() => {
const ui=document.getElementById('ui'), pb=document.getElementById('pauseBtn'), g=K.g, cfg=K.config, S=K.save, IDS=['clutch','run','hoops'], MED=['Or','Argent','Bronze'];
let game=null, gid=null, mode='title', paused=false, last=0, clock=0, timers=[], conf=null;
const code=IDS.map(i=>cfg.missions[i].chiffre).join('');
const wait=(ms,f)=>{ const t=setTimeout(f,ms); timers.push(t); return t; };
const clearT=()=>{ timers.forEach(clearTimeout); timers=[]; };
const $=(s)=>ui.querySelector(s);
const step=n=>{ if(n>S.step){ S.step=n; K.persist(); } };

function screen(cls,html,m='title'){ clearT(); ui.className=cls; ui.innerHTML=html; ui.scrollTop=0; mode=m; pb.hidden=true; }
function on(sel,f){ const e=typeof sel==='string'?$(sel):sel; if(e) e.addEventListener('click',()=>{ K.audio.unlock(); K.sfx.tap(); f(); }); }
const chip=i=>i<3?`<b class="med m${i}">${MED[i]}</b>`:'';
const muteBtn=()=>`<button class="link" id="mute">${S.mute?'Activer le son':'Couper le son'}</button>`;
const bindMute=()=>on('#mute',()=>{ K.audio.mute(!S.mute); $('#mute').textContent=S.mute?'Activer le son':'Couper le son'; });

/* ---------- Accueil / planque ---------- */
function home(){
  game=null; K.audio.stop(); const fresh=S.step===0&&!Object.keys(S.best).length;
  const rows=IDS.map((id,i)=>{ const m=cfg.missions[id], open=S.step>i, b=S.best[id], boss=cfg.aBattre[id];
    return open?`<button class="row" data-id="${id}"><span class="num">${i+1}</span><span class="grow"><strong>${m.titre}</strong><small>${b!=null?'Record : '+K.fmt(id,b):'Pas encore de record'}${boss!=null?`<br>${b!=null&&!K.better(id,boss,b)?'Mon score est battu':'À battre : '+K.fmt(id,boss)}`:''}</small></span>${b!=null?chip(K.medal(id,b)):''}</button>`:
    `<div class="row locked"><span class="num">${i+1}</span><span class="grow"><strong>Mission ${i+1}</strong><small>Verrouillée</small></span></div>`; }).join('');
  const label=fresh?'Jouer':S.step<3?'Continuer':S.step===3?'Ouvrir le coffre':'Revoir le coffre';
  screen('home'+(fresh?' fresh':''),`<h1><span>Los</span> Krazy</h1><div class="sheet">${fresh?`<p>Trois missions, un coffre, et un seul <strong>${cfg.pseudo}</strong>.</p>`:`<div class="rows">${rows}</div>`}<button class="btn" id="go">${label}</button>${muteBtn()}</div>`);
  K.sheetTop=$('.sheet').offsetTop*K.W/K.cv.clientWidth; bindMute(); on('#go',()=>S.step<3?phone(IDS[S.step]):safe());
  ui.querySelectorAll('.row[data-id]').forEach(e=>on(e,()=>brief(e.dataset.id)));
}

/* ---------- SMS ---------- */
function phone(id){
  const msgs=id==='safe'?[['x','Tu as les trois chiffres.'],['moi','Et maintenant ?'],['x','Le coffre est à toi, LionMahé. Assume ce qu’il y a dedans.']]:cfg.missions[id].sms;
  screen('phone',`<header><button class="link" id="back">Retour</button><div><strong>Numéro masqué</strong><small>en ligne</small></div></header><div class="sms" aria-live="polite"></div><footer><button class="btn" id="ok" disabled>${id==='safe'?'Aller au coffre':'Accepter la mission'}</button></footer>`,'blank');
  const box=$('.sms'), ok=$('#ok'); let i=0, t;
  const add=()=>{ clearTimeout(t); box.querySelector('.typing')?.remove(); if(i>=msgs.length) return;
    const [who,txt]=msgs[i++], d=document.createElement('p'); d.className=who; d.textContent=txt; box.append(d); K.sfx.sms();
    if(i<msgs.length){ if(msgs[i][0]==='x'){ const y=document.createElement('p'); y.className='x typing'; y.innerHTML='<i></i><i></i><i></i>'; box.append(y); } t=wait(700+msgs[i][1].length*19,add); } else ok.disabled=false;
    box.scrollTop=box.scrollHeight; };
  t=wait(450,add); box.addEventListener('click',()=>{ if(i<msgs.length) add(); });
  on('#back',home); on('#ok',()=>id==='safe'?safe():brief(id));
}

/* ---------- Briefing, partie, résultat ---------- */
function brief(id){
  const m=cfg.missions[id], b=S.best[id], th=cfg.medailles[id], boss=cfg.aBattre[id];
  screen('brief',`<div class="sheet"><p class="place">${m.lieu}</p><h2>${m.titre}</h2><ul>${m.regles.map(r=>`<li>${r}</li>`).join('')}</ul><div class="meds">${th.map((v,i)=>`<div>${chip(i)}<span>${id==='run'?v+' s':v.toLocaleString('fr-FR')}</span></div>`).join('')}</div>${boss!=null?`<p class="boss">Mon score à battre : <strong>${K.fmt(id,boss)}</strong></p>`:''}${b!=null?`<p class="boss">Ton record : <strong>${K.fmt(id,b)}</strong></p>`:''}<button class="btn" id="go">C’est parti</button><button class="link" id="back">Retour</button></div>`,'preview');
  gid=id; game=Object.create(K.games[id]); game.start(()=>{});
  on('#go',()=>play(id)); on('#back',home);
}
function play(id){
  screen('play','<div class="count"></div>','count'); gid=id; game=Object.create(K.games[id]); game.start(r=>result(id,r)); paused=false; pb.hidden=false;
  let n=3; const c=$('.count'); const tick=()=>{ if(paused){ wait(300,tick); return; } if(n){ c.textContent=n; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); K.sfx.count(); n--; wait(650,tick); } else { c.remove(); K.sfx.go(); mode='play'; K.audio.music(game.music); } }; tick();
}
function setPause(p){ if((mode!=='play'&&mode!=='count')||p===paused) return; paused=p; pb.hidden=p; const old=ui.querySelector('.pause'); if(old) old.remove();
  if(p){ K.audio.stop(); const d=document.createElement('div'); d.className='pause'; d.innerHTML=`<div class="sheet"><h2>Pause</h2><button class="btn" id="res">Reprendre</button><button class="btn alt" id="again">Recommencer</button><button class="link" id="quit">Quitter la mission</button>${muteBtn()}</div>`; ui.append(d); on('#res',()=>setPause(false)); on('#again',()=>play(gid)); on('#quit',home); bindMute(); }
  else { last=0; if(mode==='play') K.audio.music(game.music); } }
pb.addEventListener('click',()=>{ K.sfx.tap(); setPause(true); });

function result(id,r){
  K.audio.stop(); const i=IDS.indexOf(id), m=cfg.missions[id], first=S.step===i; let free=false;
  if(r.busted){ S.busted++; K.persist(); free=first&&S.busted>=2; if(free) step(i+1);
    screen('result',`<div class="sheet"><p class="place">${m.titre}</p><h2>Attrapé</h2><p>${free?'L’agent a accepté ton Tasty Crousty en échange de ta liberté. Mission validée, dignité perdue.':'Cinq étoiles, fin de la balade. Le Tasty Crousty refroidit, dépêche-toi.'}</p>${free?digit(m):''}${free?'<button class="btn" id="next">Continuer</button><button class="btn alt" id="again">Rejouer</button>':`<button class="btn" id="again">Réessayer</button><button class="link" id="next">Retour</button>`}</div>`,'preview');
    on('#again',()=>play(id)); on('#next',()=>free?after(i):home()); return; }
  const prev=S.best[id], rec=K.better(id,r.value,prev); if(rec) S.best[id]=r.value; step(i+1); K.persist();
  const md=K.medal(id,r.value), boss=cfg.aBattre[id];
  const next=md>0?`${MED[md-1]} : ${K.fmt(id,cfg.medailles[id][md-1])}`:null;
  screen('result',`<div class="sheet"><p class="place">${m.titre}</p><p class="big">${K.fmt(id,r.value)}</p><p class="tags">${chip(md)}${rec&&prev!=null?'<b class="med rec">Nouveau record</b>':''}</p>${boss!=null?`<p class="boss">${K.better(id,r.value,boss)?'Tu as battu mon score. Je demande un recomptage.':'Mon score tient toujours : '+K.fmt(id,boss)}</p>`:''}<dl>${r.lines.map(l=>`<div><dt>${l[0]}</dt><dd>${l[1]}</dd></div>`).join('')}${!rec?`<div><dt>Record</dt><dd>${K.fmt(id,S.best[id])}</dd></div>`:''}${next?`<div><dt>Prochaine médaille</dt><dd>${next}</dd></div>`:''}</dl>${first?digit(m):''}<button class="btn" id="${first?'next':'again'}">${first?'Continuer':'Rejouer'}</button><button class="${first?'btn alt':'link'}" id="${first?'again':'next'}">${first?'Rejouer':'Retour à la planque'}</button></div>`,'preview');
  K.sfx.win(); on('#again',()=>play(id)); on('#next',()=>first?after(i):home());
}
const digit=m=>`<div class="digit"><b>${m.chiffre}</b><p><strong>Chiffre du coffre</strong>${m.pourquoi}</p></div>`;
const after=i=>i<2?phone(IDS[i+1]):phone('safe');

/* ---------- Coffre ---------- */
function safe(){
  let val='';
  screen('safe',`<button class="link" id="back">Retour</button><div class="vault"><div class="inside"><button class="paper" id="paper" disabled>Un papier plié.<br>Touche pour l’ouvrir.</button></div><div class="door"><div class="screen"><i></i><i></i><i></i></div><div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-n="${n}">${n}</button>`).join('')}<button data-n="c" class="w">Effacer</button><button data-n="0">0</button></div></div></div><p class="hint">Un chiffre par mission, dans l’ordre :<br>le Lego de quand tu étais bébé, les années<br>à squatter mon lit, ton maillot.</p>`,'vault');
  on('#back',home); const cells=ui.querySelectorAll('.screen i'), door=$('.door'); let busy=false;
  const show=()=>cells.forEach((c,i)=>c.textContent=val[i]||'');
  ui.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>{ if(busy) return; K.audio.unlock(); K.sfx.tap(); K.buzz(10); val=b.dataset.n==='c'?'':val+b.dataset.n; show();
    if(val.length===3){ busy=true; if(val===code){ wait(350,()=>{ K.sfx.clunk(); K.buzz([40,60,120]); door.classList.add('open'); $('.hint').textContent=''; wait(1300,()=>{ $('#paper').disabled=false; }); }); }
      else wait(250,()=>{ K.sfx.hurt(); door.classList.add('no'); $('.hint').textContent='Raté. Un indice par chiffre : le Lego de quand tu étais bébé, les années à squatter mon lit, ton numéro.'; wait(500,()=>{ door.classList.remove('no'); val=''; show(); busy=false; }); }); } }));
  on('#paper',reveal);
}
function reveal(){
  const ph=decodeURIComponent(escape(atob(cfg.phrase))), words=ph.split(' ');
  screen('reveal',`<div class="note"><p class="lead">Pour recevoir ton cadeau, dis-moi cette phrase à voix haute, en me regardant dans les yeux :</p><p class="phrase">${words.map(w=>`<span>${w}</span>`).join(' ')}</p><p class="small">Bien fort. Sans rire. Sinon ça ne compte pas.</p></div><button class="btn" id="done">Je l’ai dit</button><button class="link" id="back">Retour à la planque</button>`,'vault');
  const sp=ui.querySelectorAll('.phrase span'); let i=0;
  const nx=()=>{ if(i<sp.length){ sp[i].classList.add('on'); K.sfx.clunk(); K.buzz(30); i++; wait(i===sp.length-1?1100:480,nx); } else { ui.classList.add('all'); K.sfx.win(); step(4); conf=new K.FX(); for(let k=0;k<3;k++) wait(k*350,()=>conf&&conf.burst(K.W*(.2+k*.3),K.H*.25,50,[K.C.sun,K.C.red,K.C.sea,K.C.cream],480,10)); } };
  wait(1500,nx); on('#back',()=>{ conf=null; home(); });
  on('#done',()=>{ $('.small').textContent='Pas entendu. Plus fort.'; K.sfx.miaou(); $('#done').remove(); });
}

/* ---------- Boucle et commandes ---------- */
function frame(ts){
  requestAnimationFrame(frame); const dt=last?Math.min(.034,(ts-last)/1000):0; last=ts; clock+=dt;
  g.setTransform(K.px,0,0,K.px,0,0);
  if(mode==='play'){ if(!paused){ game.update(dt); } if(game) game.draw(g); }
  else if((mode==='count'||mode==='preview')&&game) game.draw(g);
  else if(mode==='vault'){ g.fillStyle='#123c47'; g.fillRect(0,0,K.W,K.H); g.save(); g.translate(K.W/2,K.H*.42); for(let i=0;i<14;i++){ g.rotate(K.TAU/14); K.poly(g,[[0,0],[-70,-900],[70,-900]],'rgba(47,165,142,.16)'); } g.restore(); if(conf){ conf.update(dt); conf.begin(g); conf.end(g); } }
  else if(mode==='title') K.art.title(g,K.calm?0:clock);
}
const cv=K.cv; let pid=null;
cv.addEventListener('pointerdown',e=>{ K.audio.unlock(); if(mode!=='play'||paused) return; if(gid!=='clutch'&&pid!==null) return; pid=e.pointerId; try{ cv.setPointerCapture(pid); }catch(_){} const p=K.point(e); game.down&&game.down(p.x,p.y); });
cv.addEventListener('pointermove',e=>{ if(mode!=='play'||paused) return; const p=K.point(e);
  if(pid===null&&game.follow&&e.buttons){ pid=e.pointerId; game.down(p.x,p.y); return; } // pouce posé pendant le décompte
  if(e.pointerId!==pid) return; game.move&&game.move(p.x,p.y); });
const end=e=>{ if(e.pointerId!==pid) return; pid=null; if(mode!=='play'||paused) return; const p=K.point(e); if(e.type==='pointerup') game.up&&game.up(p.x,p.y); };
cv.addEventListener('pointerup',end); cv.addEventListener('pointercancel',end);
addEventListener('keydown',e=>{ if(e.key==='Escape') setPause(!paused); else if(mode==='play'&&!paused&&game.key) game.key(e.key); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ setPause(true); K.audio.suspend(); } else { last=0; } });
document.addEventListener('gesturestart',e=>e.preventDefault()); document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerdown',()=>K.audio.unlock(),{capture:true});
let w0=0,h0=0; const rs=()=>{ const w=cv.clientWidth,h=cv.clientHeight; if(w===w0&&h===h0) return; if(w0) setPause(true); w0=w; h0=h; K.resize(); if(mode==='title'&&$('.sheet')) K.sheetTop=$('.sheet').offsetTop*K.W/w; };
addEventListener('resize',rs);
K.debug={get game(){return game;},get mode(){return mode;},result,reveal,safe,home};
rs(); home(); (document.fonts?Promise.all([document.fonts.load('20px "Bowlby One"'),document.fonts.load('700 20px "Barlow Condensed"')]):Promise.resolve()).catch(()=>{}).then(()=>requestAnimationFrame(frame));
})();
