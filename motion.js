(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,hero=$('.hero'),bar=$('.reading');
const quiet=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const limited=navigator.connection?.saveData || navigator.deviceMemory<3;
const calm=()=>quiet.matches||limited;
let tick=0;
// Animate a decorative copy so the original button stays in its normal layout.
const catButton=$('#mimi'),dock=$('.logo img'),catIcon=catButton.querySelector('img');
const travelCat=document.createElement('button');
travelCat.className='flight';travelCat.setAttribute('aria-label','Tanya Mimi');travelCat.setAttribute('aria-controls','guide');travelCat.setAttribute('aria-expanded','false');travelCat.append(catIcon.cloneNode());
travelCat.hidden=true;document.body.append(travelCat);
const stamp=$('.welcome'),finish=$('.last-cat');
// The animation never captures input. Dismiss early on navigation.
function dismissStamp(){stamp.remove()}
stamp.addEventListener('animationend',e=>{if(e.target===stamp)dismissStamp()});
addEventListener('keydown',dismissStamp,{once:true});
addEventListener('pointerdown',dismissStamp,{once:true});
function fly(){
 const duration=hero.offsetHeight*.56;
 const t=calm()?0:Math.min(1,Math.max(0,(scrollY-hero.offsetHeight*.11)/duration));
 root.classList.toggle('away',scrollY>hero.offsetHeight);
 root.classList.toggle('flying',t>0);
 root.classList.toggle('docked',t===1);
 const remaining=root.scrollHeight-innerHeight-scrollY;
 const land=t===1?Math.max(0,Math.min(1,1-(remaining-158)/Math.min(300,innerHeight*.35))):0;
 root.classList.toggle('landing',land>0);
 root.classList.toggle('landed',land===1);
 travelCat.tabIndex=t===1&&!land?0:-1;
 travelCat.hidden=t===0||land===1;
 if(!t||land===1)return;
 const spot=dock.getBoundingClientRect(),size=catButton.offsetWidth;
 if(land>0){
  const dest=finish.getBoundingClientRect(),u=land*land*(3-2*land),arc=Math.sin(land*Math.PI);
  const width=spot.width*1.07*(1-u)+dest.width*u;
  const x=(spot.left+spot.width/2)*(1-u)+(dest.left+dest.width/2)*u+arc*Math.min(64,innerWidth*.065);
  const y=(spot.top+spot.height/2)*(1-u)+(dest.top+dest.height/2)*u-arc*36;
  travelCat.style.transform='translate3d('+(x-width/2)+'px,'+(y-width/2)+'px,0) scale('+(width/120)+') rotate('+arc*16+'deg)';
  return;
 }
 const endX=spot.left+spot.width/2,endY=spot.top+spot.height/2;
 const from=t===1?spot:catButton.getBoundingClientRect();
 const blend=t*(2-t),k=(1-t)**3;
 const width=spot.width*1.07+(size-spot.width*1.07)*k;
 const arc=Math.sin(Math.PI*t);
 const x=innerWidth<=740
   ? Math.max(width/2+3,(from.left+from.width/2)*(1-blend)+endX*blend-arc*66)
   : (from.left+from.width/2)*(1-blend)+endX*blend;
 const y=(from.top+from.height/2)*(1-blend)+endY*blend+(innerWidth<=740?60:-52)*arc;
 const spin=-14*Math.sin(Math.PI*t*2);
 travelCat.style.transform='translate3d('+(x-width/2)+'px,'+(y-width/2)+'px,0) scale('+(width/120)+') rotate('+spin+'deg) perspective(520px) rotateY('+(arc*57)+'deg)';
 root.style.setProperty('--bow-opacity',Math.max(0,1-(t-.5)*2));
}
document.fonts?.ready.then(request);
addEventListener('load',request);
addEventListener('pageshow',request);

function update(){
 tick=0;
 if(scrollY>10&&stamp.isConnected)dismissStamp();
 fly();
 const total=Math.max(1,root.scrollHeight-innerHeight);
 bar.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/total))+')';
 if(!calm()&&scrollY<hero.offsetHeight+150){
  const f=Math.min(1,Math.max(0,scrollY/hero.offsetHeight));
  hero.style.setProperty("--drift",f*18+"px");hero.style.setProperty("--bob",-f*13+"px");hero.style.setProperty("--twist",f*10+"deg");
 }
 highlight();
}
function request(){if(!tick)tick=requestAnimationFrame(update)}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
if(window.ResizeObserver)new ResizeObserver(request).observe(document.body);
request();
const animations=new Set();
function animate(el,frames,options){
 if(calm()||!el.animate)return;
 const a=el.animate(frames,options);
 animations.add(a);a.onfinish=a.oncancel=()=>animations.delete(a);
}
const targets=all('.frame,.grid article,.ventures article');
function reset(el){el.classList.remove('tilting');el.style.removeProperty('--rx');el.style.removeProperty('--ry')}
for(const el of targets){
 let raf=0,px,py;
 function clear(){cancelAnimationFrame(raf);raf=0;reset(el)}
 el.addEventListener('pointermove',e=>{
  if(calm()||!fine.matches||e.pointerType==='touch')return;
  px=e.clientX;py=e.clientY;
  if(!raf)raf=requestAnimationFrame(()=>{
   raf=0;if(calm())return;
   const r=el.getBoundingClientRect(),power=el.matches('.frame')?10:6;
   el.style.setProperty('--rx',((.5-(py-r.top)/r.height)*power).toFixed(2)+'deg');
   el.style.setProperty('--ry',(((px-r.left)/r.width-.5)*power).toFixed(2)+'deg');
   el.classList.add('tilting');
  });
 });
 el.addEventListener('pointerleave',clear);el.addEventListener('pointercancel',clear);
}
if(window.IntersectionObserver){
 const obs=new IntersectionObserver(entries=>{
  const group=new Map();
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const el=entry.target;obs.unobserve(el);
   if(entry.boundingClientRect.top<80||el.contains(document.activeElement))continue;
   const parent=el.parentElement;
   const n=group.get(parent)||0;group.set(parent,n+1);
   const card=el.matches('.grid article,.ventures article,.journal article,.paper');
   const frame=card?
    [{clipPath:'inset(0 -22px 90% -22px round 18px)',opacity:.15,transform:'translateY(44px) rotateX(-6deg)'},
     {clipPath:'inset(-24px -22px -22px -22px round 18px)',opacity:1,transform:'translateY(0) rotateX(0)'}]:
    [{opacity:.1,translate:'0 28px'},{opacity:1,translate:'0 0'}];
   animate(el,frame,{duration:card?680:540,delay:Math.min(2,n)*70,easing:'cubic-bezier(.17,.79,.23,1)',fill:'backwards'});
  }
 },{rootMargin:'0px 0px -2% 0px'});
 all('#proyek h2,.paper,.split h2,.split article,.split>dl,.training li,.ventures article,#kontak h2,#kontak .actions,#kontak .socials').forEach(el=>obs.observe(el));
}
$('#mimi').addEventListener('click',()=>{
 const cat=$('#mimi img');
 animate(cat,[{rotate:'0deg'},{rotate:'-9deg',translate:'0 -10px',offset:.36},{rotate:'5deg',offset:.7},{rotate:'0deg'}],{duration:460});
 animate($('#reply'),[{scale:.8,opacity:.4},{scale:1,opacity:1}],{duration:230});
});
function state(){
 request();
 root.classList.toggle('rest',!!calm());
 if(calm()){animations.forEach(a=>a.cancel());targets.forEach(reset)}
}
// Let the primary actions follow a mouse slightly, without moving touch targets.
for(const button of all('.contact,.actions a,.socials a,.ventures a')){
 const resetPull=()=>button.style.removeProperty('translate');
 button.addEventListener('pointermove',e=>{
  if(calm()||!fine.matches||e.pointerType!=='mouse')return;
  const r=button.getBoundingClientRect();
  button.style.translate=((e.clientX-r.left)/r.width-.5)*10+'px '+((e.clientY-r.top)/r.height-.5)*8+'px';
 });
 ['pointerleave','pointercancel','blur'].forEach(type=>button.addEventListener(type,resetPull));
 quiet.addEventListener('change',resetPull);
}
function sprinkle(target){
 if(calm()||!target.animate||$('.petal'))return;
 const r=target.getBoundingClientRect();
 for(let i=0;i<8;i++){
  const p=new Image(),angle=i*Math.PI/4;
  p.className='petal';p.alt='';p.src=i%2?'spark.svg':'heart.svg';
  p.style.left=r.left+r.width/2-9+'px';p.style.top=r.top+r.height/2-9+'px';
  document.body.append(p);
  const move=(d)=>'translate('+Math.cos(angle)*(r.width*.46+d)+'px,'+Math.sin(angle)*(r.height*.46+d)+'px)';
  const a=p.animate([{transform:move(0)+' scale(.4)'},{transform:move(15)+' scale(1)',offset:.34,opacity:1},{transform:move(44)+' rotate(45deg) scale(.36)',opacity:0}],{duration:530,easing:'ease-out'});
  animations.add(a);a.oncancel=a.onfinish=()=>{animations.delete(a);p.remove()};
 }
}
catButton.addEventListener('click',()=>{root.classList.add('greeted');sprinkle(catButton)});
all('.filters button,.intro .solid').forEach(b=>b.addEventListener('click',()=>sprinkle(b)));

state();quiet.addEventListener('change',state);
if(!limited && window.IntersectionObserver){
 function begin(){
  if(calm())return;
  quiet.removeEventListener('change',begin);
  initCharms().catch(()=>root.classList.remove('live-charms'));
 }
 quiet.addEventListener('change',begin);begin();
}
async function initCharms(){
 const canvas=$('#charms'),icons=all('.confetti img'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const strips=await Promise.all([0,1].map(async i=>{
  const img=new Image();img.src='charm'+i+'.webp';await img.decode();return img;
 }));
 let visible=false,raf=0,last=-100,start=performance.now(),items=[],w,h;
 function layout(){
  w=hero.clientWidth;h=hero.clientHeight;
  const ratio=Math.min(1.5,devicePixelRatio);
  canvas.style.width=(w+220)+'px';canvas.style.height=h+'px';canvas.style.left='-110px';
  canvas.width=(w+220)*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
  items=icons.map((el,i)=>({i,img:strips[+el.src.endsWith('heart.svg')],x:el.offsetLeft+el.offsetWidth/2+110,y:el.offsetTop+el.offsetHeight/2,r:el.offsetWidth*.64})).filter(o=>o.i!==2&&o.r);
  last=-100;
 }
 function draw(now){
  if(!visible||document.hidden||calm())return;
  raf=requestAnimationFrame(draw);
  if(now-last<32)return;last=now;
  const t=(now-start)/1000,scroll=Math.min(1,Math.max(0,scrollY/h));
  ctx.clearRect(0,0,w+220,h);
  for(const {i,img,x,y,r} of items){
   const phase=t*1.17+i*2.31,entry=Math.max(0,1-t/.8)**3;
   const frame=Math.round(18+10*Math.sin(phase)+(i%2?1:-1)*8*(scroll+entry*(1-scroll)));
   ctx.save();ctx.translate(x+3*Math.cos(phase),y+5*Math.sin(phase)+scroll*(i%2?30:-23)+entry*12);
   ctx.rotate((i%2?-.22:.19)+.17*Math.sin(phase));
   ctx.drawImage(img,0,frame*112,112,112,-r,-r,2*r,2*r);ctx.restore();
  }
  canvas.dataset.mode='sprites';root.classList.add('live-charms');
 }
 function play(){cancelAnimationFrame(raf);if(visible&&!document.hidden&&!calm())raf=requestAnimationFrame(draw)}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(hero);
 document.addEventListener('visibilitychange',play);quiet.addEventListener('change',play);
 layout();if(window.ResizeObserver)new ResizeObserver(layout).observe(hero);
 addEventListener('resize',layout);addEventListener('load',layout);
}
})();

(()=>{
 const album=document.querySelector('#album'), pics=[...document.querySelectorAll('.pic')];
 const quietAlbum=()=>document.documentElement.classList.contains('rest');
 let active=0;
 function render(index){
  const dir=index>active?1:-1;
  active=(index+pics.length)%pics.length;
  if(album.open && !quietAlbum() && album.animate){
   const leaf=album.querySelector('.leaf');
   leaf.querySelector('.turning')?.remove();
   const old=album.querySelector('.print').cloneNode(false);
   old.className='turning';old.setAttribute('aria-hidden','true');old.hidden=false;
   if(!album.querySelector('#sample').hidden)old.classList.add('paper-back');
   leaf.append(old);
   old.style.transformOrigin=dir>0?'left':'right';
   old.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+dir*-54+'deg)',filter:'brightness(.86)',offset:.6},{transform:'rotateY('+dir*-93+'deg)',opacity:0}],
    {duration:440,easing:'cubic-bezier(.28,.66,.32,1)',fill:'forwards'}).onfinish=()=>old.remove();
  }
  const name=pics[active].parentElement.querySelector('h3').textContent;
  const image=album.querySelector('.print');
  image.style.backgroundPosition=['left','center','right'][active];
  image.setAttribute('aria-label','Ilustrasi '+name);
  album.querySelector('#caption').textContent=name;
  album.querySelector('small').textContent=(active+1)+' / '+pics.length;
  album.dispatchEvent(new CustomEvent('albumchange',{detail:active}));
 }
 pics.forEach((b,i)=>b.onclick=()=>{render(i);album.showModal()});
 album.querySelector('.exit').onclick=()=>album.close();
 album.querySelectorAll('.paging button').forEach((b,i)=>b.onclick=()=>render(active+(i?1:-1)));
 album.onkeydown=e=>{
  if(e.target.closest('.sample-options'))return;
  if(e.key==='ArrowLeft')render(active-1);
  if(e.key==='ArrowRight')render(active+1);
 };
 album.onclick=e=>{
  const r=album.getBoundingClientRect();
  if(e.target===album && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))album.close();
 };
 const filters=document.querySelector('.filters');
 filters.hidden=false;
 const buttons=filters.querySelectorAll('button');
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
  document.querySelectorAll('.training li').forEach(li=>li.hidden=i>0&&!li.textContent.includes(b.textContent));
 });
})();
