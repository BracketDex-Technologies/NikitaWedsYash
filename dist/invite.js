'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const main=$('main'), hero=$('#hero'), film=$('#film'), audio=$('#track'), sound=$('#sound'), garden=$('#garden');
const openButton=$('#open'), scrollButton=$('#scroll'), invitation=$('#invitation');
const autoScrollButton=$('#auto-scroll');
const dateSection=$('#date'), scratchTiles=$('#scratch');
const idleDelay=30000, titleIdleDelay=2800, manualScrollDelay=1400;
const dateRevealDelay=10000;
let oldWidth=0, height=0,width=0;
function measure(){
 if(oldWidth===innerWidth && width && Math.abs(height-innerHeight)<120 && matchMedia('(pointer: coarse)').matches)return;
 oldWidth=innerWidth; height=innerHeight; width=main.clientWidth;
 document.documentElement.style.setProperty('--vh',height+'px');
 refreshGeometry();
 resizeAir(); queueUpdate();
}
history.scrollRestoration='manual';
window.scrollTo(0,0);
let timeout, loadTimeout, gateTimer, opening=false, keyboardOpened=false;
let autoScrollTimer, autoScrollFrame, resumeAt=0;
let autoScrollActive=false, scratchPointer=null;

function scheduleGate(){
 clearTimeout(gateTimer);
 if(!lowMotion && !openButton.matches(':focus-visible') && !opening && !document.hidden){
  gateTimer=setTimeout(()=>startOpening(false),idleDelay);
 }
}

function stopAutoScroll(){
 clearTimeout(autoScrollTimer);
 cancelAnimationFrame(autoScrollFrame);
 autoScrollTimer=undefined;
 autoScrollActive=false;
 updateAutoScrollButton();
}

const pageEnd=()=>{
 const page=document.scrollingElement;
 return Math.max(0,page.scrollHeight-page.clientHeight);
};
function updateAutoScrollButton(){
 autoScrollButton.hidden=lowMotion || !hero.classList.contains('opened') || scrollY>=pageEnd()-2;
 const label=autoScrollActive?'Pause auto-scroll':'Start auto-scroll';
 autoScrollButton.toggleAttribute('data-running',autoScrollActive);
 autoScrollButton.setAttribute('aria-label',label);
 autoScrollButton.title=label;
}

function scheduleAutoScroll(delay=0){
 stopAutoScroll();
 if(!lowMotion && scratchPointer===null && hero.classList.contains('opened') && !document.hidden && scrollY<pageEnd()-2){
  autoScrollTimer=setTimeout(advancePage,Math.max(delay,resumeAt-performance.now()));
 }
}

function dateScrollPace(){
 const {top,bottom}=dateSection.getBoundingClientRect();
 const viewport=innerHeight;
 const entering=(.85*viewport-top)/(.5*viewport);
 const leaving=(bottom-.12*viewport)/(.35*viewport);
 return 1-.66*smooth(Math.min(entering,leaving));
}

function advancePage(){
 autoScrollTimer=undefined;
 if(document.hidden || scrollY>=pageEnd()-2){
  stopAutoScroll();
  return;
 }
 autoScrollActive=true;
 updateAutoScrollButton();
 const pixelsPerSecond=Math.min(112,Math.max(64,innerHeight*.12));
 let previousTime, pendingPixels=0;

 function scrollFrame(now){
  const elapsed=previousTime===undefined?0:Math.min(50,now-previousTime);
  previousTime=now;
  const waitingForDate=waitForDateReveal(elapsed);
  const pace=waitingForDate ? .10 : dateScrollPace();
  pendingPixels+=elapsed*pixelsPerSecond*pace/1000;
  const step=Math.floor(pendingPixels);
  if(step>0){
   pendingPixels-=step;
   window.scrollTo({top:Math.min(pageEnd(),scrollY+step),behavior:'instant'});
  }
  if(scrollY<pageEnd()-2){
   autoScrollFrame=requestAnimationFrame(scrollFrame);
  }else{
   stopAutoScroll();
  }
 }
 autoScrollFrame=requestAnimationFrame(scrollFrame);
}

function deferAutoScroll(delay=manualScrollDelay){
 resumeAt=Math.max(resumeAt,performance.now()+delay);
 scheduleAutoScroll();
}

// A click gives guests time to read. The playback control manages its own state.
window.addEventListener('click',event=>{
 if(!opening || autoScrollButton.contains(event.target))return;
 deferAutoScroll(idleDelay);
},{capture:true});

// Wheel, touch and keyboard scrolling get a shorter pause for navigation.
window.addEventListener('wheel',event=>{
 if(!event.ctrlKey && event.deltaY!==0)deferAutoScroll();
},{passive:true});
window.addEventListener('touchmove',event=>{
 if(event.touches.length===1)deferAutoScroll();
},{passive:true});
const navigationKeys=new Set(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ']);
window.addEventListener('keydown',event=>{
 if(event.defaultPrevented || !navigationKeys.has(event.key))return;
 if(event.key===' ' && event.target instanceof Element && event.target.closest('button,a'))return;
 deferAutoScroll();
},{passive:true});

window.addEventListener('pointerdown',event=>{
 if(event.isPrimary && event.target instanceof Element && event.target.closest('.scratch')){
  scratchPointer=event.pointerId;
  stopAutoScroll();
 }
},{passive:true});
for(const eventName of ['pointerup','pointercancel','lostpointercapture']){
 window.addEventListener(eventName,event=>{
  if(event.pointerId!==scratchPointer)return;
  scratchPointer=null;
  deferAutoScroll();
 },{passive:true});
}
document.addEventListener('visibilitychange',()=>{
 scratchPointer=null;
 scheduleGate();
 scheduleAutoScroll();
});
autoScrollButton.onclick=()=>{
 if(autoScrollActive){
  deferAutoScroll(idleDelay);
  return;
 }
 resumeAt=0;
 scheduleAutoScroll();
};

function finish(){
 if(hero.classList.contains('opened'))return;
 const restoreFocus=keyboardOpened && (document.activeElement===document.body || document.activeElement===openButton);
 clearTimeout(timeout);clearTimeout(loadTimeout);film.pause();hero.className='opened';
 scrollButton.hidden=false;
 garden.hidden=false;document.body.classList.remove('closed');
 refreshGeometry();
 measure();queueUpdate();
 if(!lowMotion)requestAnimationFrame(animate);
 if(restoreFocus)scrollButton.focus({preventScroll:true});
 scheduleAutoScroll(titleIdleDelay);
}
function music(){audio.volume=.58;audio.play().catch(()=>sound.classList.remove('on'))}
function soundState(){sound.classList.toggle('on',!audio.paused);sound.setAttribute('aria-label',audio.paused?'Play music':'Mute music')}
audio.onplay=audio.onpause=soundState;
sound.onclick=()=>audio.paused?music():audio.pause();
function startOpening(playSound){
 if(opening)return;
 clearTimeout(gateTimer);
 keyboardOpened=openButton.matches(':focus-visible');
 opening=true;openButton.hidden=true;sound.hidden=false;
 if(playSound)music();
 $('#hero-still').src=$('#hero-still').dataset.src;
 garden.hidden=false;document.body.classList.remove('closed');refreshGeometry();
 if(lowMotion){
  finish();
  return;
 }
 film.muted=true;
 film.src=film.dataset.src;
 loadTimeout=setTimeout(finish,3000);
 film.play().then(()=>{
  if(hero.classList.contains('opened'))return film.pause();
  clearTimeout(loadTimeout);hero.className='playing';
  timeout=setTimeout(finish,12000);
 }).catch(finish);
}
openButton.onclick=()=>startOpening(true);
film.onerror=()=>{if(opening)finish()};
film.ontimeupdate=()=>{if(film.currentTime>10.5)finish()};
film.onended=finish;
const scrollToNode=el=>el.scrollIntoView({behavior:lowMotion?'instant':'smooth'});
function showInvitation(){
 finish();
 deferAutoScroll();
 invitation.focus({preventScroll:true});
 scrollToNode(invitation);
}
scrollButton.onclick=showInvitation;
$('#again').onclick=()=>{
 deferAutoScroll();
 scrollToNode(hero);
};
const reveal=new IntersectionObserver(entries=>{
 for(const item of entries)if(item.isIntersecting){
 item.target.classList.add('visible');reveal.unobserve(item.target)
 }
},{threshold:0,rootMargin:'155px 0px'});
all('.show').forEach(el=>reveal.observe(el));
// Load stills just ahead of the visitor. Only play films near the viewport.
const pictures=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue;
  if(target.dataset.poster)target.poster=target.dataset.poster;
  else venueImage.setAttribute('href',venueImage.dataset.src);
  pictures.unobserve(target);
 }
},{rootMargin:'1100px 0px'});
all('.invitecard video[data-poster],#venue').forEach(el=>pictures.observe(el));
const saveData=navigator.connection?.saveData;
const motion=new IntersectionObserver(items=>items.forEach(({target:v,isIntersecting:ok})=>{
 clearTimeout(v.startTimer);
 if(ok&&!lowMotion&&!saveData){
  v.startTimer=setTimeout(()=>{
   if(!v.hasAttribute('src'))v.src=v.dataset.src;
   v.muted=true;v.play().catch(()=>{});
  },150);
 } else v.pause();
}),{threshold:.08});
all('.invitecard video[data-src]').forEach(v=>motion.observe(v));

// Each foil can be brushed off, tapped, or uncovered by keyboard.
let uncovered=0, dateViewingTime=0;
const revealTiles=[];
function waitForDateReveal(elapsed){
 if(revealTiles.length!==3 || uncovered===3)return false;
 const {top,bottom,height:tileHeight}=scratchTiles.getBoundingClientRect();
 const visibleHeight=Math.min(bottom,innerHeight)-Math.max(top,0);
 if(visibleHeight<tileHeight*.75){
  dateViewingTime=0;
  return false;
 }
 // Count time only while the cards are visible and auto-scroll is moving.
 dateViewingTime+=elapsed;
 if(dateViewingTime<dateRevealDelay)return true;
 revealTiles.forEach(revealTile=>revealTile());
 return false;
}
function initScratch(){
for(const [value,label] of [['01','Day'],['Jan','Month'],['2027','Year']]){
 const b=document.createElement('button');b.className='scratch';b.setAttribute('aria-label','Reveal '+label);
 b.innerHTML=value+'<small>'+label+'</small><canvas width="300" height="320"></canvas>';scratchTiles.append(b);
 const c=b.querySelector('canvas'),ctx=c.getContext('2d'),fill=ctx.createLinearGradient(0,0,300,300);
 ['#a67b37','#f4dea3','#c29750','#e9c988','#ac8340','#e8c88d','#9f793d'].forEach((v,i)=>fill.addColorStop(i/6,v));
 ctx.fillStyle=fill;ctx.fillRect(0,0,300,320);ctx.lineWidth=2;ctx.strokeStyle='#88632899';
 ctx.strokeRect(15,15,270,290);ctx.strokeRect(21,21,258,278);
 for(let i=0;i<1200;i++){ctx.fillStyle=i%2?'#fff7d622':'#66360c19';ctx.fillRect(Math.random()*300,Math.random()*320,2,2)}
 ctx.fillStyle='#205f64';ctx.font='bold 68px Georgia';ctx.textAlign='center';ctx.fillText('♥',150,166);
 ctx.fillStyle='#503d20';ctx.font='19px Georgia';ctx.fillText(label.toUpperCase(),150,273);
 function uncover(){if(b.classList.contains('done'))return;b.classList.add('done');b.setAttribute('aria-label',label+' '+value);if(++uncovered===3)$('#reveal').classList.add('active')}
 let start,track;
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];track=0};
 c.onpointermove=e=>{
 if(!start)return;
 const r=c.getBoundingClientRect();track+=Math.hypot(e.clientX-start[0],e.clientY-start[1]);
 start=[e.clientX,e.clientY];ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.arc((e.clientX-r.left)*300/r.width,(e.clientY-r.top)*320/r.height,43,0,Math.PI*2);ctx.fill();
 if(track>r.width*1.35)uncover();
 };
 c.onpointercancel=c.onpointerup=()=>{start=null};b.onclick=uncover;
 revealTiles.push(uncover);
}
}
const scratchReady=new IntersectionObserver(items=>{
 if(items.some(i=>i.isIntersecting)){scratchReady.disconnect();initScratch()}
},{rootMargin:'500px'});
scratchReady.observe(dateSection);
const target=Date.parse($('#wedding-time').dateTime);
function clock(){
 const t=Math.floor((target-Date.now())/1000);
 if(t<=0){$('#clock').textContent='Nikita & Yash · 1 January 2027';return}
 $('#clock').innerHTML=[86400,3600,60,1].map((d,i)=>'<div>'+String(Math.floor(t/d)%[1e6,24,60,60][i]).padStart(2,'0')+'<small>'+['Days','Hours','Minutes','Seconds'][i]+'</small></div>').join('');
}
clock();setInterval(clock,1000);

// Scalloped gold aperture expands in the pinned stage, then the address rises.
const venue=$('#venue'), shape=$('#shape'), heading=$('.vheading'), address=$('.address'), art=all('.par');
const venueImage=$('#portal image'),closing=$('#closing');
let venueTop=0,venueTravel=1,closingTop=0,artPositions=[];
function refreshGeometry(){
 if(garden.hidden)return;
 venueTop=venue.getBoundingClientRect().top+scrollY;
 venueTravel=Math.max(1,venue.offsetHeight-height);
 closingTop=closing.getBoundingClientRect().top+scrollY;
 artPositions=art.map(el=>[el,el.parentNode.getBoundingClientRect().top+scrollY+el.offsetTop]);
 last=-1;queueUpdate();
}
new ResizeObserver(()=>{if(!garden.hidden)refreshGeometry()}).observe(main);
const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{const v=clamp(n);return v*v*(3-2*v)};
let pending=false,last=-1;
const outline=Array.from({length:200},(_,i)=>{
 const a=2*Math.PI*i/200,r=1+.032*Math.cos(a*12)+.016*Math.sin(a*7);
 return [r*Math.cos(a),r*Math.sin(a)];
});
shape.setAttribute('d',outline.map(([x,y],i)=>(i?'L':'M')+x.toFixed(4)+' '+y.toFixed(4)).join('')+'Z');
shape.setAttribute('vector-effect','non-scaling-stroke');
all('#portal use').forEach(el=>el.setAttribute('vector-effect','non-scaling-stroke'));
function update(){
 pending=false;if(garden.hidden)return;
 const scroll=scrollY,y=venueTop-scroll,p=clamp(-y/venueTravel);
 if(y<height*1.1 && y>-3*height && last!==p+width*10000+height){
 last=p+width*10000+height;
 const grow=lowMotion?1:smooth(p/.61),details=lowMotion?1:smooth((p-.4)/.38);
 const r0=Math.min(width*.335,height*.27),r1=Math.hypot(width,height)*.57;
 const r=r0+grow*(r1-r0),cy=height*(.42+.08*grow);
 const ih=2.25*r0*(1-grow)+(height*1.06)*grow;
 venueImage.setAttribute('height',ih);venueImage.setAttribute('y',cy-ih/2);
 shape.setAttribute('transform','translate('+width/2+' '+cy+') scale('+r+')');
 heading.style.opacity=lowMotion?0:1-smooth(p/.16);
 address.style.opacity=details;address.style.transform='translateY('+((1-details)*35)+'%)';
 address.inert=details<.45;
 }
 if(!lowMotion)for(const [el,top] of artPositions){
 const off=top-scroll;
 if(off>-height&&off<height*1.3)el.style.setProperty('--drift',Math.round((off-height*.55)*-.068)+'px')
 }
}
function queueUpdate(){if(!pending){pending=true;requestAnimationFrame(update)}}
addEventListener('scroll',()=>{
 if(scrollY>24 && opening && !hero.classList.contains('opened'))finish();
 if(!autoScrollActive){
  if(scrollY>=pageEnd()-2)stopAutoScroll();
  else if(autoScrollTimer===undefined)scheduleAutoScroll();
 }
 queueUpdate()
},{passive:true});
addEventListener('resize',measure);

// Wind-blown petals, a small blue butterfly and stars in the closing sky.
const canvas=$('#air'),ctx=canvas.getContext('2d');
function resizeAir(){const d=Math.min(devicePixelRatio,1.4);canvas.width=width*d;canvas.height=height*d;ctx.setTransform(d,0,0,d,0,0)}
const flakes=Array.from({length:22},(_,i)=>[Math.random(),Math.random(),2+Math.random()*4,i*.843]);
const stars=Array.from({length:58},()=>[Math.random(),Math.random(),Math.random()*3]);
let previous=0;
function animate(ms){
 requestAnimationFrame(animate);if(ms-previous<28)return;previous=ms;
 const t=ms/1000;ctx.clearRect(0,0,width,height);
 if(scrollY<height*.13)return;
 for(const [x,y,r,a] of flakes){
 ctx.save();ctx.translate(x*width+36*Math.sin(t*.8+a),((y+t*(.040+.004*r))%1)*(height+20)-10);ctx.rotate(t*.9+a);
 ctx.fillStyle=['#f0a3b28a','#ffcf766b','#fffae0aa','#8dc8ba66'][Math.floor(a*8)%4];
 ctx.beginPath();ctx.ellipse(0,0,r*1.5,Math.max(.5,r*Math.abs(Math.cos(t+a))*.7),0,0,Math.PI*2);ctx.fill();ctx.restore()
 }
 const end=closingTop-scrollY;
 if(end<height)for(const [x,y,r] of stars){ctx.fillStyle='rgba(255,241,160,'+(.42+.38*Math.sin(t+r*8))+')';ctx.beginPath();ctx.arc(x*width,end+y*height,r*.75,0,7);ctx.fill()}
 const bx=width*(.91+.045*Math.sin(t*.87)),by=height*(.42+.21*Math.cos(t*.78)+.04*Math.sin(t*2.1));
 ctx.save();ctx.translate(bx,by);ctx.rotate(.36*Math.sin(t));
 for(const sign of [-1,1]){ctx.save();ctx.scale(sign*(.2+.8*Math.abs(Math.sin(t*7))),1);
 const g=ctx.createLinearGradient(0,0,15,-10);g.addColorStop(0,'#103f72');g.addColorStop(.54,'#509acc');g.addColorStop(1,'#09234d');
 ctx.fillStyle=g;ctx.globalAlpha=.87;ctx.shadowColor='#20436577';ctx.shadowBlur=6;ctx.shadowOffsetY=4;ctx.beginPath();ctx.moveTo(0,1);ctx.bezierCurveTo(6,-16,25,-15,10,0);ctx.bezierCurveTo(18,13,3,10,0,1);ctx.fill();ctx.restore()}
 ctx.restore();
}
measure();
scheduleGate();
