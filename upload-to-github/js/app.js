/* ---------- Personalize here ---------- */
const CONFIG = {
  codeHint: "Hint: a date and two letters only we know",
  heroName: "My Girl",          // big name at the top of the page
  herName: "Maha",              // her name, or add #Name to the end of the link
  fromName: "Dharani",         // your name under the letter's signature
  candles: 5,
  // Portraits: put each photo's file path in src. Empty src shows a placeholder frame.
  photos: [
    { src: "love1.jpg", caption: "The day we met",     pos: "50% 3%" },
    { src: "love2.jpg", caption: "First date",         pos: "50% 30%" },
    { src: "love3.jpg", caption: "My favourite smile", pos: "50% 50%" },
    { src: "love4.jpg", caption: "Us, always",         pos: "50% 40%" },
    { src: "love5.jpg", caption: "Silly us",           pos: "36% 50%" },
    { src: "love6.jpg", caption: "Forever",            pos: "50% 40%" }
  ],
  // Memories video: put the video file path in src (and an optional poster image).
  video: { src: "our-video.mp4", poster: "poster.jpg", caption: "Our cutest moment" },
  catTaps: 21                   // taps needed for her cat to reach his
};
/* -------------------------------------- */

/* Pictures, video and song are stored encrypted on GitHub (assets/media/*.bin).
   They are unlocked in the browser with the secret code (see js/vault.js). */
const MEDIA={}, pendingMedia=[];
function useMedia(el,name,prop){ prop=prop||'src'; if(MEDIA[name]) el[prop]=MEDIA[name]; else pendingMedia.push([el,name,prop]); }

(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let name = CONFIG.herName;
  try{ const h = decodeURIComponent(location.hash.slice(1)).replace(/[-_]+/g,' ').trim(); if(h && h.length<40) name = h; }catch(e){}
  document.getElementById('herName').textContent = CONFIG.heroName || name;
  document.querySelectorAll('[data-name]').forEach(el=>el.textContent=name);
  document.getElementById('fromName').textContent = CONFIG.fromName;
  if(name !== "My Love") document.title = "Happy Birthday, " + name;

  /* stars */
  const sc = document.getElementById('stars'), sx = sc.getContext('2d');
  let stars = [];
  function sizeStars(){
    const d = Math.min(devicePixelRatio||1,2);
    sc.width = innerWidth*d; sc.height = innerHeight*d; sx.setTransform(d,0,0,d,0,0);
    stars = Array.from({length: Math.round(innerWidth*innerHeight/9000)},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.2+.2,p:Math.random()*6.28,s:Math.random()*.02+.005}));
  }
  function drawStars(){
    sx.clearRect(0,0,innerWidth,innerHeight);
    for(const s of stars){ s.p+=s.s; sx.globalAlpha = .35+.45*Math.sin(s.p)**2; sx.fillStyle='#f6ece6'; sx.beginPath(); sx.arc(s.x,s.y,s.r,0,6.28); sx.fill(); }
    sx.globalAlpha=1;
    if(!reduce) requestAnimationFrame(drawStars);
  }
  sizeStars(); drawStars(); addEventListener('resize',()=>{sizeStars(); if(reduce) drawStars();});

  /* confetti: hearts + petals */
  const cc = document.getElementById('confetti'), cx = cc.getContext('2d');
  let bits = [], running = false;
  const colors = ['#f4a7b9','#ffc46b','#f6ece6','#c98bd6','#ff8fa3'];
  function sizeConf(){ const d=Math.min(devicePixelRatio||1,2); cc.width=innerWidth*d; cc.height=innerHeight*d; cx.setTransform(d,0,0,d,0,0); }
  sizeConf(); addEventListener('resize',sizeConf);
  function heart(x,y,s){ cx.beginPath(); cx.moveTo(x,y+s*.3); cx.bezierCurveTo(x,y,x-s*.5,y,x-s*.5,y+s*.3); cx.bezierCurveTo(x-s*.5,y+s*.6,x,y+s*.8,x,y+s); cx.bezierCurveTo(x,y+s*.8,x+s*.5,y+s*.6,x+s*.5,y+s*.3); cx.bezierCurveTo(x+s*.5,y,x,y,x,y+s*.3); cx.fill(); }
  function burst(ox,oy,n){
    if(reduce) n = Math.min(n,20);
    for(let i=0;i<n;i++){
      const a = Math.random()*Math.PI*2, v = Math.random()*9+3;
      bits.push({x:ox,y:oy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-5,g:.22,r:Math.random()*6.28,vr:(Math.random()-.5)*.3,s:Math.random()*10+8,c:colors[i%colors.length],h:Math.random()<.45,life:0});
    }
    if(!running){ running=true; requestAnimationFrame(tick); }
  }
  function tick(){
    cx.clearRect(0,0,innerWidth,innerHeight);
    bits = bits.filter(b=>b.y<innerHeight+40 && b.life<260);
    for(const b of bits){
      b.vy+=b.g; b.vx*=.985; b.x+=b.vx; b.y+=b.vy; b.r+=b.vr; b.life++;
      cx.save(); cx.translate(b.x,b.y); cx.rotate(b.r); cx.fillStyle=b.c; cx.globalAlpha=Math.max(0,1-b.life/260);
      if(b.h) heart(0,-b.s/2,b.s); else { cx.beginPath(); cx.ellipse(0,0,b.s/2.4,b.s/5,0,0,6.28); cx.fill(); }
      cx.restore();
    }
    if(bits.length) requestAnimationFrame(tick); else running=false;
  }

  /* secret code */
  const lock=document.getElementById('lock'), main=document.getElementById('main'), decoy=document.getElementById('decoy');
  const msg=document.getElementById('lockMsg'), codeInput=document.getElementById('codeInput'), codeForm=document.getElementById('codeForm');
  let entry='', checking=false;
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
  const unhex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
  async function codeOk(txt){
    const V=window.VAULT, enc=new TextEncoder();
    let key, dec;
    try{
      const base=await crypto.subtle.importKey('raw',enc.encode(txt),'PBKDF2',false,['deriveKey']);
      key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:unhex(V.salt),iterations:V.rounds},base,{name:'AES-GCM',length:256},false,['decrypt']);
      dec=async buf=>{ const u=new Uint8Array(buf); return crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12)); };
      await dec(unhex(V.canary));            // fails when the code is wrong
    }catch(err){ return false; }
    try{
      msg.textContent='Unlocking...';
      const types={jpg:'image/jpeg',mp4:'video/mp4',mp3:'audio/mpeg'};
      await Promise.all(V.files.map(async f=>{
        const r=await fetch('assets/media/'+f+'.bin'); if(!r.ok) throw new Error(f);
        const plain=await dec(await r.arrayBuffer());
        MEDIA[f]=URL.createObjectURL(new Blob([plain],{type:types[f.split('.').pop()]||'application/octet-stream'}));
      }));
      pendingMedia.splice(0).forEach(([el,n,prop])=>{ if(MEDIA[n]) el[prop]=MEDIA[n]; });
      msg.textContent='';
      return true;
    }catch(err){ msg.textContent='Could not load. Please refresh and try again.'; return null; }
  }
  codeForm.addEventListener('submit',async e=>{
    e.preventDefault(); if(checking) return;
    const typed=codeInput.value.trim().toLowerCase(); if(!typed) return;
    checking=true; const ok=await codeOk(typed); checking=false;
    if(ok===null) return;
    entry=ok?'ok':'no'; check();
  });
  function check(){
    if(entry==='ok'){
      lock.classList.add('leaving');
      setTimeout(()=>{
        lock.hidden=true; lock.classList.remove('leaving');
        main.hidden=false; main.classList.add('entering'); scrollTo(0,0);
        startAmbient();
        setTimeout(()=>burst(innerWidth/2,innerHeight*.35,90),250);
      }, reduce?0:650);
    } else {
      codeForm.classList.add('shake'); setTimeout(()=>codeForm.classList.remove('shake'),400);
      setTimeout(()=>{ entry=''; codeInput.value=''; codeInput.blur(); lock.hidden=true; decoy.hidden=false; const v=document.getElementById('decoyVideo'); v.currentTime=0; v.muted=false; v.play().catch(()=>{ v.muted=true; v.play().catch(()=>{}); }); },450);
    }
  }
  document.getElementById('decoyBack').addEventListener('click',()=>{ document.getElementById('decoyVideo').pause(); decoy.hidden=true; lock.hidden=false; msg.textContent='Try again, my love.'; codeInput.focus(); });

  /* candles */
  const wrap = document.getElementById('candles'), hint = document.getElementById('hint'), relight = document.getElementById('relight');
  let left = 0;
  function build(){
    wrap.innerHTML=''; left = CONFIG.candles;
    for(let i=0;i<CONFIG.candles;i++){
      const b=document.createElement('button'); b.className='candle'; b.setAttribute('aria-label','Blow out candle '+(i+1));
      b.innerHTML='<span class="flame"></span><span class="smoke"></span>';
      b.addEventListener('click',()=>blow(b));
      wrap.appendChild(b);
    }
    hint.innerHTML='Tap a flame to blow it out'; relight.hidden=true;
  }
  function blow(b){
    if(b.classList.contains('out')) return;
    b.classList.add('out'); b.setAttribute('aria-label','Candle blown out'); left--;
    if(left>0){ hint.innerHTML = left + (left===1?' candle':' candles') + ' left'; return; }
    hint.innerHTML = '<strong>Your wish is on its way.</strong> May every bit of it come true.';
    const r = wrap.getBoundingClientRect();
    burst(r.left+r.width/2, r.top+r.height/2, 160);
    setTimeout(()=>burst(innerWidth*.2, innerHeight*.3, 70),350);
    setTimeout(()=>burst(innerWidth*.8, innerHeight*.3, 70),650);
    relight.hidden=false;
    setTimeout(()=>window.showDogSign&&window.showDogSign(),700);
    setTimeout(()=>window.showKittenSay&&window.showKittenSay(),700);
  }
  relight.addEventListener('click',build);
  build();

  /* golden retriever with the sign */
  const dog=document.getElementById('dog'); let dogT;
  window.showDogSign=function(){
    dog.classList.add('show');
    const r=dog.getBoundingClientRect(); burst(r.left+r.width/2,r.top-20,50);
    clearTimeout(dogT);
    dogT=setTimeout(()=>dog.classList.remove('show'),3000);
  };

  /* kitten */
  const kitten=document.getElementById('kitten'); let meowT;
  const dogLines=['Woof! You are the best!','Wag wag! I love you!','Can I have a cake slice?','Woof woof! Happy birthday!','Hugs for you, Maha!'];
  const catLines=['Purr... make a wish!','Mrrp! You look lovely today!','Can I have some cake?','Meow! You are purr-fect!','Nuzzles for the birthday girl!'];
  let di=0, ci2=0, dogTalkT;
  dog.addEventListener('click',()=>{
    if(dog.classList.contains('show')) return;
    document.getElementById('dogSay').textContent=dogLines[di++%dogLines.length];
    dog.classList.add('talk'); clearTimeout(dogTalkT); dogTalkT=setTimeout(()=>dog.classList.remove('talk'),2500);
    const r=dog.getBoundingClientRect(); burst(r.left+r.width/2,r.top+r.height/3,16);
  });
  kitten.addEventListener('click',()=>{
    document.getElementById('meow').textContent=catLines[ci2++%catLines.length];
    kitten.classList.add('talk'); clearTimeout(meowT); meowT=setTimeout(()=>kitten.classList.remove('talk'),2500);
    const r=kitten.getBoundingClientRect(); burst(r.left+r.width/2,r.top+r.height/3,16);
  });
  window.showKittenSay=function(){
    document.getElementById('meow').textContent='Meow! Happy birthday!';
    kitten.classList.add('talk'); clearTimeout(meowT); meowT=setTimeout(()=>kitten.classList.remove('talk'),3000);
    const r=kitten.getBoundingClientRect(); burst(r.left+r.width/2,r.top+r.height/3,24);
  };

  /* portraits */
  const tilts=['-2.5deg','1.8deg','-1deg','2.4deg','-1.8deg','1.2deg'];
  const list=document.getElementById('portraits'), lb=document.getElementById('lightbox'), lbImg=document.getElementById('lbImg'), lbCap=document.getElementById('lbCap');
  const heartSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.4 2.5h1.8c.8-1.3 2.3-2.5 4.4-2.5 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';
  CONFIG.photos.forEach((p,i)=>{
    const li=document.createElement('li');
    const b=document.createElement('button'); b.className='polaroid'; b.style.setProperty('--tilt',tilts[i%tilts.length]);
    b.setAttribute('aria-label',p.caption||('Photo '+(i+1)));
    const ph=document.createElement('div'); ph.className='ph';
    if(p.src){ const img=document.createElement('img'); useMedia(img,p.src); img.alt=p.caption||''; img.loading='lazy'; if(p.pos) img.style.objectPosition=p.pos; ph.appendChild(img); }
    else ph.innerHTML='<div class="empty">'+heartSvg+'Photo '+(i+1)+'</div>';
    const cap=document.createElement('figcaption'); cap.textContent=p.caption||'';
    const fig=document.createElement('figure'); fig.style.margin='0'; fig.append(ph,cap); b.appendChild(fig);
    b.addEventListener('click',()=>{
      if(!p.src){ const r=b.getBoundingClientRect(); burst(r.left+r.width/2,r.top+r.height/2,30); return; }
      lbImg.src=MEDIA[p.src]||''; lbImg.alt=p.caption||''; lbCap.textContent=p.caption||''; lb.hidden=false; document.getElementById('lbClose').focus();
    });
    li.appendChild(b); list.appendChild(li);
  });
  function closeLb(){ lb.hidden=true; lbImg.removeAttribute('src'); }
  lb.addEventListener('click',e=>{ if(e.target===lb||e.target.id==='lbClose') closeLb(); });
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&!lb.hidden) closeLb(); });

  /* scrolling strip: same photos, doubled for a seamless loop */
  const track=document.getElementById('marquee');
  const miniTilts=['-2deg','1.5deg','-1deg','2deg','-1.5deg','1deg'];
  const stripPhotos=[...Array.from({length:23},(_,k)=>({src:'s'+(k+1)+'.jpg',caption:''}))];
  for(let pass=0;pass<2;pass++){
    stripPhotos.forEach((p,i)=>{
      const d=document.createElement('div'); d.className='mini'; d.style.setProperty('--tilt',miniTilts[i%miniTilts.length]);
      if(pass) d.setAttribute('aria-hidden','true');
      const ph=document.createElement('div'); ph.className='ph';
      if(p.src){ const img=document.createElement('img'); useMedia(img,p.src); img.alt=pass?'':(p.caption||''); if(p.pos) img.style.objectPosition=p.pos; ph.appendChild(img); }
      else ph.innerHTML=heartSvg;
      const s=document.createElement('span'); s.textContent=p.caption||'';
      d.append(ph,s); track.appendChild(d);
    });
  }
  track.style.setProperty('--dur',Math.max(20,stripPhotos.length*5)+'s');

  /* memories video */
  const screen=document.getElementById('screen');
  document.getElementById('filmCap').textContent=CONFIG.video.caption||'';
  if(CONFIG.video.src){
    const v=document.createElement('video'); useMedia(v,CONFIG.video.src); v.controls=true; v.playsInline=true; v.preload='metadata';
    if(CONFIG.video.poster) useMedia(v,CONFIG.video.poster,'poster');
    v.setAttribute('aria-label',CONFIG.video.caption||'Our video');
    v.addEventListener('play',()=>{ const r=screen.getBoundingClientRect(); burst(r.left+r.width/2,r.top+40,40); },{once:true});
    screen.appendChild(v);
  } else {
    screen.innerHTML='<div class="empty-video"><div class="play-ring"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg></div><span>Our video goes here</span></div>';
  }

  /* two cats */
  function catSVG(o){ return '<svg viewBox="0 0 120 120" aria-hidden="true">'+
    '<path d="M30 100 C8 100 6 76 18 66" fill="none" stroke="'+o.fur+'" stroke-width="8" stroke-linecap="round"/>'+
    '<ellipse cx="52" cy="88" rx="30" ry="24" fill="'+o.fur+'"/>'+
    '<ellipse cx="66" cy="92" rx="13" ry="16" fill="'+o.belly+'"/>'+
    '<ellipse cx="58" cy="111" rx="8" ry="5" fill="'+o.belly+'"/><ellipse cx="74" cy="111" rx="8" ry="5" fill="'+o.belly+'"/>'+
    '<polygon points="48,44 50,16 67,32" fill="'+o.fur+'"/><polygon points="77,30 93,14 95,44" fill="'+o.fur+'"/>'+
    '<polygon points="52,40 53,23 63,33" fill="#f4a7b9"/><polygon points="81,31 91,20 92,40" fill="#f4a7b9"/>'+
    '<ellipse cx="72" cy="52" rx="26" ry="23" fill="'+o.fur+'"/>'+
    (o.stripe?'<path d="M66 32 l1 7 M72 30 v8 M78 32 l-1 7" stroke="'+o.stripe+'" stroke-width="3" stroke-linecap="round"/>':'')+
    '<g class="open"><ellipse cx="66" cy="52" rx="3.6" ry="4.6" fill="#2a1840"/><ellipse cx="84" cy="52" rx="3.6" ry="4.6" fill="#2a1840"/><circle cx="67.4" cy="50.4" r="1.3" fill="#ffffff"/><circle cx="85.4" cy="50.4" r="1.3" fill="#ffffff"/></g>'+
    '<g class="closed" stroke="#2a1840" stroke-width="2" fill="none" stroke-linecap="round"><path d="M62 53 q4 -4 8 0"/><path d="M80 53 q4 -4 8 0"/></g>'+
    '<circle cx="61" cy="61" r="4" fill="#f4a7b9" opacity=".6"/><circle cx="89" cy="61" r="3.5" fill="#f4a7b9" opacity=".6"/>'+
    '<path d="M91 57 h5 l-2.5 3z" fill="#e88aa0"/>'+
    '<g class="happy"><path d="M93.5 60 q-1.5 3.5 -5 2.5 M93.5 60 q1.5 3.5 5 2" stroke="#8a5a4a" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M89 64 q4.5 5 9 0" stroke="#8a5a4a" stroke-width="1.3" fill="#e88aa0" stroke-linecap="round"/></g>'+
    '<g class="sad"><path d="M61 46 l9 -4 M80 42 l9 4" stroke="#6b5a6e" stroke-width="1.8" stroke-linecap="round" fill="none"/><path d="M89.5 66 q4 -3.5 8 0" stroke="#8a5a4a" stroke-width="1.4" fill="none" stroke-linecap="round"/><path class="tear" d="M84 58.5 q-2.6 4 0 5.6 q2.6 -1.6 0 -5.6z" fill="#9fd3f0"/></g>'+
    '<path d="M97 60 l15 -3 M97 63 l15 2" stroke="#b98d74" stroke-width="1.1" stroke-linecap="round"/>'+
    '<path class="arm" d="M76 86 q22 -12 44 -6" stroke="'+o.fur+'" stroke-width="8" fill="none" stroke-linecap="round"/>'+
    o.acc+'</svg>'; }
  document.getElementById('herHop').innerHTML=catSVG({fur:'#fbeee2',belly:'#ffffff',stripe:'',
    acc:'<g transform="rotate(-20 56 30)"><path d="M56 30 l-10 -7 v14z M56 30 l10 -7 v14z" fill="#f4a7b9"/><circle cx="56" cy="30" r="3" fill="#ff8fa3"/></g>'});
  document.getElementById('himHop').innerHTML=catSVG({fur:'#b7b3c4',belly:'#e4e1ec',stripe:'#8f8aa3',
    acc:'<path d="M74 75 l-9 -6 v12z M74 75 l9 -6 v12z" fill="#5b8fd6"/><circle cx="74" cy="75" r="2.6" fill="#3d6fb8"/>'});

  const TAPS=CONFIG.catTaps||21;
  const herCat=document.getElementById('herCat'), himCat=document.getElementById('himCat'), pair=document.getElementById('pair');
  const hugHeart=document.getElementById('hugHeart'), tapBar=document.getElementById('tapBar'), catMsg=document.getElementById('catMsg'), catReset=document.getElementById('catReset');
  let taps=0, catDone=false, catTimers=[];
  function catGeo(){ const cw=herCat.offsetWidth; return {cw, dist:himCat.offsetLeft-herCat.offsetLeft-cw*0.62, mid:himCat.offsetLeft+cw*0.18}; }
  function placeHer(){ const g=catGeo(); herCat.style.transform='translateX('+Math.max(0,g.dist*taps/TAPS)+'px)'; hugHeart.style.left=(g.mid-22)+'px'; pair.style.transformOrigin=g.mid+'px 60%'; }
  function catMessage(){
    const left=TAPS-taps;
    if(taps===0) return '';
    if(left===1) return 'One more tap!';
    if(taps>=Math.ceil(TAPS*.75)) return 'Almost there...';
    if(taps>=Math.ceil(TAPS*.4)) return 'He has seen her coming!';
    return 'Keep going, she is on her way.';
  }
  herCat.addEventListener('click',()=>{
    if(catDone) return;
    taps++; herCat.classList.add('started');
    tapBar.style.width=(taps/TAPS*100)+'%'; catMsg.textContent=catMessage();
    placeHer();
    herCat.classList.remove('hop'); void herCat.offsetWidth; herCat.classList.add('hop');
    if(taps<TAPS) return;
    catDone=true;
    catTimers.push(setTimeout(()=>{
      herCat.classList.remove('hop'); pair.classList.add('hugging'); catMsg.textContent='Found you.';
      const r=hugHeart.getBoundingClientRect(); burst(r.left+r.width/2,r.top+r.height/2,30);
    },600));
    catTimers.push(setTimeout(()=>{
      const r=hugHeart.getBoundingClientRect(); burst(r.left+r.width/2,r.top+r.height,120);
      catMsg.classList.add('love'); catMsg.textContent='Love you, dear';
      catReset.hidden=false;
    },1600));
  });
  catReset.addEventListener('click',()=>{
    catTimers.forEach(clearTimeout); catTimers=[];
    taps=0; catDone=false; pair.classList.remove('hugging'); herCat.classList.remove('started','hop'); catMsg.classList.remove('love');
    tapBar.style.width='0'; catMsg.textContent=''; catReset.hidden=true; placeHer();
  });
  addEventListener('resize',placeHer);
  new ResizeObserver(placeHer).observe(document.getElementById('stage'));

  /* ---------- animation helpers ---------- */
  // scroll reveal
  if(!reduce && 'IntersectionObserver' in window){
    const mark=(sel,type,step)=>document.querySelectorAll(sel).forEach((el,i)=>{ el.setAttribute('data-rv',type||''); if(step) el.style.setProperty('--d',(i*step)+'s'); });
    mark('main section h2'); mark('main .section-note');
    mark('.letter','zoom'); mark('.letter p','',.12);
    mark('#portraits > li','tilt',.1);
    document.querySelectorAll('#portraits > li').forEach(li=>li.classList.add('polaroid-li'));
    mark('.marquee'); mark('.film','zoom'); mark('.film-cap'); mark('.stage','zoom');
    mark('.heart-btn','zoom'); mark('footer .big');
    document.documentElement.classList.add('js-rv');
    const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    document.querySelectorAll('[data-rv]').forEach(el=>io.observe(el));
  }
  // ambient floating hearts
  let ambientOn=false;
  function startAmbient(){
    if(ambientOn||reduce) return; ambientOn=true;
    const box=document.createElement('div'); box.id='floaters'; box.setAttribute('aria-hidden','true'); document.body.insertBefore(box,document.body.firstChild);
    const cols=['#f4a7b9','#ffc46b','#c98bd6','#ff8fa3'];
    const spawn=()=>{
      if(document.hidden||box.childElementCount>14) return;
      const h=document.createElementNS('http://www.w3.org/2000/svg','svg'); h.setAttribute('viewBox','0 0 24 24'); h.setAttribute('class','fh');
      h.innerHTML='<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.4 2.5h1.8c.8-1.3 2.3-2.5 4.4-2.5 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/>';
      h.style.left=(Math.random()*96)+'%'; h.style.setProperty('--s',(10+Math.random()*16)+'px');
      h.style.setProperty('--t',(10+Math.random()*8)+'s'); h.style.setProperty('--x',((Math.random()-.5)*90)+'px');
      h.style.setProperty('--c',cols[Math.floor(Math.random()*cols.length)]);
      h.addEventListener('animationend',()=>h.remove()); box.appendChild(h);
    };
    for(let i=0;i<4;i++) setTimeout(spawn,i*500);
    setInterval(spawn,1300);
  }
  // tiny sparkle wherever she taps on the page
  main.addEventListener('pointerdown',e=>{ if(e.target.closest('button,video,a')) return; burst(e.clientX,e.clientY,8); });

  /* love song: plays only while she is on "Our love" or the photo strip */
  const song=new Audio(); useMedia(song,'love-song.mp3'); song.loop=true; song.preload='auto'; song.volume=0;
  const SONG_VOL=.7; let inZone=new Set(), fadeT=null;
  function fadeTo(target,done){
    clearInterval(fadeT);
    fadeT=setInterval(()=>{
      const d=target-song.volume;
      if(Math.abs(d)<.05){ song.volume=target; clearInterval(fadeT); if(done) done(); }
      else song.volume=Math.max(0,Math.min(1,song.volume+Math.sign(d)*.05));
    },60);
  }
  function syncSong(){
    if(inZone.size){
      if(song.paused){ const pr=song.play(); if(pr&&pr.catch) pr.catch(()=>{}); }
      fadeTo(SONG_VOL);
    } else fadeTo(0,()=>song.pause());
  }
  if('IntersectionObserver' in window){
    const zio=new IntersectionObserver(es=>{
      es.forEach(e=>{ if(e.isIntersecting) inZone.add(e.target.id||'strip'); else inZone.delete(e.target.id||'strip'); });
      syncSong();
    },{threshold:.25});
    const strip=document.querySelector('.marquee'); if(strip) strip.id='strip';
    ['our-love','strip'].forEach(id=>{ const el=document.getElementById(id); if(el) zio.observe(el); });
  }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ song.pause(); } else syncSong(); });
  // the memories video has its own sound, so silence the song while it plays
  document.addEventListener('play',e=>{ if(e.target.tagName==='VIDEO'&&e.target.id!=='decoyVideo'){ inZone.clear(); syncSong(); } },true);

  /* hugs */
  let hugs = 0;
  document.getElementById('heartBtn').addEventListener('click',e=>{
    hugs++; document.getElementById('heartCount').textContent = hugs + (hugs===1?' hug sent':' hugs sent');
    const r=e.currentTarget.getBoundingClientRect(); burst(r.left+r.width/2,r.top+r.height/2,46);
    if(hugs===HUGS_TO_UNLOCK) unlockReel();
  });

  /* surprise reel: hidden until 21 hugs */
  const HUGS_TO_UNLOCK=21;
  const kidPhotos=['kid1.jpg','kid2.jpg','kid3.jpg','kid4.jpg','kid5.jpg','kid6.jpg','kid7.jpg','kid8.jpg','kid9.jpg'];
  function unlockReel(){
    const reel=document.getElementById('kidReel'), track=document.getElementById('kidTrack');
    if(!track.children.length){
      const tilts=['-2deg','1.5deg','-1deg','2deg','-1.5deg','1deg'];
      for(let pass=0;pass<2;pass++) kidPhotos.forEach((src,i)=>{
        const d=document.createElement('div'); d.className='mini sq'; d.style.setProperty('--tilt',tilts[i%tilts.length]);
        if(pass) d.setAttribute('aria-hidden','true');
        const ph=document.createElement('div'); ph.className='ph';
        const img=document.createElement('img'); useMedia(img,src); img.alt=pass?'':'A sweet photo of us'; ph.appendChild(img);
        d.appendChild(ph); track.appendChild(d);
      });
      track.style.setProperty('--dur',(kidPhotos.length*5)+'s');
    }
    reel.hidden=false;
    setTimeout(()=>{ reel.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'}); burst(innerWidth/2,innerHeight*.4,140); },150);
  }
})();
