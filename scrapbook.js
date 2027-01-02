(()=>{
'use strict';
const $=s=>document.querySelector(s),root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const quiet=()=>reduced.matches||root.classList.contains('rest');
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const wrap=(x,n)=>((x%n)+n)%n;
function watch(node,run){
 let visible=false;
 const update=()=>run(visible&&!document.hidden);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(node);
 document.addEventListener('visibilitychange',update);
 reduced.addEventListener('change',update);
}
function controls(node,bar,go){
 bar.hidden=false;
 bar.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>go(i?1:-1));
 node.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();go(e.key==='ArrowRight'?1:-1);
 });
}
// Keep the original link label intact for assistive technology.
for(const a of document.querySelectorAll('nav a,.contact,.actions a,.socials a,footer a')){
 for(const label of [...a.childNodes]){
  if(label.nodeType!==3||!label.textContent.trim())continue;
  const roll=document.createElement('span'),base=document.createElement('span'),echo=document.createElement('span');
  roll.className='roller';echo.className='echo';echo.setAttribute('aria-hidden','true');
  base.textContent=label.textContent.trim();
  [...base.textContent].forEach((ch,n)=>{
   const letter=document.createElement('i');letter.textContent=ch;
   letter.style.setProperty('--n',n);echo.append(letter);
  });
  roll.append(base,echo);label.replaceWith(roll);
 }
}
{
 const ribbon=$('.ribbon'),belt=$('.belt'),labels=$('.labels'),pause=$('.ribbon button');
 for(let n=0;n<3;n++){
  const copy=labels.cloneNode(true);copy.setAttribute('aria-hidden','true');belt.append(copy);
 }
 let raf,paused=false,visible=false,last=0,y=0,offset=0,speed=34,dir=1;
 function tick(t){
  const dt=clamp(t-last,1,50),dy=scrollY-y;
  y=scrollY;last=t;
  if(Math.abs(dy)>.5)dir=Math.sign(dy);
  speed+=(dir*(34+Math.min(275,Math.abs(dy)*270/dt))-speed)*(1-Math.exp(-dt/110));
  offset=wrap(offset+speed*dt/1000,labels.offsetWidth||1);
  belt.style.transform='translate3d('+-offset+'px,0,0)';
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(raf);pause.hidden=quiet();
  if(!visible||paused||quiet())return;
  last=performance.now();y=scrollY;raf=requestAnimationFrame(tick);
 }
 pause.onclick=()=>{
  paused=!paused;pause.textContent=paused?'▶':'Ⅱ';
  pause.setAttribute('aria-label',paused?'Jalankan pita':'Jeda pita berjalan');
  pause.setAttribute('aria-pressed',String(paused));ribbon.classList.toggle('paused',paused);sync();
 };
 watch(ribbon,v=>{visible=v;sync()});
}
// Slide along a circular arc in card units. Spring back to the nearest stop after a flick.
{
 const grid=$('.grid'),bar=$('.album-tools'),cards=[...grid.children],n=cards.length;
 grid.classList.add('orbit');
 let pos=0,goal=0,active=-1,velocity=0,raf=0,last=0,drag=null,swallow=false,entered=false;
 const delta=i=>wrap(i-pos+n/2,n)-n/2;
 function render(){
  const nearest=wrap(Math.round(pos),n),w=cards[0].offsetWidth;
  cards.forEach((card,i)=>{
   const d=delta(i),a=d*.86,l=Math.abs(d);
   const x=Math.sin(a)*w*1.29,y=(1-Math.cos(a))*Math.min(142,w*.39);
   card.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+d*8+'deg) scale('+(1-l*.115)+') perspective(950px) rotateY(var(--ry,0deg)) rotateX(var(--rx,0deg))';
   card.style.opacity=(1-.1*l)*clamp((1.5-l)/.36);
   card.style.zIndex=String(Math.round(200-l*100));
   if(active===nearest)return;
   const current=i===nearest;
   card.setAttribute('aria-current',String(current));
   card.querySelectorAll('button,a,summary').forEach(el=>el.tabIndex=current?0:-1);
   if(!current){
    card.querySelector('details').open=false;
    if(card.contains(document.activeElement))grid.focus({preventScroll:true});
   }
  });
  if(active!==nearest){active=nearest;bar.querySelector('span').textContent=(active+1)+' / '+n}
 }
 function move(t){
  const dt=clamp((t-last)/1000,.001,.033);last=t;
  velocity+=(goal-pos)*164*dt;velocity*=Math.exp(-18*dt);pos+=velocity*dt;
  if(quiet()||Math.abs(goal-pos)+Math.abs(velocity)<.002){pos=goal;velocity=0;raf=0}
  else raf=requestAnimationFrame(move);
  render();
 }
 function select(to){
  goal=to;entered=true;
  if(!raf){last=performance.now();raf=requestAnimationFrame(move)}
 }
 controls(grid,bar,d=>select(goal+d));
 grid.addEventListener('pointerdown',e=>{
  if(e.button||!e.isPrimary)return;
  swallow=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,from:pos};
 });
 grid.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!swallow){
   if(Math.abs(dx)+Math.abs(dy)<7)return;
   if(Math.abs(dy)>Math.abs(dx)){drag=null;return}
   grid.setPointerCapture(e.pointerId);swallow=true;
   cancelAnimationFrame(raf);raf=0;
  }
  const next=drag.from-dx/(cards[0].offsetWidth*.99);
  velocity=clamp((next-pos)*1000/Math.max(8,e.timeStamp-drag.t),-4,4);
  pos=next;drag.t=e.timeStamp;render();
 });
 function release(e){
  if(drag?.id!==e.pointerId)return;
  if(swallow){
   if(e.timeStamp-drag.t>90||e.type==='pointercancel')velocity=0;
   select(Math.round(pos+velocity*.12));
  }
  drag=null;
 }
 grid.onpointercancel=grid.onpointerup=grid.onlostpointercapture=release;
 window.addEventListener('pointerup',release);
 grid.addEventListener('click',e=>{
  const card=e.target.closest('article');
  if(swallow&&e.detail){e.preventDefault();e.stopPropagation();swallow=false;return}
  if(!card||card===cards[active])return;
  e.stopPropagation();e.preventDefault();select(Math.round(pos+delta(cards.indexOf(card))));
 },true);
 new ResizeObserver(render).observe(grid);
 render();
 watch(grid,visible=>{
  if(!visible||entered||drag||grid.contains(document.activeElement))return;
  entered=true;
  if(!quiet()){pos=-.37;select(0)}
 });
}
// The page scroll controls the strip only when all of it fits below the navigation.
{
 const chapter=$('.chapter'),sheet=$('.sheet'),view=$('.work-window'),track=$('.work-window .journal');
 const bar=$('.work-controls'),paint=$('.wash path'),cards=[...track.children];
 let pinned=false,end=0,lead=0,offset=0,raf=0,bend=0,rate=0,last=0,selected=0,painted=-1;
 const stops=()=>cards.map((_,i)=>i*end/(cards.length-1));
 function spring(t){
  const dt=clamp((t-last)/1000,.001,.032);last=t;
  rate-=bend*210*dt;rate*=Math.exp(-14*dt);bend+=rate*dt;
  if(quiet()||Math.abs(rate)+Math.abs(bend)<.025){rate=bend=raf=0}
  else raf=requestAnimationFrame(spring);
  track.style.setProperty('--squish',clamp(bend,-5,5)+'deg');
 }
 function update(){
  const top=chapter.getBoundingClientRect().top;
  const progress=clamp((innerHeight*.86-top)/(innerHeight*.86-96+lead));
  const brush=quiet()?0:1-progress;
  if(brush!==painted){paint.style.strokeDashoffset=brush;painted=brush}
  const next=pinned?clamp(96-top-lead,0,end):view.scrollLeft;
  if(pinned&&next!==offset)track.style.transform='translate3d('+-next+'px,0,0)';
  if(!quiet()&&Math.abs(next-offset)>.1){
   rate=clamp(rate+(next-offset)*1.65,-85,85);
   if(!raf){last=performance.now();raf=requestAnimationFrame(spring)}
  }
  offset=next;
  const steps=stops();
  selected=steps.reduce((best,x,i)=>Math.abs(x-offset)<Math.abs(steps[best]-offset)?i:best,0);
  const label=(selected+1)+' / '+cards.length;
  if(bar.querySelector('span').textContent!==label)bar.querySelector('span').textContent=label;
  bar.firstElementChild.disabled=offset<1;bar.lastElementChild.disabled=offset>=end-1;
 }
 function layout(){
  const was=pinned;
  chapter.classList.add('pinned');
  end=Math.max(0,track.offsetWidth-view.clientWidth);
  pinned=innerWidth>900&&!quiet()&&end>0&&sheet.offsetHeight+106<innerHeight;
  chapter.classList.toggle('pinned',pinned);
  lead=pinned?Math.round(innerHeight*.18):0;
  chapter.style.height=pinned?sheet.offsetHeight+lead+end+'px':'';
  if(!pinned)track.style.transform='';
  else if(!was){view.scrollLeft=0;offset=0}
  bar.hidden=!end;update();
 }
 function go(i){
  const x=stops()[clamp(i,0,cards.length-1)];
  if(pinned)window.scrollTo({top:scrollY+chapter.getBoundingClientRect().top-96+lead+x,behavior:'smooth'});
  else view.scrollTo({left:x,behavior:quiet()?'instant':'smooth'});
 }
 controls(view,bar,d=>go(selected+d));
 view.addEventListener('focusin',e=>{
  const i=cards.indexOf(e.target.closest('article'));
  if(pinned&&i>=0&&Math.abs(offset-stops()[i])>view.clientWidth/2)go(i);
 });
 view.addEventListener('scroll',update,{passive:true});
 window.addEventListener('scroll',update,{passive:true});
 window.addEventListener('resize',layout);reduced.addEventListener('change',layout);
 new ResizeObserver(layout).observe(track);
 layout();document.fonts.ready.then(layout);
}
// Night sky, with a separate clock for each end of the page.
for(const section of document.querySelectorAll('#beranda,#kontak')){
 const sky=document.createElement('div');sky.className='starlight';sky.setAttribute('aria-hidden','true');
 section.prepend(sky);
 for(let i=0;i<49;i++){
  const star=document.createElement('b'),firefly=i<8;
  star.className=firefly?'glow':'star';
  star.style.left=Math.random()*100+'%';star.style.top=(firefly?74+Math.random()*26:Math.random()*99)+'%';
  if(!firefly)star.style.width=star.style.height=4+Math.random()*12+'px';
  star.style.animationDuration=(firefly?6:2)+Math.random()*4+'s';
  star.style.animationDelay=-Math.random()*9+'s';
  sky.append(star);
 }
 let visible=false,timeout,flight;
 function shoot(){
  const streak=document.createElement('i');streak.className='meteor';sky.append(streak);
  streak.style.left=34+Math.random()*68+'%';streak.style.top=Math.random()*40+'%';
  flight=streak.animate([{translate:'0 0',opacity:0},{offset:.2,opacity:1},{translate:'-330px 215px',opacity:0}],{duration:1240,easing:'ease-in'});
  flight.onfinish=flight.oncancel=()=>streak.remove();
  timeout=setTimeout(shoot,5900+Math.random()*7100);
 }
 function sync(){
  clearTimeout(timeout);flight?.cancel();
  const live=visible&&root.dataset.night&&!quiet();
  sky.classList.toggle('sleep',!live);
  if(live&&sky.animate)timeout=setTimeout(shoot,1200);
 }
 watch(section,v=>{visible=v;sync()});
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-night']});
}
{
 // Keep a complete phrase in the accessibility tree even while ink is appearing.
 function typeLine(node,delay=0){
  if(quiet()||!node.animate||!node.textContent)return;
  const phrase=node.textContent,visible=document.createElement('span'),spoken=document.createElement('span');
  spoken.className='sr-line';spoken.textContent=phrase;
  visible.setAttribute('aria-hidden','true');
  node.replaceChildren(spoken,visible);
  phrase.split(/(\s+)/).forEach((word,i)=>{
   if(!word.trim())return visible.append(word);
   const wrap=document.createElement('span');wrap.className='ink-word';
   const index=visible.textContent.length;
   [...word].forEach((c,j)=>{
    const mark=document.createElement('span');mark.textContent=c;wrap.append(mark);
    mark.animate([{opacity:0},{opacity:1}],{duration:60,delay:delay+28*(index+j),fill:'backwards'});
   });
   visible.append(wrap);
  });
 }
 typeLine(reply,root.classList.contains('opening')?1650:360);
 const cat=$('#mimi'),face=$('#mimi img'),dock=$('.flight'),guide=$('#guide');
 let here=false,latest=-10000,lastTip=performance.now(),idle;
 const atHome=()=>here&&!root.classList.contains('flying');
 watch(cat,v=>{here=v;if(!v||quiet())idle?.cancel()});
 function say(message){
  clearTimeout(timer);reply.textContent=message;lastTip=performance.now();
  typeLine(reply);
  timer=setTimeout(()=>reply.textContent='',3850);
 }
 cat.onclick=()=>{
  const now=performance.now(),fast=now-latest<850;
  latest=now;idle?.cancel();
  if(fast)return say('Hihi, geli!');
  if(root.dataset.night&&step%2===1){step++;return say('Lihat, ada bintang jatuh!')}
  say(notes[step++%notes.length]);
 };
 dock.addEventListener('click',()=>{
  if(guide.hidden)return;
  typeLine(guide.querySelector('p'));
  const link=guide.querySelector('a');
  guide.querySelector('b').textContent=link.hash==='#beranda'?'Sampai sini juga!':root.dataset.night?'Belum ngantuk, kan?':'Sini, aku tunjukin!';
 });
 $('#beranda').addEventListener('pointermove',e=>{
  if(!atHome()||quiet()||e.pointerType!=='mouse')return;
  const r=cat.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
  face.style.setProperty('--look',(Math.hypot(dx,dy)<340?clamp(dx/30,-5,5):0)+'deg');
 });
 $('#beranda').addEventListener('pointerleave',()=>face.style.removeProperty('--look'));
 function peek(){
  setTimeout(peek,5500+Math.random()*5500);
  if(quiet()||document.hidden||!face.animate||performance.now()-latest<3000)return;
  const home=atHome();
  if(!home&&(!root.classList.contains('docked')||root.classList.contains('landing')||!guide.hidden))return;
  const sleepy=root.dataset.night&&Math.random()<.6;
  const frames=sleepy?['none','translateY(4px) scale(1.02,.94)','none']:
   ['none','translateY(-6%) rotate(-6deg)','translateY(-3%) rotate(4deg)','none'];
  idle=(home?face:dock.firstElementChild).animate(frames.map(transform=>({transform})),
   {duration:sleepy?1800:920,easing:'ease-in-out'});
  if(sleepy){
   const z=document.createElement('span');z.className='dozing';z.textContent='z Z';z.setAttribute('aria-hidden','true');
   (home?cat:dock).append(z);
   idle.onfinish=idle.oncancel=()=>z.remove();
  }
  if(home&&!reply.textContent&&performance.now()-lastTip>28000&&step<notes.length)say(notes[step++]);
 }
 peek();
}
})();
