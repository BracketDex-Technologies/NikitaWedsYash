'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const main=$('main'), hero=$('#hero'), film=$('#film'), audio=$('#track'), sound=$('#sound'), garden=$('#garden');
const pin='https://www.google.com/maps/place/?q=place_id:ChIJTWh5MwDHwjsRp4KMj_bcQfk';
const schedule=[
 ['Haldi','10:00 AM','haldi','A Morning of Sunshine','A little turmeric, a lot of laughter.'],
 ['Lunch','1:00 PM','lunch','A Meal Together','Please join us for lunch before the rituals.'],
 ['Wedding Rituals','1:57 PM','phere','Under the Mandap','The wedding rituals begin with our families by our side.'],
 ['Shubh Vivah','5:55 PM','wedding','The Wedding Ceremony','Godhuli Muhurat · Please bless us as we wed.'],
 ['Dinner','7:00 PM','reception','An Evening Together','Let’s end our first evening together over dinner.']
];
$('#timeline').innerHTML='<div class="eventdate show">Friday<b>1st January 2027</b></div>'+schedule.map(([title,time,id,caption,tag])=>
`<article><h3 class="caption show">${caption}</h3>
<div class="invitecard show ${id} ${id==='reception'?'dark':''}">
${id==='lunch'?'<img loading="lazy" decoding="async" src="assets/thali.svg" alt="">':'<video loop playsinline muted disablepictureinpicture preload="none" data-poster="assets/'+id+'.webp" data-src="assets/'+id+'.mp4"></video>'}
<div class="eventwords"><h3>${title}</h3>Friday  |  <b>01</b>  |  Jan 2027<time>${time}</time></div></div>
<div class="details show"><p>${tag}</p><small>Venue</small>Rajnandini Banquet<br><em>Dhanori, Pune</em><br><a class="map" aria-label="Get directions for ${title}">Get Directions</a></div></article>`).join('');
all('.map').forEach(a=>{a.href=pin;a.target='_blank';a.rel='noopener noreferrer'});
$('#choices').insertAdjacentHTML('beforeend',schedule.map(([title,time],i)=>
`<label class="pick"><span>${title}<small>January 1 · ${time}</small></span><input type="checkbox" name="event" value="${i}"></label>`).join(''));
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
let timeout, loadTimeout, opening=false;
function finish(){
 if(hero.classList.contains('opened'))return;
 clearTimeout(timeout);clearTimeout(loadTimeout);film.pause();hero.className='opened';
 $('#skip').hidden=true;$('#scroll').hidden=false;
 garden.hidden=false;document.body.classList.remove('closed');
 refreshGeometry();
 measure();queueUpdate();
 if(!lowMotion)requestAnimationFrame(animate);
}
function music(){audio.volume=.58;audio.play().catch(()=>sound.classList.remove('on'))}
function soundState(){sound.classList.toggle('on',!audio.paused);sound.setAttribute('aria-label',audio.paused?'Play music':'Mute music')}
audio.onplay=audio.onpause=soundState;
sound.onclick=()=>audio.paused?music():audio.pause();
$('#open').onclick=()=>{
 opening=true;$('#open').hidden=true;sound.hidden=false;music();
 $('#hero-still').src=$('#hero-still').dataset.src;
 garden.hidden=false;document.body.classList.remove('closed');refreshGeometry();
 if(lowMotion)return finish();
 $('#skip').hidden=false;film.muted=true;
 film.src=film.dataset.src;
 loadTimeout=setTimeout(finish,3000);
 film.play().then(()=>{
  if(hero.classList.contains('opened'))return film.pause();
  clearTimeout(loadTimeout);hero.className='playing';
  timeout=setTimeout(finish,12000);
 }).catch(finish);
};
film.onerror=()=>{if(opening)finish()};
film.ontimeupdate=()=>{if(film.currentTime>10.5)finish()};
film.onended=finish;
$('#skip').onclick=finish;
const scrollToNode=el=>el.scrollIntoView({behavior:lowMotion?'instant':'smooth'});
$('#scroll').onclick=()=>scrollToNode($('#invitation'));
$('#again').onclick=()=>scrollToNode(hero);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#skip').hidden)finish()});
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
let uncovered=0;
function initScratch(){
for(const [value,label] of [['01','Day'],['Jan','Month'],['2027','Year']]){
 const b=document.createElement('button');b.className='scratch';b.setAttribute('aria-label','Reveal '+label);
 b.innerHTML=value+'<small>'+label+'</small><canvas width="300" height="320"></canvas>';$('#scratch').append(b);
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
}
}
const scratchReady=new IntersectionObserver(items=>{
 if(items.some(i=>i.isIntersecting)){scratchReady.disconnect();initScratch()}
},{rootMargin:'500px'});
scratchReady.observe($('#date'));
const target=Date.parse('2027-01-01T17:55:00+05:30');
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
 if(opening && !hero.classList.contains('opened') && scrollY>24)finish();
 queueUpdate()
},{passive:true});
addEventListener('resize',measure);
const poem='दोन नद्यांचा संगम जसा,\nतशी ही आपुली भेट.\nहातात हात घेऊन आज,\nचालूया आयुष्याची वाट.';
const letters=Intl.Segmenter?Array.from(new Intl.Segmenter('mr').segment(poem),s=>s.segment):Array.from(poem);
const river=new IntersectionObserver(items=>{if(items.some(i=>i.isIntersecting)){
 river.disconnect();let k=0;const type=()=>{$('#typed').textContent=letters.slice(0,lowMotion?letters.length:++k).join('');if(!lowMotion&&k<letters.length)setTimeout(type,23)};type()
}},{threshold:0,rootMargin:'140px 0px'});river.observe($('#river'));
$('#print').onclick=()=>{const active=$('.machine').classList.toggle('printed');$('#print').textContent=active?'Print again':'Tap to Print';
 if(active)return;
 setTimeout(()=>{ $('.machine').classList.add('printed');$('#print').textContent='Print again' },670);
};

// RSVP text stays on the device until the guest chooses a recipient.
const form=$('#reply'), fallback=$('#fallback'),count=$('.counter output'),[minus,plus]=all('.counter button');
let size=1;
function change(n){size=Math.max(1,size+n);count.textContent=size;minus.disabled=size===1;fallback.hidden=true}
minus.onclick=()=>change(-1);plus.onclick=()=>change(1);
form.oninput=()=>{const no=form.elements.coming.value==='no';$('#choices').hidden=no;$('#party').hidden=no;fallback.hidden=true};
form.onsubmit=async e=>{
 e.preventDefault();const data=new FormData(form),yes=data.get('coming')==='yes';
 const events=data.getAll('event').map(i=>schedule[i][0]+' ('+schedule[i][1]+')');
 let message=['Nikita & Yash • 1 January 2027',data.get('guest').trim(),data.get('phone').trim(),
 yes?'Joyfully attending with a party of '+size+'.':'I’m sorry I won’t be able to attend.',yes&&events.length?'Joining for '+events.join(', ')+'.':'',data.get('note').trim()].filter(Boolean).join('\n');
 $('#fallback textarea').value=message;$('#wa').href='https://wa.me/?text='+encodeURIComponent(message);$('#copy').textContent='Copy reply';
 if(navigator.share){try{await navigator.share({text:message});return}catch{}}
 fallback.hidden=false;fallback.scrollIntoView({block:'nearest',behavior:'smooth'});
};
$('#copy').onclick=async()=>{
 const field=$('#fallback textarea');
 try{await navigator.clipboard.writeText(field.value);$('#copy').textContent='Copied'}
 catch{field.focus();field.select();$('#copy').textContent=document.execCommand('copy')?'Copied':'Select & copy'}
};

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
