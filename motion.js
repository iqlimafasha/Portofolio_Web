(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,hero=$('.hero'),bar=$('.reading');
const quiet=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const limited=navigator.connection?.saveData || navigator.deviceMemory<3;
const calm=()=>quiet.matches||limited;
let tick=0;
function update(){
 tick=0;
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
   animate(el,[{opacity:.12,translate:'0 22px'},{opacity:1,translate:'0 0'}],
    {duration:480,delay:Math.min(2,n)*75,easing:'cubic-bezier(.18,.72,.2,1)',fill:'backwards'});
  }
 },{rootMargin:'0px 0px -2% 0px'});
 all('#proyek h2,.grid article,.paper,.split h2,.split article,.split>dl,.training li,.ventures article,#kontak h2,#kontak .actions,#kontak .socials').forEach(el=>obs.observe(el));
}
$('#mimi').addEventListener('click',()=>{
 const cat=$('#mimi img');
 animate(cat,[{rotate:'0deg'},{rotate:'-9deg',translate:'0 -10px',offset:.36},{rotate:'5deg',offset:.7},{rotate:'0deg'}],{duration:460});
 animate($('#reply'),[{scale:.8,opacity:.4},{scale:1,opacity:1}],{duration:230});
});
function state(){
 root.classList.toggle('rest',!!calm());
 if(calm()){animations.forEach(a=>a.cancel());targets.forEach(reset)}
}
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
 let active=0;
 function render(index){
  active=(index+pics.length)%pics.length;
  const name=pics[active].parentElement.querySelector('h3').textContent;
  const image=album.querySelector('.print');
  image.style.backgroundPosition=['left','center','right'][active];
  image.setAttribute('aria-label','Ilustrasi '+name);
  album.querySelector('#caption').textContent=name;
  album.querySelector('small').textContent=(active+1)+' / '+pics.length;
 }
 pics.forEach((b,i)=>b.onclick=()=>{render(i);album.showModal()});
 album.querySelector('.exit').onclick=()=>album.close();
 album.querySelectorAll('.paging button').forEach((b,i)=>b.onclick=()=>render(active+(i?1:-1)));
 album.onkeydown=e=>{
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
