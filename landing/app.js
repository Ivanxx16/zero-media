/* ---------- datos (editables) ---------- */
const WHATSAPP='593990000000'; // * reemplazar por el número real
const I={UNIVTH:"/landing/assets/zm_av_universitaria.jpg",UNIVFULL:"/landing/assets/zm_av_universitaria.jpg",PUERTAV:"/landing/assets/zm_puerta.jpg",FOOD:"/landing/assets/promo_food.jpg",RETAIL:"/landing/assets/promo_retail.jpg",TECH:"/landing/assets/promo_tech.jpg",CENTRO:"/landing/assets/pantalla_centro_loja.jpg",LOURDES:"/landing/assets/pantalla_calle_lourdes.jpg",PUERTA:"/landing/assets/zm_puerta.jpg",CENTROHD:"/landing/assets/pantalla_centro_loja.jpg",LOURDESHD:"/landing/assets/pantalla_calle_lourdes.jpg",PUERTAHD:"/landing/assets/zm_puerta.jpg",RETAILHD:"/landing/assets/promo_retail.jpg",TECHHD:"/landing/assets/promo_tech.jpg",PCALLEI:"/landing/assets/zm_av_universitaria.jpg",FOODS:"/landing/assets/promo_food.jpg",MODAS:"/landing/assets/promo_retail.jpg",TECHS:"/landing/assets/promo_tech.jpg"};

/* ilustraciones vectoriales para formatos sin foto */
const V={
 totem:`<svg viewBox="0 0 320 200"><defs><linearGradient id="gt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2230"/><stop offset="1" stop-color="#12141a"/></linearGradient></defs><rect x="138" y="34" width="44" height="122" rx="6" fill="#0a0b0e" stroke="#3a3f4b"/><rect x="143" y="39" width="34" height="96" rx="2" fill="#FF8A1F" opacity=".9"/><rect x="148" y="160" width="24" height="6" rx="2" fill="#3a3f4b"/></svg>`,
 valla:`<svg viewBox="0 0 320 200"><rect x="70" y="40" width="180" height="84" rx="3" fill="#0a0b0e" stroke="#3a3f4b"/><rect x="76" y="46" width="168" height="72" fill="#e9e7e1"/><rect x="88" y="60" width="70" height="8" fill="#0a0b0e"/><rect x="88" y="74" width="46" height="8" fill="#0a0b0e"/><circle cx="214" cy="82" r="20" fill="#FF8A1F"/><path d="M150 124 V170 M170 124 V170" stroke="#3a3f4b" stroke-width="5"/></svg>`,
 hibrida:`<svg viewBox="0 0 320 200"><rect x="60" y="38" width="200" height="88" rx="3" fill="#0a0b0e" stroke="#3a3f4b"/><rect x="66" y="44" width="120" height="76" fill="#e9e7e1"/><rect x="190" y="44" width="64" height="76" fill="#2F6BFF"/><rect x="78" y="58" width="60" height="8" fill="#0a0b0e"/><rect x="78" y="72" width="40" height="8" fill="#0a0b0e"/><path d="M160 126 V170" stroke="#3a3f4b" stroke-width="6"/></svg>`,
 paradero:`<svg viewBox="0 0 320 200"><path d="M70 60 H250" stroke="#3a3f4b" stroke-width="6"/><path d="M80 60 V170 M240 60 V170" stroke="#3a3f4b" stroke-width="4"/><rect x="180" y="74" width="50" height="86" rx="2" fill="#e9e7e1"/><rect x="186" y="82" width="38" height="42" fill="#FF8A1F"/><path d="M96 136 H160" stroke="#3a3f4b" stroke-width="5"/></svg>`,
 mural:`<svg viewBox="0 0 320 200"><rect x="40" y="30" width="240" height="140" fill="#1f232d"/><path d="M40 30 L280 30 L280 170 L40 170 Z" fill="none" stroke="#2a2e38"/><circle cx="120" cy="100" r="44" fill="#FF8A1F"/><path d="M170 70 H250 M170 90 H236 M170 110 H250" stroke="#e9e7e1" stroke-width="8"/><path d="M40 70 H280 M40 120 H280" stroke="#000" opacity=".15"/></svg>`,
 integral:`<svg viewBox="0 0 320 200"><rect x="60" y="48" width="112" height="70" rx="4" fill="#0a0b0e" stroke="#3a3f4b"/><rect x="66" y="54" width="100" height="58" fill="#2F6BFF"/><rect x="184" y="38" width="36" height="88" rx="4" fill="#0a0b0e" stroke="#3a3f4b"/><rect x="189" y="43" width="26" height="70" fill="#FF8A1F"/><rect x="232" y="66" width="34" height="52" fill="#e9e7e1"/></svg>`
};

const CATS={
 dooh:{d:'Pantallas LED que rotan tu anuncio todo el día.',items:[
  {id:'led-ext',n:'LED exterior',p:'Plazas e ingresos de la ciudad.',img:'CENTRO',on:1,s:'Pantallas LED'},
  {id:'led-int',n:'LED interior',p:'Mall y terminal, audiencia que espera.',img:'RETAIL',on:1,s:'Pantallas LED'},
  {id:'circuito',n:'Circuito completo',p:'Tu anuncio en las 6 pantallas.',img:'LOURDES',on:1,s:'Pantallas LED'},
  {id:'totem',n:'Tótem LED',p:'Vertical, a la altura de la mirada.',svg:'totem',on:0,s:'Tótems'}]},
 ooh:{d:'Vallas, paraderos y murales que se quedan en la calle.',items:[
  {id:'valla',n:'Valla tradicional',p:'Gran formato en avenidas principales.',svg:'valla',on:0,s:'Valla tradicional'},
  {id:'hibrida',n:'Valla híbrida',p:'Lona fija con módulo LED.',svg:'hibrida',on:0,s:'Valla híbrida'},
  {id:'paradero',n:'Paraderos',p:'Presencia diaria en las paradas.',svg:'paradero',on:0,s:'Paraderos'},
  {id:'mural',n:'Murales',p:'Arte urbano con tu marca.',svg:'mural',on:0,s:'Murales'}]},
 scn:{d:'',items:[
  {id:'p-univ',n:'Pantalla Av. Universitaria',s:'Pantallas LED'},
  {id:'p-centro',n:'Pantalla Parque Central',s:'Pantallas LED'},
  {id:'p-lourdes',n:'Pantalla Calle Lourdes',s:'Pantallas LED'},
  {id:'p-puerta',n:'Pantalla Puerta de la Ciudad',s:'Pantallas LED'},
  {id:'p-mall',n:'Pantalla Mall del Valle',s:'Pantallas LED'},
  {id:'p-terminal',n:'Pantalla Terminal Terrestre',s:'Pantallas LED'}]},
 brand:{d:'Diseñamos y animamos tu anuncio para cada pantalla.',items:[
  {id:'diseno',n:'Diseño de anuncio',p:'Piezas listas para cada formato.',img:'FOOD',on:1,s:'Branding'},
  {id:'motion',n:'Animación',p:'Movimiento que capta la mirada.',img:'TECH',on:1,s:'Branding'},
  {id:'video',n:'Video corto',p:'Spots de 10 a 15 segundos.',img:'RETAIL',on:1,s:'Branding'},
  {id:'integral',n:'Campaña integral',p:'Pantallas, exterior y contenido.',svg:'integral',on:1,s:'Branding'}]}
};
const SECTORS=['Restaurantes','Retail','Educación','Salud','Banca','Eventos','Inmobiliario','Turismo'];
const SERVICES=['Pantallas LED','Valla tradicional','Valla híbrida','Tótems','Paraderos','Murales','Branding','Otros'];
const PROVS=['Azuay','Bolívar','Cañar','Carchi','Chimborazo','Cotopaxi','El Oro','Esmeraldas','Galápagos','Guayas','Imbabura','Loja','Los Ríos','Manabí','Morona Santiago','Napo','Orellana','Pastaza','Pichincha','Santa Elena','Santo Domingo de los Tsáchilas','Sucumbíos','Tungurahua','Zamora Chinchipe'];

const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>1-Math.pow(1-t,3);

/* ---------- pantallas de la red (datos del sistema) ---------- */
const OPTS=[
 {id:'p-univ',n:'Av. Universitaria',c:'#FFC977'},
 {id:'p-centro',n:'Parque Central',c:'#FFC977'},
 {id:'p-lourdes',n:'Calle Lourdes',c:'#FFC977'},
 {id:'p-puerta',n:'Puerta de la Ciudad',c:'#FFC977'},
 {id:'p-mall',n:'Mall del Valle',c:'#FFC977'},
 {id:'p-terminal',n:'Terminal Terrestre',c:'#FFC977'}
];
$$('[data-img]').forEach(im=>im.src=I[im.dataset.img]);
/* los anuncios rotan en cada pantalla LED de las fotos */
$$('.led').forEach(led=>{const L=[...led.children];let k=0;setInterval(()=>{L[k].classList.remove('on');k=(k+1)%L.length;L[k].classList.add('on')},4000)});

/* ---------- hero: apertura del recuadro ---------- */
const hero=$('#inicio'),frame=$('#frame'),tvBezel=$('#tvBezel'),heroMascota=$('#heroMascota'),w1=$('#w1'),w2=$('#w2'),wl=$('#wl'),w1l=$('#w1l'),w2l=$('#w2l'),cue=$('#cue'),hcta=$('#hcta'),veil=$('#veil');
const zs=$$('.bgi .z');
const easeHero=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
let P=0,curP=0,targetP=0,heroRaf=0,heroLastT=0,HM={vw:1280,vh:720,heroTop:0,dist:1000,L0:100,T0:100,wid0:900,hh0:500,cx0:550,cy0:350,sMax:1.5};
function measureHero(){
 const vw=document.documentElement.clientWidth,vh=innerHeight;
 const heroTop=hero.getBoundingClientRect().top+scrollY;
 const dist=Math.max(1,hero.offsetHeight-vh);
 const b1=w1.offsetTop+w1.offsetHeight,t2=w2.offsetTop,gap=Math.max(8,vh*.01);
 const top0=b1+gap,bot0=vh-t2+gap,h0=Math.max(180,vh-top0-bot0);
 const AR=1376/768;
 const wid0=Math.min(vw*(vw<=600?.95:.84),h0*AR),hh0=wid0/AR;
 const L0=(vw-wid0)/2,T0=top0+(h0-hh0)/2;
 const cx0=L0+wid0/2,cy0=T0+hh0/2,sMax=Math.max(vw/Math.max(1,wid0),vh/Math.max(1,hh0));
 HM={vw,vh,heroTop,dist,L0,T0,wid0,hh0,cx0,cy0,sMax};
 frame.style.left=L0+'px';frame.style.top=T0+'px';frame.style.width=wid0+'px';frame.style.height=hh0+'px';frame.style.clipPath='none';
 if(tvBezel){tvBezel.style.left=L0+'px';tvBezel.style.top=T0+'px';tvBezel.style.width=wid0+'px';tvBezel.style.height=hh0+'px';}
 if(heroMascota&&vw>960){
  // Mascota abajo a la izquierda, sin tapar la pantalla
  heroMascota.style.width='';
  const mw=Math.min(heroMascota.offsetWidth||330,Math.max(140,L0-24));
  heroMascota.style.width=mw+'px';
  const mh=heroMascota.offsetHeight||Math.round(mw*.9);
  // Burbuja arriba a la derecha de la pantalla, con la cola apuntando a la TV
  heroMascota.style.left=(vw-L0+Math.max(8,(L0-mw)/2))+'px';
  heroMascota.style.top=Math.max(88,T0-mh*.28)+'px';
 }
}
function renderHeroAt(p){
 const {vw,vh,L0,T0,wid0,hh0,cx0,cy0,sMax}=HM;
 P=p;
 const e=easeHero(cl(p/.62));
 const s=lerp(1,sMax,e),dx=lerp(0,vw/2-cx0,e),dy=lerp(0,vh/2-cy0,e),rad=lerp(14,0,e);
 const tf=`translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) scale(${s.toFixed(4)})`;
 frame.style.transform=tf;
 frame.style.borderRadius=(rad/s).toFixed(2)+'px';
 const Wd=wid0*s,Hd=hh0*s,L=cx0+dx-Wd/2,T=cy0+dy-Hd/2,b=vh-T-Hd,r=vw-L-Wd;
 wl.style.clipPath=`inset(${Math.max(0,T).toFixed(1)}px ${Math.max(0,r).toFixed(1)}px ${Math.max(0,b).toFixed(1)}px ${Math.max(0,L).toFixed(1)}px round ${rad.toFixed(1)}px)`;
 if(tvBezel){
  const bOp=cl(1-e*2.2);
  tvBezel.style.opacity=bOp;
  if(bOp>0.01){tvBezel.style.transform=tf;}
 }
 if(heroMascota&&vw>960){
  const mOp=cl(1-scrollY/40);
  heroMascota.style.opacity=mOp;
  heroMascota.style.pointerEvents=mOp>.2?'auto':'none';
  heroMascota.style.translate=`${(e*48).toFixed(1)}px 0`;
 }
 zs.forEach(z=>z.style.setProperty('--zs','1'));
 veil.style.opacity=(.75*cl((p-.62)/.15)).toFixed(3);
 const o=easeHero(cl((p-.62)/.2));
 const ty1=(-o*vh*.02).toFixed(1),ty2=(o*vh*.02).toFixed(1);
 w1.style.transform=`translate3d(0,${ty1}px,0)`;w1l.style.transform=`translate3d(0,${ty1}px,0)`;
 w2.style.transform=`translate3d(0,${ty2}px,0)`;w2l.style.transform=`translate3d(0,${ty2}px,0)`;
 cue.style.transform=`translate3d(-50%,${(vh-Math.max(0,b)-62).toFixed(1)}px,0)`;
 cue.style.opacity=cl(1-p/.1);
 const hc=cl((p-.65)/.12);hcta.style.opacity=hc;hcta.style.transform=`translate3d(-50%,calc(-50% + ${((1-hc)*16).toFixed(1)}px),0)`;hcta.classList.toggle('live',hc>.6);
 $('#nav').classList.toggle('ink',p<.35);
}
function heroFrame(immediate=false){
 targetP=cl((scrollY-HM.heroTop)/HM.dist);
 if(immediate){curP=targetP;renderHeroAt(curP);return;}
 if(!heroRaf){heroLastT=performance.now();heroRaf=requestAnimationFrame(heroStep);}
}
function heroStep(now){
 const dt=Math.min(.05,Math.max(.001,(now-heroLastT)/1000));
 heroLastT=now;
 const diff=targetP-curP;
 if(Math.abs(diff)<.0004){
  curP=targetP;renderHeroAt(curP);heroRaf=0;return;
 }
 curP+=diff*(1-Math.exp(-10*dt));
 renderHeroAt(curP);
 heroRaf=requestAnimationFrame(heroStep);
}

if(heroMascota){
 let mHover=false,mRaf=0,mTargetX=0,mCurX=0;
 function mStep(t){
  const sway=mHover?Math.sin(t*.007)*14:0;
  const rot=mHover?Math.sin(t*.007)*5.5+mCurX*4:0;
  const bob=mHover?-Math.abs(Math.sin(t*.014))*7:0;
  mCurX+=(mTargetX-mCurX)*.18;
  const tx=(sway+mCurX*10).toFixed(2);
  heroMascota.style.transform=`translate(${tx}px,${bob.toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${mHover?1.04:1})`;
  if(mHover||Math.abs(mCurX)>.01){mRaf=requestAnimationFrame(mStep)}else{heroMascota.style.transform='';mRaf=0}
 }
 heroMascota.addEventListener('mouseenter',()=>{mHover=true;if(!mRaf)mRaf=requestAnimationFrame(mStep)});
 heroMascota.addEventListener('mousemove',e=>{const r=heroMascota.getBoundingClientRect();mTargetX=((e.clientX-r.left)/Math.max(1,r.width)-.5)*2});
 heroMascota.addEventListener('mouseleave',()=>{mHover=false;mTargetX=0});
}

/* ---------- nosotros: la red en vivo ---------- */
const NET=[
 {n:'Av. Universitaria',f:'Eje comercial · 24/7',r:1376/768},
 {n:'Parque Central',f:'+52K personas al día',r:1024/767},
 {n:'Calle Lourdes',f:'+28K personas al día',r:1024/615},
 {n:'Puerta de la Ciudad',f:'+48K vehículos al día',r:1024/768},
 {n:'Mall del Valle',f:'+48K visitas al día',r:1376/768},
 {n:'Terminal Terrestre',f:'+31K personas al día',r:1376/768}
];
let nk=0;const nlys=$$('.nly');
$('#ntabs').innerHTML=NET.map((r,i)=>`<button class="ntab${i?'':' on'}" data-k="${i}">${r.n}<i></i></button>`).join('');
const ntabs=$$('.ntab');
function nshow(k){nk=k;nlys.forEach((l,i)=>l.classList.toggle('on',i===k));
 ntabs.forEach((t,i)=>{t.classList.toggle('on',i===k);const b=t.querySelector('i');b.style.animation='none';void b.offsetWidth;b.style.animation=''});
 $$('.band-item').forEach(b=>b.classList.toggle('on',Number(b.dataset.k)===k));
 const nm=$('#nname');nm.textContent=NET[k].n;nm.classList.remove('sw');void nm.offsetWidth;nm.classList.add('sw');
 const f=$('#nfacts');f.textContent=NET[k].f;f.classList.remove('sw');void f.offsetWidth;f.classList.add('sw');nsize()}
function nsize(){const v=$('.nview');if(v)v.style.height=''}
addEventListener('resize',nsize);
nshow(0);
ntabs.forEach(t=>{t.addEventListener('click',()=>{const k=+t.dataset.k;nshow(k);centerBandItem(k);});t.querySelector('i').addEventListener('animationend',()=>nshow((nk+1)%NET.length))});
$('#nbtn').addEventListener('click',()=>{$('#pantallas').scrollIntoView({behavior:'smooth'});setTimeout(()=>select(nk),500)});
let bandLocations=NET.map((r,i)=>({n:r.n,k:i}));
let bandHover=false,bandDrag=false,bandScrollAcc=0,bandLastT=0;
function renderBandCarousel(){
 const b=$('#band');if(!b)return;
 const list=[...bandLocations,...bandLocations];
 b.innerHTML=list.map(r=>`<button type="button" class="band-item${r.k===nk?' on':''}" data-k="${r.k}" data-name="${r.n}">${r.n}</button>`).join('');
}
function centerBandItem(k){
 const vp=$('#bandViewport'),b=$('#band');if(!vp||!b)return;
 const target=b.querySelector(`.band-item[data-k="${k}"]`);
 if(!target)return;
 const targetLeft=target.offsetLeft-(vp.clientWidth-target.offsetWidth)/2;
 vp.scrollTo({left:Math.max(0,targetLeft),behavior:'smooth'});
 bandScrollAcc=Math.max(0,targetLeft);
}
renderBandCarousel();
const bandEl=$('#band'),bandWrap=$('#bandWrap'),bandVp=$('#bandViewport');
if(bandEl){
 bandEl.addEventListener('click',e=>{
  const btn=e.target.closest('.band-item');if(!btn)return;
  const k=Number(btn.dataset.k);
  if(k>=0&&k<NET.length){nshow(k);}
  else{$('#pantallas')?.scrollIntoView({behavior:'smooth'});}
 });
}
if(bandVp&&bandWrap){
 let dragX=0,dragScroll=0;
 bandWrap.addEventListener('mouseenter',()=>{bandHover=true;});
 bandWrap.addEventListener('mouseleave',()=>{bandHover=false;bandLastT=performance.now();});
 bandVp.addEventListener('mousedown',e=>{bandDrag=true;dragX=e.pageX;dragScroll=bandVp.scrollLeft;bandWrap.classList.add('dragging');});
 addEventListener('mouseup',()=>{if(bandDrag){bandDrag=false;bandScrollAcc=bandVp.scrollLeft;bandWrap.classList.remove('dragging');bandLastT=performance.now();}});
 bandVp.addEventListener('mousemove',e=>{if(!bandDrag)return;e.preventDefault();bandVp.scrollLeft=dragScroll-(e.pageX-dragX);bandScrollAcc=bandVp.scrollLeft;});

 function bandStep(now){
  if(!bandLastT)bandLastT=now;
  const dt=Math.min(.05,Math.max(.001,(now-bandLastT)/1000));
  bandLastT=now;
  if(!bandHover&&!bandDrag&&bandEl){
   const half=bandEl.scrollWidth/2;
   if(half>0){
    bandScrollAcc+=52*dt;
    if(bandScrollAcc>=half)bandScrollAcc-=half;
    bandVp.scrollLeft=bandScrollAcc;
    // Sincronizar el elemento centrado en el carrusel con el panel superior
    const centerX=bandVp.getBoundingClientRect().left+bandVp.clientWidth/2;
    let bestBtn=null,bestDist=Infinity;
    bandEl.querySelectorAll('.band-item').forEach(btn=>{
     const k=Number(btn.dataset.k);
     if(k<0||k>=NET.length)return;
     const r=btn.getBoundingClientRect();
     const d=Math.abs((r.left+r.width/2)-centerX);
     if(d<bestDist){bestDist=d;bestBtn=btn;}
    });
    if(bestBtn){
     const targetK=Number(bestBtn.dataset.k);
     if(targetK!==nk)nshow(targetK);
    }
   }
  }
  requestAnimationFrame(bandStep);
 }
 requestAnimationFrame(bandStep);
}
fetch('/api/v1/public/screens').then(r=>r.ok?r.json():null).then(d=>{
 if(!d||!Array.isArray(d.screens)||!d.screens.length)return;
 const existing=new Set(bandLocations.map(x=>x.n.toLowerCase()));
 d.screens.forEach(sc=>{
  const label=(sc.location||sc.name||'').trim();
  if(label&&!existing.has(label.toLowerCase())){
   existing.add(label.toLowerCase());
   bandLocations.push({n:label,k:-1});
  }
 });
 renderBandCarousel();
}).catch(()=>{});

/* ---------- mapa real de Loja (datos © OpenStreetMap) ---------- */
function placePins(){const v=$('.vmap'),svg=$('#mapsvg');if(!v)return;const W=v.clientWidth,H=v.clientHeight;if(!W||!H)return;
 const narrow=W<560,vh=narrow?700:515,vw=vh*W/H,cx=250;const x0=narrow?cx-vw/2:cx-vw*.33,y0=narrow?68:62;
 svg.setAttribute('viewBox',`${x0} ${y0} ${vw} ${vh}`);const k=H/vh;
 $$('.pin',v).forEach(p=>{p.style.left=((+p.dataset.x-x0)*k)+'px';p.style.top=((+p.dataset.y-y0)*k)+'px'})}
addEventListener('resize',placePins);

const PININFO={
 univ:{n:'Av. Universitaria',z:'Eje comercial',img:'UNIVTH',pos:'50% 28%',f:['Pantalla LED','24/7']},
 centro:{n:'Parque Central',z:'Centro histórico',img:'CENTROHD',pos:'50% 45%',f:['+52.000 personas/día','65"']},
 lourdes:{n:'Calle Lourdes',z:'Distrito gourmet',img:'LOURDESHD',f:['+28.000 personas/día','65" Full HD']},
 puerta:{n:'Puerta de la Ciudad',z:'Ingreso norte',img:'PUERTAV',fit:1,f:['+48.000 vehículos/día','75"']},
 mall:{n:'Mall del Valle',z:'Zona norte · Valle',img:'RETAILHD',pos:'50% 40%',f:['+48.000 visitas/día','75"']},
 term:{n:'Terminal Terrestre',z:'Hub de tránsito',img:'TECHHD',f:['+31.000 personas/día','24/7']}};
let tvT;
const AR={PCALLEI:1376/768,CENTROHD:1024/767,LOURDESHD:1024/615,PUERTAHD:1024/768};
const PIN2ID={univ:'p-univ',centro:'p-centro',lourdes:'p-lourdes',puerta:'p-puerta',mall:'p-mall',term:'p-terminal'};let curPin=null;
function showTV(k){curPin=k;clearTimeout(tvT);const d=PININFO[k],tv=$('#ctv'),im=$('#tvimg');tv.style.setProperty('--ar','16/9');tv.classList.remove('univ');
 tv.classList.toggle('free',!d.img);if(d.img){im.src=I[d.img];im.style.objectPosition=d.pos||'50% 50%';im.style.objectFit=d.fit?'contain':'cover';im.style.animation='none';void im.offsetWidth;im.style.animation=''}
 $('#tvname').textContent=d.n;$('#tvzone').textContent=d.z;$('#tvfacts').innerHTML=d.f.map(x=>`<span>${x}</span>`).join('');
 $$('.pin').forEach(p=>p.classList.toggle('on',p.dataset.p===k));$('#camp').classList.add('tv')}
function hideTV(){}
$$('.pin').forEach(p=>{p.addEventListener('mouseenter',()=>showTV(p.dataset.p));p.addEventListener('mouseleave',hideTV);
 p.addEventListener('click',e=>{e.stopPropagation();p.classList.toggle('sel');renderCamp();showTV(p.dataset.p)})});
$('#camp').addEventListener('mouseenter',()=>clearTimeout(tvT));$('#camp').addEventListener('mouseleave',hideTV);
showTV('centro');
$('#tvbtn').addEventListener('click',e=>{e.preventDefault();const id=PIN2ID[curPin];if(id&&!inCart(id)){cart.push(id);sync();toast(`${findItem(id).n} agregada a tu carrito`)}openCart(0)});

/* ---------- cómo funciona: guía interactiva ---------- */
const gsteps=$$('.gstep'),gviews=$$('.vs');let gk=0,gpaused=false,gseen=false,TT=[];
const later=(f,ms)=>TT.push(setTimeout(f,ms));
const moveCur=(c,x,y)=>{c.style.left=x;c.style.top=y};
const clickCur=c=>{c.classList.remove('clk');void c.offsetWidth;c.classList.add('clk')};
function countTo(el,to,ms,fmt=v=>v){const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/ms);el.textContent=fmt(Math.round(to*(1-Math.pow(1-p,3))));if(p<1&&gviews[gk].contains(el))requestAnimationFrame(f)})(t0)}
const REACH={centro:52,puerta:48,lourdes:28,mall:48,term:31,univ:0};
let reachNow=0;
function renderCamp(){const sel=$$('.pin.sel'),list=$('#clist');
 list.innerHTML=sel.map(p=>{const k=REACH[p.dataset.p];return `<li>${p.querySelector('b').textContent}<small>${k?'+'+k+'K':'24/7'}</small></li>`}).join('');
 $('#ccount').textContent=sel.length;$('#cempty').style.display=sel.length?'none':'';
 const to=sel.reduce((a,p)=>a+REACH[p.dataset.p],0),from=reachNow;reachNow=to;const el=$('#creach'),t0=performance.now();
 (function f(t){const q=Math.min(1,(t-t0)/600);el.textContent=Math.round(from+(to-from)*q);if(q<1)requestAnimationFrame(f)})(t0)}
const SC=[
 // 1 · elegir en el mapa
 v=>{placePins();showTV('centro');const pins=$$('.pin',v),cur=v.querySelector('.cur'),list=$('#clist');let reach=0,n=0;
  pins.forEach(p=>p.classList.remove('in','sel'));reachNow=0;renderCamp();cur.style.opacity='';
  moveCur(cur,'55%','96%');
  pins.forEach((p,i)=>later(()=>p.classList.add('in'),150+i*110));
  const PICK=[['centro','Parque Central',52],['puerta','Puerta de la Ciudad',48],['lourdes','Calle Lourdes',28]];
  PICK.forEach(([id,nm,k],i)=>{const p=v.querySelector(`[data-p="${id}"]`);
   later(()=>moveCur(cur,(parseFloat(p.style.left)+4)+'px',(parseFloat(p.style.top)+4)+'px'),1000+i*1500);
   later(()=>{clickCur(cur);p.classList.add('sel');renderCamp();showTV(id)},1850+i*1500)})},
 // 2 · subir
 v=>{const cv=$('#cv'),ch=$('#fchip'),cur=$('#cur2'),rows=$$('#uprows li');
  cv.classList.remove('drop','done');ch.classList.remove('gone');ch.style.transition='none';ch.style.left='72%';ch.style.top='88%';cur.style.transition='none';moveCur(cur,'80%','95%');
  $('#upbar').style.transition='none';$('#upbar').style.width=0;$('#uppct').textContent='0%';rows.forEach(r=>r.classList.remove('ok'));
  void ch.offsetWidth;ch.style.transition='';cur.style.transition='';
  later(()=>{ch.style.left='18%';ch.style.top='40%';moveCur(cur,'30%','47%');cv.classList.add('drop')},400);
  later(()=>{clickCur(cur);ch.classList.add('gone');cv.classList.remove('drop');cv.classList.add('done');cur.style.opacity=0},1450);
  later(()=>{$('#upbar').style.transition='';$('#upbar').style.width='100%';countTo($('#uppct'),100,1400,x=>x+'%')},1700);
  rows.forEach((r,i)=>later(()=>r.classList.add('ok'),3200+i*450));
  later(()=>cur.style.opacity='',6000)},
 // 3 · revisar
 v=>{const rv=$('#rev'),rows=$$('#rvrows li'),vd=$('#verdict');
  rv.classList.remove('scanning');rows.forEach(r=>r.classList.remove('ok'));vd.classList.remove('done');
  void rv.offsetWidth;later(()=>rv.classList.add('scanning'),300);
  rows.forEach((r,i)=>later(()=>r.classList.add('ok'),1000+i*700));
  later(()=>vd.classList.add('done'),3300)},
 // 4 · al aire
 v=>{const co=$('#callout');co.classList.remove('in');
  later(()=>co.classList.add('in'),500);
}
];
function gshow(k){gk=k;TT.forEach(clearTimeout);TT=[];
 gsteps.forEach((b,i)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-selected',i===k);const bar=b.querySelector('i');bar.className='';if(i===k){void bar.offsetWidth;bar.classList.add('run');if(gpaused)bar.classList.add('paused')}});
 gviews.forEach((v,i)=>v.classList.toggle('on',i===k));SC[k](gviews[k])}
gsteps.forEach(b=>b.querySelector('i').addEventListener('animationend',()=>gshow((gk+1)%4)));
$('#gsteps').addEventListener('click',e=>{const b=e.target.closest('.gstep');if(b)gshow(+b.dataset.k)});
$('#gview').addEventListener('mouseenter',()=>{gpaused=true;gsteps[gk].querySelector('i').classList.add('paused');TT.forEach(clearTimeout);TT=[];$$('.cur').forEach(c=>c.style.opacity=0);$$('.pin').forEach(p=>p.classList.add('in'))});
$('#gview').addEventListener('mouseleave',()=>{gpaused=false;gsteps[gk].querySelector('i').classList.remove('paused')});
// Desde el carrito: ir al mapa (paso 01) y dejarlo quieto en esa pantalla
function verMapa(pk){gseen=true;gpaused=true;gshow(0);TT.forEach(clearTimeout);TT=[];gsteps[0].querySelector('i').classList.add('paused');
 $$('.cur').forEach(c=>c.style.opacity=0);$$('.pin').forEach(p=>p.classList.add('in'));if(pk){showTV(pk)}
 const g=$('.guide');scrollTo({top:g.getBoundingClientRect().top+scrollY-Math.max(20,(innerHeight-g.offsetHeight)/2),behavior:'smooth'})}
new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&!gseen){gseen=true;gshow(0)}}),{threshold:.35}).observe($('#gview'));

/* ---------- elige tus pantallas ---------- */
const pbgs=$$('.pbg');let sel=0,shown=0;
$('#olist').innerHTML=OPTS.map((o,i)=>`<li><button class="op${i?'':' on'}" role="option" data-k="${i}" aria-selected="${!i}"><span class="nm">${o.n}</span><i class="ck"></i></button></li>`).join('');
const ops=$$('.op');
function showBg(k){if(k===shown)return;shown=k;pbgs.forEach((b,i)=>b.classList.toggle('on',i===k));setPal(k)}
function setPal(k){$('#pstage').style.setProperty('--c1','#FFFFFF')}
function select(k){sel=k;ops.forEach((b,i)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-selected',i===k)});showBg(k);updOpt()}
function updOpt(){const on=inCart(OPTS[sel].id);$('#oadd').classList.toggle('on',on);$('#oadd').innerHTML=on?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>Marca agregada</span>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg><span>Agregar mi marca</span>';
 ops.forEach((b,i)=>b.classList.toggle('added',inCart(OPTS[i].id)))}
const canHover=matchMedia('(hover:hover)').matches;
$('#olist').addEventListener('mouseover',e=>{const b=e.target.closest('.op');if(b&&canHover)showBg(+b.dataset.k)});
$('#olist').addEventListener('mouseleave',()=>showBg(sel));
$('#olist').addEventListener('focusin',e=>{const b=e.target.closest('.op');if(b)showBg(+b.dataset.k)});
$('#olist').addEventListener('click',e=>{const b=e.target.closest('.op');if(b)select(+b.dataset.k)});
$('#olist').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const k=(sel+(e.key==='ArrowDown'?1:-1)+OPTS.length)%OPTS.length;select(k);ops[k].focus()}});
$('#oadd').addEventListener('click',()=>{const o=OPTS[sel],it=findItem(o.id);
 if(inCart(o.id)){cart=cart.filter(x=>x!==o.id);toast(`${it.n} quitada de tu carrito`)}else{cart.push(o.id);toast(`${it.n} agregada a tu carrito`)}sync()});
/* la lista se ajusta al alto disponible entre las dos palabras */
function fitPick(){const st=$('#pstage'),a=st.querySelector('.p1'),b2=st.querySelector('.p2'),op=$('#opts');
 const top=a.offsetTop+a.offsetHeight,avail=b2.offsetTop-top-56;op.style.top=(top+(b2.offsetTop-top)/2)+'px';op.style.setProperty('--os',Math.min(1,avail/op.offsetHeight).toFixed(3))}
new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){$$('.pw').forEach(w=>w.classList.add('in'));fitPick()}}),{threshold:.35}).observe($('#pstage'));
document.fonts&&document.fonts.ready.then(()=>{fitPick();heroFrame()});
const goCfgTarget=()=>$('#campana-s');
/* ---------- configurador ---------- */
let cat='dooh',cart=[];
const IMGX={LOURDESHD:'LOURDESHD'};
const ADS=[
 {k:'food',img:'FOODS',p:'82% 55%',s:'The Craft & Cork',b:'2×1',e:'Happy Hour',t:'Todos los días de 4 a 7 PM',c:'Ven hoy'},
 {k:'moda',img:'MODAS',p:'86% 40%',s:'Grand Plaza Mall',b:'-50%',e:'Temporada de verano',t:'Nuevas colecciones en tienda',c:'Descubre más'},
 {k:'tech',img:'TECHS',p:'76% 50%',s:'Quantum Shield',b:'Cyber Summit',bm:1,e:'Ciberseguridad y cloud',t:'12 al 14 de marzo',c:'Regístrate'}];
let adSel=0;
const AD1=(a,on)=>`<div class="ad ad-${a.k}${on?' on':''}"><div class="ph"><img src="${I[a.img]}" alt=""></div><div class="tx"><small>${a.s}</small><b${a.bm?' class="m"':''}>${a.b}</b><em>${a.e}</em><span>${a.t}</span><i class="cta">${a.c}</i></div></div>`;
// pantalla LED: rota las 3 publicidades; impreso: muestra solo la elegida
const ADX=(rotate=true,cls='')=>`<div class="adx${rotate?' rot':''} ${cls}">${(rotate?ADS.map((_,i)=>ADS[(adSel+i)%3]):[ADS[adSel]]).map((a,i)=>AD1(a,i===0)).join('')}</div>`;
const FMETA={
 'led-ext':['photo','Foto real · Parque Central'],'led-int':['h','Pantalla horizontal'],'circuito':['photo','Fotos reales de la red'],'totem':['v','Pantalla vertical'],
 'valla':['h','Impreso · horizontal'],'hibrida':['hv','Impreso + módulo LED'],'paradero':['v','Panel vertical'],'mural':['h','Pintado en pared'],
 'diseno':['hv','Una pieza para cada formato'],'motion':['h','Animación'],'video':['h','Spot de 10 a 15 s'],'integral':['hv','Horizontal y vertical']};
const ORI={h:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="6" width="20" height="12" rx="2"/></svg>',v:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="2" width="10" height="20" rx="2"/></svg>',hv:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="1.5" y="7" width="13" height="9" rx="1.5"/><rect x="16.5" y="4" width="6" height="15" rx="1.5"/></svg>',photo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>'};
const PERSON='<svg class="person" viewBox="0 0 40 120"><circle cx="20" cy="12" r="9"/><path d="M8 28q12-6 24 0l3 42h-6l-2 48h-7l-1-34-1 34h-7l-2-48H5z"/></svg>';
const SEAT='<svg class="ppl" viewBox="0 0 40 70"><circle cx="20" cy="10" r="8"/><path d="M8 24q12-5 24 0l2 30H6z"/></svg>';
function PV(it){
 const tv=(inner,extra='')=>`<div class="mk mk-tv"><div class="bz"><div class="sc">${inner}${extra}</div></div><div class="pole"></div><div class="base"></div></div>`;
 const totem=(inner,st='')=>`<div class="mk mk-totem" style="${st}"><div class="bz"><div class="sc">${inner}</div></div><div class="base"></div></div>`;
 const bill=(inner,extra='',st='')=>`<div class="mk mk-bill" style="${st}"><div class="bd"><div>${inner}</div>${extra}</div><div class="legs"><i></i><i></i></div></div>`;
 switch(it.id){
  case 'led-ext':return `<div class="photo-real"><img src="${I.CENTROHD}" alt="Pantalla LED exterior en el Parque Central"></div>`;
  case 'led-int':return `<div class="mk-room"><div class="wtv"><div>${ADX()}</div></div><div class="bench" style="left:14%;width:30%"></div><div class="bench" style="right:14%;width:30%"></div>${[18,27,61,74].map(x=>SEAT.replace('class="ppl"',`class="ppl" style="left:${x}%"`)).join('')}<span class="lbl2">Mall · Terminal</span></div>`;
  case 'circuito':return `<div class="mk-net">${['Av. Universitaria','Parque Central','Calle Lourdes','Puerta de la Ciudad','Mall del Valle','Terminal Terrestre'].map(n=>`<div class="sc"><div>${ADX()}</div><span>${n}</span></div>`).join('')}</div>`;
  case 'totem':return `<div class="scene-c">${totem(ADX(),'height:80%')}</div><i class="fshadow"></i>`;
  case 'valla':return `<div class="road"></div><div class="scene-bill">${bill(ADX(false),'','width:66%')}</div>`;
  case 'hibrida':return `<div class="road"></div><div class="scene-bill"><div class="mk mk-bill mk-hib" style="width:72%"><div class="bd"><div><div class="print">${ADX(false)}</div><div class="led2">${ADX()}</div></div><span class="tag">Módulo LED</span></div><div class="legs"><i></i><i></i></div></div></div>`;
  case 'paradero':return `<div class="mk mk-stop"><div class="roof"></div><div class="post" style="left:2%"></div><div class="post" style="right:2%"></div><div class="glass"></div><div class="bench"></div><div class="adp"><div>${ADX(false)}</div></div></div>${PERSON.replace('class="person"','class="person" style="left:30%;height:46%"')}`;
  case 'mural':return `<div class="mk mk-wall"><div class="art">${ADX(false)}<i class="drip" style="left:22%;height:5cqh"></i><i class="drip" style="left:61%;height:8cqh"></i></div></div>`;
  case 'diseno':return `<div class="mk-board dk"><div class="ab" style="left:6%;top:50%;transform:translateY(-50%);width:56%"><span>Horizontal · 16:9</span><div style="aspect-ratio:16/9">${ADX(false)}</div></div><div class="ab" style="left:68%;top:50%;transform:translateY(-50%);width:25%"><span>Vertical · 9:16</span><div style="aspect-ratio:9/16">${ADX(false)}</div></div></div>`;
  case 'motion':return tv(ADX(true,'motion'));
  case 'video':return tv(ADX(false,'motion'),'<div class="play"><i></i></div><div class="vbar"><b></b></div><span class="tc" id="tcode">0:00 / 0:15</span>');
  case 'integral':return `<div class="road"></div><div class="mk-int"><div class="mk-tv" style="width:38%;left:3%;top:18%"><div class="bz"><div class="sc">${ADX()}</div></div><div class="pole"></div><div class="base"></div></div><div class="mk-totem" style="height:60%;left:45%;top:14%"><div class="bz"><div class="sc">${ADX()}</div></div><div class="base"></div></div><div class="mk-bill" style="position:absolute;width:27%;right:3%;top:28%"><div class="bd"><div>${ADX(false)}</div></div><div class="legs"><i></i><i></i></div></div></div>`;
 }return ''}
const ICO={plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'};
let fAct=null;
function preview(id){const it=findItem(id);if(!it||fAct===id)return;fAct=id;
 $$('.frow').forEach(r=>r.classList.toggle('act',r.dataset.id===id));
 const p=$('#fprev');p.innerHTML=PV(it);p.style.animation='none';void p.offsetWidth;p.style.animation='';
 $('#fst').innerHTML=`<i class="dot ${it.on?'':'o'}"></i>${it.on?'Activo en Loja':'Bajo pedido'}`;
 const m=FMETA[id];$('#fori').innerHTML=ORI[m[0]]+m[1];$('#adch').classList.toggle('off',m[0]==='photo')}
setInterval(()=>{const t=$('#tcode');if(t){const n=Math.floor((Date.now()/1000)%15);t.textContent=`0:${String(n).padStart(2,'0')} / 0:15`}},250);
function repaint(){const id=fAct;fAct=null;preview(id)}
$('#adch').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;adSel=+b.dataset.a;$$('#adch button').forEach(x=>x.classList.toggle('on',x===b));repaint()});

function renderCat(){
 const C=CATS[cat];$('#cdesc').textContent=C.d;fAct=null;
 $('#flist').innerHTML=C.items.map(it=>`<div class="frow" role="listitem" data-id="${it.id}" tabindex="0"><span><b><i class="dot ${it.on?'':'o'}"></i>${it.n}</b><small>${it.p}</small></span><button class="fadd${inCart(it.id)?' on':''}" data-add="${it.id}" aria-label="Agregar ${it.n} a mi cotización">${inCart(it.id)?ICO.ok:ICO.plus}</button></div>`).join('');
 preview(C.items[0].id);if(cfgSeen)showCards();
}
const btnTxt=on=>on?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>Agregado</span>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg><span>Agregar<span class="long"> a mi cotización</span></span>';
function showCards(){$$('.frow').forEach((c,i)=>setTimeout(()=>c.classList.add('show'),70*i))}
function moveSeg(){const b=$(`#seg [data-c="${cat}"]`);const pill=$('#pill');pill.style.width=b.offsetWidth+'px';pill.style.transform=`translateX(${b.offsetLeft-4}px)`}
$('#seg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.c===cat)return;cat=b.dataset.c;$$('#seg button').forEach(x=>x.classList.toggle('on',x===b));moveSeg();
 renderCat()});
const findItem=id=>Object.values(CATS).flatMap(c=>c.items).find(x=>x.id===id);
const inCart=id=>cart.includes(id);
$('#flist').addEventListener('click',e=>{const row=e.target.closest('.frow');if(!row)return;const b=e.target.closest('[data-add]');preview(row.dataset.id);if(!b)return;const id=b.dataset.add,it=findItem(id);
 if(inCart(id)){cart=cart.filter(x=>x!==id);toast(`${it.n} quitado de tu carrito`)}else{cart.push(id);toast(`${it.n} agregado a tu carrito`)}
 b.classList.toggle('on',inCart(id));b.innerHTML=inCart(id)?ICO.ok:ICO.plus;sync()});
$('#flist').addEventListener('mouseover',e=>{const row=e.target.closest('.frow');if(row&&canHover)preview(row.dataset.id)});
$('#flist').addEventListener('focusin',e=>{const row=e.target.closest('.frow');if(row)preview(row.dataset.id)});
setInterval(()=>$$('#fprev .rot').forEach(r=>{const L=[...r.children].filter(x=>!x.classList.contains('guides')),k=L.findIndex(x=>x.classList.contains('on'));if(k<0)return;L[k].classList.remove('on');L[(k+1)%L.length].classList.add('on')}),3500);
function sync(){['navN','cfgN','qN'].forEach(id=>{const el=$('#'+id);if(!el)return;el.textContent=cart.length;el.classList.add('pop');setTimeout(()=>el.classList.remove('pop'),300)});renderSel();autoSvc();updOpt()}
let tt;function toast(m){$('#tmsg').textContent=m;$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),2600)}

/* ---------- sectores ---------- */
$('#sgrid').innerHTML=SECTORS.map((s,i)=>`<div><small>${String(i+1).padStart(2,'0')}</small><b>${s}</b></div>`).join('');

/* ---------- formulario ---------- */
$('#prov').innerHTML=PROVS.map(p=>`<option${p==='Loja'?' selected':''}>${p}</option>`).join('');
$('#svc').innerHTML=SERVICES.map(s=>`<button type="button" class="chip" data-v="${s}">${s}</button>`).join('');
$('#svc').addEventListener('click',e=>{const c=e.target.closest('.chip');if(c)c.classList.toggle('on')});
function autoSvc(){const need=new Set(cart.map(id=>findItem(id).s));$$('#svc .chip').forEach(c=>{if(need.has(c.dataset.v))c.classList.add('on')})}
function renderSel(){const el=$('#sel');
 el.innerHTML=cart.length?cart.map(id=>{const it=findItem(id),once=ONCE.has(id),w=wk(id),t=THUMB[id];return `<div class="ci"><span class="ci-im">${t?pic(id):'<i></i>'}</span><span class="ci-t"><b>${it.n.replace('Pantalla ','')}</b><small>${id.startsWith('p-')?'Pantalla LED':it.s}${once?(w>1?' · '+w+' unidades':''):' · '+w+(w>1?' semanas':' semana')}</small></span><span class="ci-p">${money(lineTotal(id))}</span><button type="button" aria-label="Quitar ${it.n}" data-rm="${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>`}).join('')+`<div class="ci-sum"><span>Subtotal (${cart.length} ${cart.length>1?'espacios':'espacio'})</span><b>${money(cart.reduce((a,id)=>a+lineTotal(id),0))}</b></div><button type="button" class="ci-cart" data-opencart>Ver mi carrito</button>`:`<span class="empty">Aún no agregas formatos. Elige pantallas o formatos y aparecen aquí.<a href="#campana" data-go="cfg">Armar mi pantalla →</a></span>`;
 el.querySelectorAll('[data-go]').forEach(bindGo)}
$('#sel').addEventListener('click',e=>{if(e.target.closest('[data-opencart]')){openCart();return}const b=e.target.closest('[data-rm]');if(!b)return;cart=cart.filter(x=>x!==b.dataset.rm);sync();$$(`[data-add="${b.dataset.rm}"]`).forEach(x=>{x.classList.remove('on');x.innerHTML=btnTxt(false)})});
function valid(){let ok=true;$$('#form [required]').forEach(i=>{const bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));i.closest('.f').classList.toggle('err',bad);if(bad)ok=false});return ok}
$('#form').addEventListener('input',e=>e.target.closest('.f')?.classList.remove('err'));
function message(){const F=Object.fromEntries(new FormData($('#form')));const svc=$$('#svc .chip.on').map(c=>c.dataset.v);
 return `Hola Zero Media, soy ${F.nombre}${F.empresa?' de '+F.empresa:''} (${F.ciudad}, ${F.provincia}).`+
 `\nServicios: ${svc.join(', ')||'Por definir'}.`+(cart.length?`\nMi selección: ${cart.map(id=>findItem(id).n).join(', ')}.`:'')+(F.mensaje?`\nMensaje: ${F.mensaje}`:'')+`\nEmail: ${F.email} · Tel: ${F.telefono}`}

/* ---------- carrito estilo tienda + inicio de sesión (demostración) ---------- */
const PRICE={'p-univ':60,'p-centro':70,'p-lourdes':55,'p-puerta':70,'p-mall':65,'p-terminal':55,'led-ext':70,'led-int':50,'circuito':300,'totem':40,'valla':150,'hibrida':200,'paradero':45,'mural':250,'diseno':40,'motion':80,'video':150,'integral':450};
const ONCE=new Set(['mural','diseno','motion','video','integral']);
const THUMB={'p-univ':'UNIVTH','p-centro':'CENTROHD','p-lourdes':'LOURDESHD','p-puerta':'PUERTAV','p-mall':'RETAILHD','p-terminal':'TECHHD','led-ext':'CENTROHD','led-int':'RETAILHD','circuito':'LOURDESHD','diseno':'FOOD','motion':'TECH','video':'RETAIL','integral':'FOOD'};
const META={'p-univ':['Eje comercial','24/7','Pantalla LED'],'p-centro':['Centro histórico','+52.000 personas al día','65"'],'p-lourdes':['Distrito gourmet','+28.000 personas al día','65" Full HD'],'p-puerta':['Ingreso norte','+48.000 vehículos al día','75"'],'p-mall':['Zona norte · Valle','+48.000 visitas al día','75"'],'p-terminal':['Hub de tránsito','+31.000 personas al día','24/7']};
const TOP=['p-centro','p-puerta','p-mall','p-lourdes','p-terminal','p-univ'];
const W={};const wk=id=>W[id]||1;
const money=v=>'US$'+(+v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const trash='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',plusI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',minusI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/></svg>';
function lineTotal(id){return (PRICE[id]||0)*wk(id)}
function nScreens(){return cart.filter(id=>id.startsWith('p-')).length}
let _shown=new Set();
const RT={video:'RETAIL','p-puerta':'PUERTAV','p-univ':'UNIVTH'},RF={'p-puerta':1},RP={'p-univ':'50% 28%','p-puerta':'50% 64%','p-centro':'50% 45%','p-mall':'50% 40%'};
const pic=id=>`<img src="${I[RT[id]||THUMB[id]]}" alt="" style="object-position:${RP[id]||'50% 50%'};object-fit:${RF[id]?'contain':'cover'}">`;
function drawCart(){const _rl=$('#recoList'),_sl=_rl?_rl.scrollLeft:0;const has=cart.length>0;$('#cEmpty').style.display=has?'none':'';$('#cFull').style.display=has?'':'none';$('#sumBox').classList.toggle('off',!has);$('#pgN').textContent=cart.length;$('#pgT').textContent=money(cart.reduce((a,id)=>a+lineTotal(id),0));
 $('#cRows').innerHTML=cart.map(id=>{const it=findItem(id),t=THUMB[id],m=META[id],once=ONCE.has(id),w=wk(id);
  return `<div class="crow${_shown.has(id)?'':' nw'}" data-id="${id}"><div class="im">${t?pic(id):''}</div><div><h4>${it.n}</h4>${availTag(id)}
   <div class="meta">${m?`<b>Zona:</b> ${m[0]} · <b>Audiencia:</b> ${m[1]} · <b>Pantalla:</b> ${m[2]}`:`<b>Tipo:</b> ${it.s}`}</div>
   <div class="act"><span class="qty"><button type="button" data-dec aria-label="${w>1?(once?'Uno menos':'Una semana menos'):'Eliminar'}">${w>1?minusI:trash}</button><span title="${once?'Cantidad':'Semanas'}" aria-label="${w} ${once?(w>1?'unidades':'unidad'):(w>1?'semanas':'semana')}">${w}</span><button type="button" data-inc aria-label="${once?'Uno más':'Una semana más'}">${plusI}</button></span>${w>1?`<button type="button" class="qdel" data-del aria-label="Eliminar del carrito" title="Eliminar">${trash}</button>`:''}
   <span class="lks">${id.startsWith('p-')?`<a href="#" data-map>Ver en el mapa</a><span class="sep"></span>`:''}<button type="button" class="lk" data-later>Guardar para más tarde</button></span></div></div>
   <div class="pr">${money(lineTotal(id))}<small>${once?(w>1?money(PRICE[id])+' c/u':''):money(PRICE[id])+' / semana'}</small></div></div>`}).join('');
 const sub=cart.reduce((a,id)=>a+lineTotal(id),0),n=nScreens(),d=n>=3?sub*.1:0,lbl=`Subtotal (${cart.length} ${cart.length>1?'espacios':'espacio'}):`;
 $('#cSub2').innerHTML=`${lbl} <b>${money(sub-d)}</b>`;
 $('#sTot').innerHTML=`${lbl} <b>${money(sub-d)}</b>`;
 $('#pBar').style.width=Math.min(100,n/3*100)+'%';
 $('#pInfo').style.display=n>=3?'none':'';$('#pInfo').innerHTML=n>=3?'':`Agrega <em>${3-n} ${3-n>1?'pantallas':'pantalla'}</em> más para obtener <b>10% de descuento</b> por circuito*. <a href="#" class="tlink sm" data-back data-to="pantallas" style="margin:0">Ver pantallas</a>`;
 $('.pgwrap').classList.toggle('empty',!has);
 $('#recoT').textContent=has?'Quienes contrataron estas pantallas también agregaron':'Las pantallas más contratadas';
 $('#sumEmpty').style.display=has?'none':'';
 const RECO=[...TOP,'led-ext','led-int','circuito','diseno','motion','video'];
const _card=(id,i)=>{const it=findItem(id),inC=inCart(id),once=ONCE.has(id);
  const badge=i===0?'<span class="rk">#1 más contratada</span>':(i===1?'<span class="rk alt">Alta demanda</span>':'<span class="rk none" aria-hidden="true">·</span>');
  return `<div class="rc"><div class="im"><img src="${I[RT[id]||THUMB[id]]}" alt="" loading="lazy" style="object-position:${RP[id]||'50% 50%'};object-fit:${RF[id]?'contain':'cover'}"></div><a href="#" class="rn" data-addtop="${id}">${it.n.replace('Pantalla ','')}</a><span class="z">${META[id]?META[id][0]+' · '+META[id][1]:it.s}</span>${badge}<span class="p">${money(PRICE[id])} <small>${once?'pago único*':'/ semana*'}</small></span>${inC?`<span class="added">✓ En tu carrito</span>`:''}<button type="button" class="by" data-addtop="${id}">${inC?(once?'Agregar uno más':'Agregar otra semana'):'Agregar al carrito'}</button></div>`};
 $('#recoList').innerHTML=[...RECO.map(_card),...RECO.map((id,i)=>_card(id,i).replace('class="rc"','class="rc" aria-hidden="true"'))].join('');
 _shown=new Set(cart);if(_rl){_rl.scrollLeft=_sl;RA.x=RA.x===null?null:_sl}
 recoPage()}
function recoPage(){const t=$('#recoList');if(!t)return;const half=t.scrollWidth/2,pages=Math.max(1,Math.ceil(half/t.clientWidth-.05)),cur=Math.min(pages,Math.floor((t.scrollLeft%half)/t.clientWidth+.5)+1);$('#recoP').textContent=`Página ${cur} de ${pages}`;$('#recoL').disabled=cur<=1;$('#recoR').disabled=cur>=pages;$('.reco').classList.toggle('one',false)}
function bump(id){const q=document.querySelector(`.crow[data-id="${id}"] .qty span`);if(q){q.classList.add('bump');setTimeout(()=>q.classList.remove('bump'),250)}}
function showPg(id){$$('.pg').forEach(p=>{const on=p.id===id;p.classList.toggle('on',on);p.setAttribute('aria-hidden',!on)});document.body.classList.toggle('lock',!!id);if(id)$('#'+id).scrollTop=0;cartUI()}
function openCart(){drawCart();showPg('cartPg');setTimeout(recoPage,60)}
// Recordar el carrito en la URL para que al recargar siga abierto
{const _sp=showPg;showPg=function(id){_sp(id);try{const want=id==='cartPg'?'#carrito':'';if(location.hash!==want)history.replaceState(null,'',location.pathname+location.search+want)}catch(e){}}}
const recoStep=d=>{const t=$('#recoList'),c=t.querySelector('.rc');if(!c)return;const st=c.getBoundingClientRect().width+18,half=t.scrollWidth/2;if(d<0&&t.scrollLeft<st)t.scrollLeft+=half;RA.hold=Date.now()+1600;t.scrollBy({left:d*st,behavior:'smooth'})};
$('#recoL').addEventListener('click',()=>recoStep(-1));
$('#recoR').addEventListener('click',()=>recoStep(1));
/* desplazamiento automático suave hacia la izquierda */
const RA={hold:0,hover:false,x:null};
{const t=$('#recoList'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 t.addEventListener('mouseenter',()=>RA.hover=true);t.addEventListener('mouseleave',()=>{RA.hover=false;RA.x=null});
 t.addEventListener('touchstart',()=>RA.hold=Date.now()+3000,{passive:true});
 let last=performance.now();
 (function tick(now){const dt=Math.min(64,now-last);last=now;
  if(!reduce&&$('#cartPg').classList.contains('on')&&!RA.hover&&Date.now()>RA.hold){const half=t.scrollWidth/2;if(half>t.clientWidth){if(RA.x===null)RA.x=t.scrollLeft;RA.x+=dt*0.045;if(RA.x>=half)RA.x-=half;t.scrollLeft=RA.x}}
  else RA.x=null;
  requestAnimationFrame(tick)})(last)}
$('#recoList').addEventListener('scroll',()=>{clearTimeout(window._rp);window._rp=setTimeout(recoPage,80)});addEventListener('resize',recoPage);
function cartUI(){try{renderSel()}catch(e){}try{localStorage.setItem('zm_cart',JSON.stringify({cart,W}))}catch(e){}const T=cart.reduce((a,id)=>a+lineTotal(id),0);$('#cfabN').textContent=cart.length;$('#cfabT').textContent=money(T);
 $('#qPay').classList.toggle('on',cart.length>0)}
{const _s=sync;sync=function(){_s();try{localStorage.setItem('zm_cart',JSON.stringify({cart,W}))}catch(e){}cartUI();if($('#cartPg').classList.contains('on'))drawCart()}}
function resetBtns(id){$$(`[data-add="${id}"]`).forEach(x=>{x.classList.remove('on');x.innerHTML=ICO.plus})}
$('#cartBtn').addEventListener('click',openCart);$('#cfabBtn').addEventListener('click',openCart);$('#qPay').addEventListener('click',openCart);
$('#toastGo').addEventListener('click',()=>{$('#toast').classList.remove('on');openCart()});
$('#cartPg').addEventListener('click',e=>{const row=e.target.closest('.crow'),id=row&&row.dataset.id;
 if(e.target.closest('[data-inc]')){W[id]=Math.min(52,wk(id)+1);drawCart();cartUI();bump(id);return}
 if(e.target.closest('[data-del]')){cart=cart.filter(x=>x!==id);delete W[id];resetBtns(id);sync();toast(`${findItem(id).n} eliminada del carrito`);drawCart();cartUI();return}
 if(e.target.closest('[data-dec]')){if(wk(id)>1){W[id]=wk(id)-1;drawCart();cartUI();bump(id);return}else{cart=cart.filter(x=>x!==id);resetBtns(id);sync();toast(`${findItem(id).n} eliminada del carrito`)}drawCart();cartUI();return}
 if(e.target.closest('[data-del]')){cart=cart.filter(x=>x!==id);delete W[id];resetBtns(id);sync();drawCart();return}
 if(e.target.closest('[data-later]')){cart=cart.filter(x=>x!==id);resetBtns(id);sync();drawCart();toast('Guardado para más tarde');return}
 if(e.target.closest('[data-map]')){e.preventDefault();showPg(null);verMapa(Object.keys(PIN2ID).find(k=>PIN2ID[k]===id));return}
 const t=e.target.closest('[data-addtop]');if(t){e.preventDefault();const tid=t.dataset.addtop;if(inCart(tid)){W[tid]=Math.min(52,wk(tid)+1)}else{cart.push(tid);sync();toast(`${findItem(tid).n} agregada al carrito`)}drawCart();cartUI();return}
 const b=e.target.closest('[data-back]');if(b){e.preventDefault();showPg(null);if(b.dataset.home!==undefined)scrollTo({top:0,behavior:'instant'});if(b.dataset.to)setTimeout(()=>$('#'+b.dataset.to).scrollIntoView({behavior:'smooth'}),300);return}
 const lb=e.target.closest('[data-login]');if(lb||e.target.closest('#toPay')){if(authUser&&!lb){try{localStorage.setItem('zm_cart',JSON.stringify({cart,W}))}catch(x){}location.href='/app';return}$('#loginPg').classList.remove('nav');const toReg=lb&&/Reg/.test(lb.textContent);if(toReg)lgSetRole('user');lgStep(toReg?'reg':'id');lgOpen()}});
/* Login como ventana encima de lo que esté abierto (landing o carrito), sin cambiar de vista */
function lgOpen(){const L=$('#loginPg');L.classList.add('on');L.setAttribute('aria-hidden',false);document.body.classList.add('lock');L.scrollTop=0}
function lgClose(){const L=$('#loginPg');L.classList.remove('on');L.setAttribute('aria-hidden',true);if(!document.querySelector('.pg.on'))document.body.classList.remove('lock')}
$('#loginPg').addEventListener('click',e=>{const b=e.target.closest('[data-back]');if(b){e.preventDefault();lgClose()}});
/* Clic fuera de la ventana de login o tecla Esc: cerrarla */
$('#loginPg').addEventListener('click',e=>{if(e.target===$('#loginPg')||e.target.classList.contains('lgin'))lgClose()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#loginPg').classList.contains('on')){e.stopImmediatePropagation();lgClose()}});
$('#lgBack').addEventListener('click',openCart);
/* ---------- cuentas reales: usa los mismos endpoints y token que el panel /app ---------- */
const TOKEN_KEY='0media_auth_token';let authUser=null;
// Tipo de acceso elegido en el login: 'admin' o 'user' (anunciante)
let lgRole='user';
const lgSetRole=r=>{lgRole=r==='admin'?'admin':'user';$('.lgbox').dataset.role=lgRole;$$('.lgrole').forEach(b=>{const on=b.dataset.rolePick===lgRole;b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false')})};
$('#loginPg').addEventListener('click',e=>{const p=e.target.closest('[data-role-pick]');if(p){e.preventDefault();lgSetRole(p.dataset.rolePick)}});
const lgStep=st=>{$('.lgbox').dataset.step=st;$$('.lgbox .lgerr').forEach(x=>{x.textContent='';x.classList.remove('show')});setTimeout(()=>{const f={id:'#lgId',pw:'#lgPw',reg:'#rgName'}[st];$(f)&&$(f).focus()},50)};
const lgErr=(sel,msg)=>{const e=$(sel);e.textContent=msg;e.classList.add('show')};
async function api(path,body){const h={'Content-Type':'application/json'},t=localStorage.getItem(TOKEN_KEY);if(t)h.Authorization='Bearer '+t;
 const r=await fetch(path,{method:body?'POST':'GET',headers:h,credentials:'same-origin',body:body?JSON.stringify(body):undefined});let d={};try{d=await r.json()}catch(e){}return {ok:r.ok,status:r.status,data:d}}
function goPanel(user){try{localStorage.setItem('zm_cart',JSON.stringify({cart,W}))}catch(e){}toast(`¡Bienvenido${user&&(user.name||user.username)?', '+(user.name||user.username):''}!`);setTimeout(()=>{location.href='/app'},700)}
async function busy(btn,fn){btn.disabled=true;try{await fn()}catch(e){return 'No pudimos conectar con el servidor. Intenta de nuevo.'}finally{btn.disabled=false}}
$('#lgGo').addEventListener('click',()=>{const v=$('#lgId').value.trim();if(v.length<3){lgErr('#lgErr','Escribe tu correo o usuario.');return}$('#lgWho').textContent=v;$('#lgSignIn').click()});
$('#lgId').addEventListener('keydown',e=>{if(e.key==='Enter')$('#lgPw').focus()});
$('#lgPw').addEventListener('keydown',e=>{if(e.key==='Enter')$('#lgGo').click()});
$('#lgSignIn').addEventListener('click',async()=>{const pw=$('#lgPw').value;if(!pw){lgErr('#lgPwErr','Escribe tu contraseña.');return}
 const fail=await busy($('#lgSignIn'),async()=>{const r=await api('/api/v1/auth/login',{username:$('#lgId').value.trim(),password:pw});
  if(r.data.success&&r.data.token){const esAdmin=r.data.user&&r.data.user.role==='ADMIN';
   if(lgRole==='admin'&&!esAdmin){lgErr('#lgPwErr','Esta cuenta no es de administrador. Elige «Usuario anunciante».');return}
   if(lgRole==='user'&&esAdmin){lgErr('#lgPwErr','Esta es una cuenta de administrador. Elige «Administrador».');return}
   localStorage.setItem(TOKEN_KEY,r.data.token);authUser=r.data.user;goPanel(r.data.user)}else lgErr('#lgPwErr',r.data.error||'Usuario o contraseña incorrectos.')});
 if(fail)lgErr('#lgPwErr',fail)});
$('#rgGo').addEventListener('click',async()=>{const name=$('#rgName').value.trim(),email=$('#rgEmail').value.trim(),phone=$('#rgPhone').value.trim(),username=$('#rgUser').value.trim().toLowerCase(),password=$('#rgPw').value,company=$('#rgCompany').value.trim();
 if(!name)return lgErr('#rgErr','Escribe tu nombre.');if(!/^\S+@\S+\.\S+$/.test(email))return lgErr('#rgErr','Escribe un correo válido.');
 if(!/^[a-z0-9_.-]{3,}$/.test(username))return lgErr('#rgErr','El usuario debe tener al menos 3 caracteres: letras, números, puntos o guiones.');if(password.length<4)return lgErr('#rgErr','La contraseña debe tener al menos 4 caracteres.');
 const fail=await busy($('#rgGo'),async()=>{const r=await api('/api/v1/auth/register',{username,password,name,company,email,phone});
  if(r.data.success&&r.data.token){localStorage.setItem(TOKEN_KEY,r.data.token);authUser=r.data.user;goPanel(r.data.user)}else lgErr('#rgErr',r.data.error||'No se pudo crear la cuenta.')});
 if(fail)lgErr('#rgErr',fail)});
$('#loginPg').addEventListener('click',e=>{const r=e.target.closest('[data-reg]');if(r){e.preventDefault();lgStep('reg');return}const t=e.target.closest('[data-step-to]');if(t){e.preventDefault();lgStep(t.dataset.stepTo)}});
$$('.rg2 input,#rgUser,#rgPw').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')$('#rgGo').click()}));
/* pantallas reales del sistema (/api/v1/public/screens): si una coincide por nombre, se muestra su disponibilidad real */
const LIVE={};const KEYW={'p-univ':/universitaria/i,'p-centro':/parque|centro/i,'p-lourdes':/lourdes/i,'p-puerta':/puerta/i,'p-mall':/mall|valle/i,'p-terminal':/terminal/i};
function availTag(id){const l=LIVE[id];if(!l)return '<span class="ok">Disponible para tu campaña</span>';return l.availableSlots>0?`<span class="ok">Disponible · ${l.availableSlots} ${l.availableSlots>1?'espacios libres':'espacio libre'}</span>`:'<span class="ok" style="color:#c2410c">Sin espacios libres por ahora</span>'}
api('/api/v1/public/screens').then(r=>{(r.data&&r.data.screens||[]).forEach(sc=>{const k=Object.keys(KEYW).find(k=>KEYW[k].test((sc.name||'')+' '+(sc.location||'')));if(k&&!LIVE[k])LIVE[k]=sc});if(Object.keys(LIVE).length&&$('#cartPg').classList.contains('on'))drawCart()}).catch(()=>{});
/* sesión abierta: los botones de ingresar llevan directo al panel */
api('/api/v1/auth/me').then(r=>{if(r.data&&r.data.isAuthenticated&&r.data.user){authUser=r.data.user;$$('a[href="#ingresar"]').forEach(a=>{a.textContent='Mi panel';a.href='/app'})}}).catch(()=>{});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.pg.on'))showPg(null)});
document.querySelectorAll('a[href="#ingresar"]').forEach(a=>a.addEventListener('click',e=>{if(authUser)return;e.preventDefault();$('#loginPg').classList.add('nav');lgStep('id');lgOpen()}));

try{const z=JSON.parse(localStorage.getItem('zm_cart')||'null');if(z&&Array.isArray(z.cart)){z.cart.filter(id=>findItem(id)).forEach(id=>cart.push(id));Object.assign(W,z.W||{});if(cart.length){sync();cart.forEach(id=>$$(`[data-add="${id}"]`).forEach(x=>{x.classList.add('on');x.innerHTML=ICO.ok}))}}}catch(e){}
cartUI();
const M=$('#msg');
$('#form').addEventListener('submit',async e=>{e.preventDefault();if(!valid()){M.className='msg bad';M.textContent='Revisa los campos marcados.';return}
 M.className='msg';M.textContent='Enviando…';$('#send').disabled=true;
 const F=Object.fromEntries(new FormData($('#form')));
 const servicios=$$('#svc .chip.on').map(c=>c.dataset.v);
 const cartItems=cart.map(id=>({id,name:findItem(id).n,weeks:wk(id)}));
 const cartWeeks={...W};
 try{
  const r=await api('/api/v1/public/quotes',{nombre:F.nombre,empresa:F.empresa,email:F.email,telefono:F.telefono,provincia:F.provincia,ciudad:F.ciudad,mensaje:F.mensaje,servicios,cartItems,cartWeeks});
  if(r.ok&&r.data&&r.data.success){M.textContent='';$('#qdone').classList.add('on')}
  else{M.className='msg bad';M.textContent=(r.data&&r.data.error)||'No se pudo enviar tu cotización. Intenta de nuevo.'}
 }catch(err){M.className='msg bad';M.textContent='No pudimos conectar con el servidor. Intenta de nuevo.'}
 finally{$('#send').disabled=false}});
$('#qagain').addEventListener('click',()=>{$('#qdone').classList.remove('on');$('#form').reset();$('#ciu').value='Loja';$('#prov').value='Loja'});

$('#waTop').href=`https://wa.me/${WHATSAPP}`;

/* pie: letras que se encienden parpadeando y titilan de vez en cuando */
{const fw=$('#ftWord'),L=[...fw.querySelectorAll('span[data-c]')];let on=false;
 new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!on){on=true;fw.classList.add('in');
  setTimeout(function blink(){const l=L[Math.floor(Math.random()*L.length)];l.classList.remove('fl');void l.offsetWidth;l.classList.add('fl');setTimeout(blink,1800+Math.random()*2600)},2600)}}),{threshold:.3}).observe(fw)}
$('.ft-wa').href=`https://wa.me/${WHATSAPP}`;
$$('.ft2 [data-k]').forEach(a=>a.addEventListener('click',()=>setTimeout(()=>select(+a.dataset.k),500)));

/* ---------- navegación ---------- */
function goCfg(){const el=goCfgTarget();scrollTo({top:el.offsetTop-20,behavior:'smooth'})}
function bindGo(a){a.addEventListener('click',e=>{e.preventDefault();$('#sheet').classList.remove('open');goCfg()})}
$$('[data-go="cfg"]').forEach(bindGo);
$('#burger').onclick=()=>{$('#sheet').classList.add('open');$('#sheet').setAttribute('aria-hidden','false')};
$('#close').onclick=()=>{$('#sheet').classList.remove('open');$('#sheet').setAttribute('aria-hidden','true')};
$$('#sheet nav a:not([data-go])').forEach(a=>a.addEventListener('click',()=>$('#sheet').classList.remove('open')));
let lastY=scrollY;
function navFrame(){const y=scrollY,n=$('#nav');if(Math.abs(y-lastY)>6){n.classList.toggle('hide',y>lastY&&y>120);lastY=y}n.classList.toggle('solid',y>40)}
const secIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const id=e.target.id;$$('#links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id||(id==='inicio'&&P>.9&&a.dataset.go)))}}),{rootMargin:'-45% 0px -50% 0px'});
['inicio','nosotros','pantallas','cotizar'].forEach(id=>secIO.observe(document.getElementById(id)));

/* ---------- revelados y contadores ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target);
 const b=e.target.querySelector?.('b[data-n]');if(b)count(b)}),{threshold:.2});
$$('.rv').forEach(el=>io.observe(el));
function count(el){const n=+el.dataset.n,pre=el.dataset.pre||'',suf=el.dataset.suf||'',t0=performance.now();
 (function f(t){const p=Math.min(1,(t-t0)/1600),v=Math.round(n*ease(p));el.textContent=pre+v+suf;if(p<1)requestAnimationFrame(f)})(t0)}

/* ---------- loop ---------- */
let ticking=false;
addEventListener('scroll',()=>{heroFrame();if(ticking)return;ticking=true;requestAnimationFrame(()=>{navFrame();ticking=false})},{passive:true});
addEventListener('resize',()=>{measureHero();heroFrame(true);moveSeg();fitPick()});
addEventListener('load',()=>{measureHero();heroFrame(true)});
let cfgSeen=false;new IntersectionObserver((es,o)=>es.forEach(en=>{if(en.isIntersecting){cfgSeen=true;showCards();o.disconnect()}}),{threshold:.3}).observe($('#fmt'));
renderCat();renderSel();select(0);setPal(0);measureHero();heroFrame(true);fitPick();moveSeg();
requestAnimationFrame(()=>document.body.classList.add('loaded'));
if(location.hash==='#carrito')openCart();
requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('gocart')));
// Ver / ocultar contraseña
document.addEventListener('click',e=>{const b=e.target.closest('[data-eye]');if(!b)return;e.preventDefault();const i=b.parentElement.querySelector('input');const show=i.type==='password';i.type=show?'text':'password';b.classList.toggle('on',show);b.setAttribute('aria-label',show?'Ocultar contraseña':'Mostrar contraseña');b.title=b.getAttribute('aria-label');i.focus()});
