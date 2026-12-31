(()=>{
'use strict';
const $=s=>document.querySelector(s), root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>reduced.matches||root.classList.contains('rest');
const sound=$('#sound'),night=$('#night'),mixer=$('#mixer'),music=$('#music'),fx=$('#effects');
const guide=$('#guide'),mimi=$('.flight'),song=$('#song'),pop=$('#chime'),volume=$('#volume');
const pressed=(b,v)=>b.setAttribute('aria-pressed',String(v));
function theme(dark){
 if(dark)root.dataset.night='true';else delete root.dataset.night;
 pressed(night,dark);
 night.title=dark?'Pakai mode siang':'Pakai mode malam';
}
theme(!!root.dataset.night);
night.onclick=()=>{
 theme(!root.dataset.night);
 try{localStorage.setItem('qia-night',root.dataset.night?'1':'0')}catch{}
};
function audioState(){
 pressed(music,!song.paused);
 pressed(fx,effectsOn);
 music.firstElementChild.textContent=song.paused?'Putar':'Jeda';
 fx.firstElementChild.textContent=effectsOn?'Aktif':'Mati';
 sound.classList.toggle('on',effectsOn||!song.paused);
}
let effectsOn=false;
function setVolume(){song.volume=volume.value/100;pop.volume=volume.value/100*.87}
volume.oninput=setVolume;setVolume();
const status=mixer.querySelector('[role=status]');
music.onclick=async()=>{
 status.textContent='';
 if(!song.paused){song.pause();return}
 try{await song.play()}catch{status.textContent='Musiknya belum bisa diputar. Coba lagi, ya.'}
};
song.onplay=song.onpause=audioState;
fx.onclick=()=>{effectsOn=!effectsOn;status.textContent='';audioState()};
document.addEventListener('click',e=>{
 if(!effectsOn||!e.target.closest('a,button,summary')||music.contains(e.target))return;
 pop.currentTime=0;
 pop.play().catch(()=>{status.textContent='Efek suaranya belum bisa diputar.'});
});
function show(panel,toggle,value){
 panel.hidden=!value;
 toggle.setAttribute('aria-expanded',String(value));
}
const hideGuide=()=>show(guide,mimi,false);
const hideMixer=()=>show(mixer,sound,false);
sound.onclick=()=>show(mixer,sound,mixer.hidden);
const pointers=[
 ['proyek','Penasaran Qia ngapain aja waktu kuliah?','Buka album proyek'],
 ['publikasi','Qia pernah memetakan lebih dari 400 kedai kopi di Depok.','Baca tentang risetnya'],
 ['pengalaman','Dari ngajar robotik sampai ikut sensus, ceritanya ada di sini.','Lihat pengalaman'],
 ['bisnis','Ada dua usaha yang Qia kelola. Mau mampir?','Intip kedua toko'],
 ['organisasi','Di kampus, Qia juga aktif di Forum Perempuan dan BEM.','Lihat kegiatan'],
 ['sertifikasi','Mau lihat pelatihan yang pernah Qia ikuti?','Buka koleksi'],
 ['kontak','Mau ngobrol langsung sama Qia?','Hubungi Qia'],
 ['beranda','Makasih udah nemenin aku sampai sini!','Balik ke atas']
];
mimi.onclick=e=>{
 if(!guide.hidden){hideGuide();return}
 const [id,hint,label]=pointers.find(([id])=>$('#'+id).getBoundingClientRect().top>innerHeight*.62)||pointers.at(-1);
 guide.querySelector('p').textContent=hint;
 const link=guide.querySelector('a');link.textContent=label;link.href='#'+id;
 show(guide,mimi,true);if(e.detail===0)link.focus({preventScroll:true});
};
guide.querySelector('button').onclick=()=>{hideGuide();mimi.focus()};
document.addEventListener('click',e=>{
 if(!mixer.contains(e.target)&&!sound.contains(e.target))hideMixer();
 if(!mimi.contains(e.target)&&(!guide.contains(e.target)||e.target.closest('a')))hideGuide();
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 if(!mixer.hidden){hideMixer();sound.focus()}
 if(!guide.hidden){hideGuide();mimi.focus()}
});

let smooth;
const album=$('#album'),passage=$('.passage');
function configure(){
 smooth?.destroy();smooth=null;
 if(!calm()&&window.Lenis){
  smooth=new window.Lenis({lerp:.115,autoRaf:true,smoothWheel:true,syncTouch:false,
   virtualScroll:({deltaX,deltaY,event})=>!album.open&&!event.shiftKey&&Math.abs(deltaY)>=Math.abs(deltaX)});
 }
}
configure();reduced.addEventListener('change',()=>{configure();hideGuide();passage.classList.remove('crossing')});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
 const target=document.getElementById(a.hash.slice(1));if(!target)return;
 const distance=target.getBoundingClientRect().top;
 if(!calm()&&Math.abs(distance)>innerHeight*.7){
  passage.classList.remove('crossing');void passage.offsetWidth;passage.classList.add('crossing');
 }
 if(!smooth)return;
 e.preventDefault();
 if(location.hash!==a.hash)history.pushState(null,'',a.hash);
 smooth.scrollTo(target,{offset:-104,duration:Math.min(1.05,.45+Math.abs(distance)/9000),
  easing:t=>1-(1-t)**3,onComplete:()=>{
   if(e.detail===0){target.tabIndex=-1;target.focus({preventScroll:true})}
  }});
});
passage.addEventListener('animationend',()=>passage.classList.remove('crossing'));

const totals=$('.totals');
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  observer.disconnect();
  if(calm())return;
  totals.querySelectorAll('strong').forEach(el=>{
   const full=el.textContent,end=parseInt(full),start=performance.now();
   el.setAttribute('aria-label',full);
   function count(now){
    const f=Math.max(0,(now-start)/1100);
    if(f>=1||calm()){el.textContent=full;return}
    el.textContent=Math.floor(end*(1-(1-f)**3))+(full.endsWith('+')?'+':'');
    requestAnimationFrame(count);
   }
   requestAnimationFrame(count);
  });
 },{threshold:.15});
 observer.observe(totals);
}

const track=$('#proyek .grid'),cards=[...track.children],controls=$('.album-tools');
const counter=controls.querySelector('span');
let selected=-1,frame=0;
track.classList.add('deck');controls.hidden=false;
function refresh(){
 frame=0;
 let closest=0,delta=Infinity;
 const middle=track.scrollLeft+track.clientWidth/2;
 for(const [i,card] of cards.entries()){
  const diff=(card.offsetLeft+card.offsetWidth/2-middle)/card.offsetWidth;
  const edge=Math.min(1,Math.abs(diff));
  if(Math.abs(diff)<delta){delta=Math.abs(diff);closest=i}
  card.style.setProperty('--lean',calm()?'0deg':(Math.sign(diff)*edge*3.8)+'deg');
  card.style.setProperty('--size',calm()?1:1-edge*.075);
  card.style.setProperty('--alpha',1-edge*.14);
 }
 if(closest!==selected){
  selected=closest;
  counter.textContent=(selected+1)+' / '+cards.length;
  cards.forEach((el,i)=>el.setAttribute('aria-current',String(i===selected)));
 }
}
function move(index,instant=false){
 const card=cards[(index+cards.length)%cards.length];
 track.scrollTo({left:card.offsetLeft-(track.clientWidth-card.offsetWidth)/2,
   behavior:instant||calm()?'instant':'smooth'});
}
track.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(refresh)},{passive:true});
controls.firstElementChild.onclick=()=>move(selected-1);
controls.lastElementChild.onclick=()=>move(selected+1);
track.addEventListener('keydown',e=>{
 if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
 e.preventDefault();track.focus({preventScroll:true});move(selected+(e.key==='ArrowRight'?1:-1));
});
cards.forEach((card,i)=>{
 card.addEventListener('focusin',()=>{if(i!==selected)move(i)});
 card.addEventListener('click',e=>{if(!e.target.closest('button,a,summary')&&i!==selected)move(i)});
});
move(innerWidth>900?1:0,true);refresh();
let trackWidth=track.clientWidth;
if(window.ResizeObserver)new ResizeObserver(()=>{
 if(trackWidth===track.clientWidth)return;
 trackWidth=track.clientWidth;move(selected,true);refresh();
}).observe(track);
reduced.addEventListener('change',refresh);
})();
