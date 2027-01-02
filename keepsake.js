(() => {
 'use strict';
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const root=document.documentElement,quiet=()=>root.classList.contains('rest')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const animate=(node,frames,options)=>{if(!quiet()&&node.animate)return node.animate(frames,options)};
 const easing='cubic-bezier(.18,.82,.3,1)';

 // Pointers stay native for text, form controls and users who prefer less motion.
 const tip=document.createElement('div');
 tip.className='ink-tip';tip.hidden=true;tip.setAttribute('aria-hidden','true');document.body.append(tip);
 const labels={'#mimi':'Sapa Mimi','.flight':'Tanya Mimi','.last-cat':'Cap, yuk!', '.grid .pic':'Buka album',
  '.ventures a':'Mampir', '.actions a[download]':'Unduh CV', '.grid article[aria-current=false]':'Pilih proyek'};
 const targets=Object.keys(labels);
 const hide=()=>{tip.hidden=true};
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||quiet()||!fine.matches||e.buttons)return hide();
  const key=targets.find(s=>e.target.closest(s));
  if(!key)return hide();
  if(tip.textContent!==labels[key])tip.textContent=labels[key];
  tip.hidden=false;
  const x=e.clientX+(e.clientX>innerWidth-152?-144:15);
  tip.style.transform='translate3d('+x+'px,'+(e.clientY+(e.clientY>innerHeight-70?-57:19))+'px,0) rotate(-4deg)';
 },{passive:true});
 ['blur','scroll','pointerdown','pointercancel','keydown'].forEach(name=>window.addEventListener(name,hide,{passive:true}));
 document.documentElement.addEventListener('pointerleave',hide);
 document.addEventListener('pointerup',e=>{
  if(quiet()||e.pointerType!=='touch'||!e.isPrimary||!e.target.closest('button,a,summary'))return;
  const parent=e.target.closest('dialog')||document.body,rect=parent.getBoundingClientRect();
  const ring=document.createElement('span');ring.className='tap-flower';ring.setAttribute('aria-hidden','true');
  ring.style.left=(e.clientX-(parent===document.body?0:rect.left))+'px';
  ring.style.top=(e.clientY-(parent===document.body?0:rect.top)+parent.scrollTop)+'px';
  parent.append(ring);
  const fx=ring.animate([{scale:.4,opacity:1},{scale:1.25,opacity:.8,offset:.5},{scale:1.7,opacity:0,translate:'0 -8px'}],{duration:410});
  fx.oncancel=fx.onfinish=()=>ring.remove();
 },{passive:true});
 const chapterNames={beranda:'Halo lagi!',proyek:'Album proyek',pengalaman:'Cerita kerja',publikasi:'Catatan riset',bisnis:'Dua usahaku',organisasi:'Waktu kuliah',tentang:'Tentang Qia',sertifikasi:'Koleksi sertifikat',kontak:'Kirim kabar'};
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(a)$('.passage span').textContent=chapterNames[a.hash.slice(1)]||'Qia';
 },true);

 // Assemble the paper decorations on first entry, leaving the controls in place.
 const assembled=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const node=entry.target;assembled.unobserve(node);
   if(quiet())continue;
   const parts=node.querySelectorAll('.shop,.letter>img,.signature img,.last-bow,.final-kicker img,.filters button,.totals>div,.postcard,.final-words strong');
   parts.forEach((part,i)=>{
    const x=(Math.random()-.5)*58,y=12+Math.random()*34,r=(Math.random()-.5)*25;
    animate(part,[{translate:x+'px '+y+'px',rotate:r+'deg',scale:.82,opacity:.12},
     {translate:'0 -3px',rotate:'1deg',scale:1.02,opacity:1,offset:.78},{translate:'none',scale:1}],
     {duration:590,delay:i*74,easing,fill:'backwards'});
   });
   if(node.id==='proyek')all('.orbit article').forEach((card,i)=>animate(card,[
    {translate:(i-1)*58+'px 48px',rotate:(i-1)*12+'deg',opacity:.1},{translate:'0 0',rotate:'0deg'}],
    {duration:640,delay:i*70,fill:'backwards',easing}));
  }
 },{threshold:.08});
 all('#proyek,.ventures,.totals,.filters,.letter,.keepsake').forEach(node=>assembled.observe(node));

 // Each project keeps its original illustration. The flip side uses local examples only.
 const pages=[
  {label:'Kelompokkan kedai',choices:['Semua','Barat','Tengah','Timur'],answers:['12 kedai contoh dalam 3 kelompok lokasi.','Barat · 4 kedai dekat taman.','Tengah · 5 kedai di sekitar stasiun.','Timur · 3 kedai dekat kampus.']},
  {label:'Pilih sinopsis',choices:['Petualangan','Misteri','Drama'],answers:['Contoh kategori usia · Anak-anak','Contoh kategori usia · Remaja','Contoh kategori usia · Dewasa']},
  {label:'Pilih jam ruang',choices:['09.00','11.00','14.00'],answers:['Ruang A tersedia · 12 kursi.','Ruang A sedang dipakai. Coba pukul 14.00.','Ruang A tersedia · 12 kursi.']}
 ];
 const album=$('#album'),sample=$('#sample'),toggle=$('#demo-toggle'),stage=$('#stage'),image=$('.print'),options=$('.sample-options');
 const colors=['#a74739','#39694d','#66528e'];
 function mapArt(selected){
  const points=[[46,52,1],[76,89,1],[35,112,1],[83,45,1],[142,41,2],[170,71,2],[125,107,2],[168,126,2],[202,92,2],[242,44,3],[273,88,3],[239,118,3]];
  return '<svg viewBox="0 0 310 160" aria-hidden="true"><rect width="310" height="160" fill="#f3e5c5"/><path fill="#c3d9b2" d="M0 0h77l-8 35-51 38H0zM232 137l45-31 33 18v36h-73z"/><path d="M95 -5Q80 51 116 61T144 164" stroke="#89c8d8" stroke-width="11" fill="none"/><path d="M-5 69L60 74 126 54 209 57 320 87M62 -3L52 78 85 170M223 -8L203 60 222 166M-5 131L68 104 182 104 320 144M150 -9L160 51 152 102 182 169" stroke="#fffaf1" fill="none" stroke-width="9"/>'+
   points.map(([x,y,group])=>'<g transform="translate('+x+' '+y+')" opacity="'+(!selected||selected===group?1:.23)+'"><circle r="9" fill="'+colors[group-1]+'" stroke="#fff" stroke-width="2"/><text y="3.5" text-anchor="middle" font-size="10" font-weight="bold" fill="white">'+group+'</text></g>').join('')+'</svg>';
 }
 function filmArt(i){
  const title=['Piknik di Bulan','Kunci Loteng','Seusai Hujan'][i],tag=['Dua kelinci naik roket dari kebun.','Seorang pelajar menemukan surat rahasia.','Dua saudara pulang untuk menjual rumah.'][i];
  return '<div class="cinema"><div class="ticket"><small>BIOSKOP QIA &nbsp; / &nbsp; 0'+(i+1)+'</small><b>'+title+'</b><span>'+tag+'</span></div></div>';
 }
 function roomArt(i){
  return '<div class="room"><b>Ruang A</b><div class="desks '+(i===1?'taken':'')+'">'+'<i></i>'.repeat(12)+'</div><span>'+pages[2].choices[i]+' WIB</span></div>';
 }
 const art=[mapArt,filmArt,roomArt];
 all('.grid .pic').forEach((pic,i)=>{
  const demo=document.createElement('span');demo.className='peek-demo';demo.setAttribute('aria-hidden','true');
  demo.innerHTML=art[i](0)+'<b>Simulasi · '+pages[i].label+'</b>';pic.append(demo);
 });
 let page=0;
 function choose(i){
  const data=pages[page];
  stage.innerHTML=art[page](i);
  options.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  $('.outcome').textContent=data.answers[i];
  animate(stage.firstElementChild,[{opacity:.65,scale:.965},{opacity:1,scale:1}],{duration:245,easing});
 }
 function display(on){
  image.hidden=on;sample.hidden=!on;
  toggle.setAttribute('aria-expanded',String(on));
  toggle.textContent=on?'Lihat ilustrasi':'Coba simulasi';
  if(!on)return;
  options.replaceChildren();
  const data=pages[page];
  options.setAttribute('aria-label',data.label);
  data.choices.forEach((label,i)=>{
   const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>choose(i);
   options.append(button);
  });
  choose(0);
 }
 toggle.hidden=false;
 album.addEventListener('albumchange',e=>{page=e.detail;display(false)});
 toggle.onclick=()=>{display(sample.hidden);animate($('.leaf'),[{transform:'rotateY(-21deg)',opacity:.65},{transform:'rotateY(0deg)',opacity:1}],{duration:350,easing})};
 album.addEventListener('close',()=>{display(false);$('.turning')?.remove()});
 let start;
 $('.leaf').addEventListener('pointerdown',e=>{start=e.isPrimary&&e.pointerType==='touch'&&!e.target.closest('button')?e:null});
 $('.leaf').addEventListener('pointercancel',()=>start=null);
 $('.leaf').addEventListener('pointerup',e=>{
  if(!start||start.pointerId!==e.pointerId)return;
  const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;start=null;
  if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(dy)*1.4)all('.paging button')[dx<0?1:0].click();
 });

 // A tiny, reversible souvenir. No cookies, submissions or remote requests.
 const stamp=$('.stamp-action'),last=$('.last-cat'),marks=$('.prints'),line=$('#goodbye');
 stamp.hidden=false;last.disabled=false;
 const notes=['Sebelum pulang, mau cap kaki Mimi?','Satu jejak kecil buat kamu.','Tinggal satu lagi, nih!','Makasih sudah mampir. Hati-hati di jalan, ya!'];
 function print(){
  const n=marks.childElementCount;
  if(n===3)marks.replaceChildren();
  else{
   const paw=document.createElement('span');
   paw.innerHTML='<svg viewBox="0 0 56 53" fill="currentColor"><ellipse cx="9" cy="23" rx="6" ry="8" transform="rotate(-25 9 23)"/><ellipse cx="20" cy="11" rx="6" ry="9"/><ellipse cx="36" cy="11" rx="6" ry="9"/><ellipse cx="47" cy="23" rx="6" ry="8" transform="rotate(25 47 23)"/><path d="M28 22C21 22 6 38 10 46S23 48 28 48 42 54 46 46 35 22 28 22"/></svg>';
   marks.append(paw);
   animate(paw,[{scale:2,opacity:0},{scale:.8,opacity:1,offset:.6},{scale:1}],{duration:360,easing});
   animate(last.firstElementChild,[{translate:'0 0'},{translate:'0 -10%',rotate:'-10deg'},{translate:'0 0'}],{duration:420});
  }
  const count=marks.childElementCount;
  line.textContent=notes[count];stamp.textContent=['Cap kaki Mimi','Cap lagi · 1/3','Cap lagi · 2/3','Ulangi dari awal'][count];
  last.setAttribute('aria-label',count===3?'Hapus tiga cap Mimi':'Beri cap kaki Mimi');
 }
 last.onclick=stamp.onclick=print;
})();
