'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const pages = $$('.page');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const icon = id => '<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>';
const map = $('#map'), sheet = $('#sheet'), studio = $('#studio'), reveal = $('#reveal');
const metrics = storyPages(data);
const emptyPage='暂无可展示的记录。';
document.title=data.昵称+'的 2026 年度学习报告 · 一路向上';
$$('.nickname').forEach(el=>el.textContent=data.昵称+'，');
$$('.camp dd').forEach(el=>el.textContent=data.课程卡[el.previousElementSibling.textContent]);

function emptyMessage(message){
  const p=document.createElement('p');
  p.className='no-records';
  p.textContent=message;
  return p;
}
function addParts(parent,parts,tag='b'){
  for(const part of parts){
    if(typeof part==='string'){parent.append(part);continue}
    const number=document.createElement(tag);
    number.dataset.count=part.value;
    number.textContent=part.text;
    parent.append(number);
  }
}
function renderMetrics(page,section){
  const {main,before,unit,lines,insights,details}=section;
  const heading=page.querySelector('h2');
  if(main)addParts(heading,[before||'',main,' '+unit],'strong');
  else heading.textContent=section.title;
  if(section.empty){
    heading.parentElement.replaceChildren(page.querySelector('.eyebrow'),heading,emptyMessage(emptyPage));
    return;
  }
  const meter=page.querySelector('.meter');
  if(meter){
    meter.hidden=!lines.length;
    for(const parts of lines){
      const label=document.createElement('span');
      addParts(label,parts);
      meter.firstElementChild.append(label);
    }
    if(section.bar===null)meter.querySelector('i').remove();
    else meter.style.setProperty('--value',100*section.bar+'%');
  }else{
    const copy=page.querySelector('article > p');
    copy.hidden=!lines.length;
    lines.forEach((parts,i)=>{
      if(i)copy.append(document.createElement('br'));
      addParts(copy,parts);
    });
  }
  const group=page.querySelector('.insights');
  if(group)group.hidden=!insights.length;
  for(const [label,value,after] of insights){
    const item=document.createElement('p'),stat=document.createElement('b');
    stat.textContent=value;
    item.append(label+' ',stat,after.length>1?' '+after:after);
    group.append(item);
  }
  const split=page.querySelector('.videoSplit');
  if(split){
    split.hidden=section.share===null;
    if(!split.hidden)split.style.setProperty('--live',section.share*100+'%');
  }
  const marks=page.querySelector('.trailmarks');
  if(marks){
    marks.hidden=!section.marks;
    for(let i=0;i<section.marks;i++){
      const mark=document.createElement('i');
      if(i<+data.足迹.活跃课程)mark.className='lit';
      mark.style.setProperty('--delay',(.5+i*.028)+'s');
      marks.append(mark);
    }
  }
  const pair=page.querySelector('.pair');
  pair.hidden=!details.length;
  for(const {label,parts,bar} of details){
    const item=document.createElement('div'),caption=document.createElement('span');
    caption.textContent=label;
    if(pair.classList.contains('rings')){
      const rate=parts[0];
      item.className='ring';
      item.style.setProperty('--offset',1-rate.value/100);
      item.innerHTML='<svg aria-hidden="true" viewBox="0 0 110 110"><circle cx="55" cy="55" r="50"/><circle cx="55" cy="55" r="50" pathLength="1"/></svg>';
      addParts(item,[rate]);
      item.append(caption);
    }else{
      item.className='detail';
      const value=document.createElement('div');
      if(label==='总活跃天数')value.id='days';
      addParts(value,parts);
      item.append(caption,value);
      if(bar!=null){
        item.style.setProperty('--value',100*bar+'%');
        const progress=document.createElement('i');
        progress.setAttribute('aria-hidden','true');
        item.append(progress);
      }
    }
    pair.append(item);
  }
}
for(const [index,section] of Object.entries(metrics))renderMetrics(pages[index],section);
function stagger(selector, offset, increment){
  $$(selector).forEach((el,i)=>el.style.setProperty('--delay',(offset+i*increment)+'s'));
}
stagger('.glyph',.09,.11);
stagger('.intro > *',0,.16);
stagger('dl div',.36,.086);
const progress = [], stops = [];
pages.forEach((page,i)=>{
  const shutter=document.createElement('div');
  shutter.className='shutter';
  page.before(shutter);
  shutter.append(page);
  page.setAttribute('aria-label',page.dataset.name);
  stagger('.'+page.classList[1]+' article > *',.18,.105);
  const label = page.querySelector('.eyebrow');
  if(label) label.textContent=pad(i+1)+' / '+page.dataset.name;
  const marker = document.createElement('button');
  marker.title = marker.ariaLabel = pad(i+1)+' '+page.dataset.name;
  marker.onclick = () => go(i);
  $('nav').append(marker);
  progress.push(marker);
  const stop = document.createElement('button');
  stop.setAttribute('aria-label',pad(i+1)+' '+page.dataset.name);
  stop.onclick = () => { map.close(); go(i); };
  $('#stops').append(stop);
  stops.push(stop);
});

for(const [name, rows] of Object.entries(storyDetails(data))){
  const heading=document.createElement('h3');
  heading.textContent=name;
  $('#values').append(heading);
  for(const [label,content] of Object.entries(rows)){
    const row=document.createElement('div');
    const item=document.createElement('span'), val=document.createElement('b');
    item.textContent=label;
    val.textContent=content;
    row.append(item,val);
    $('#values').append(row);
  }
}

$('#dismiss').onclick=()=>map.close();
$('#stats').onclick=()=>{sheet.showModal();sheet.scrollTop=0};
$('#closeSheet').onclick=()=>sheet.close();
for(const dialog of [map,sheet,studio]) dialog.addEventListener('click', e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) dialog.close();
});

let current=0, moving=false, countFrame;
function countUp(items){
  if(!items.length)return;
  let start=performance.now()+pageTurn.textDelay,last=-Infinity;
  function update(now){
    // 转屏可能提前结束翻页，此时直接开始计数。
    if(!moving&&now<start)start=now;
    const t=motion.matches ? 1 : Math.min(1,(now-start)/1050);
    if(t<1)countFrame=requestAnimationFrame(update);
    // 与正文一起显现，翻页期间最多每秒更新约 30 次。
    if(t<=0||(moving&&t<1&&now-last<32))return;
    last=now;
    for(const [el,v] of items){
      const n=v*(1-(1-t)**2);
      const text=format(Number.isInteger(+v)?Math.round(n):n);
      if(el.textContent!==text)el.textContent=text;
    }
  }
  update(performance.now());
}
function sync(){
  $('footer').classList.toggle('ending',current===pages.length-1);
  $('#stats').hidden=current===pages.length-1;
  $('#number').textContent=pad(current+1);
  $('#back').disabled=current===0;
  $('#next').disabled=current===pages.length-1;
  progress.forEach((btn,i)=>{
    btn.classList.toggle('done',i<current);
    for(const target of [btn,stops[i]]){
      if(i===current)target.setAttribute('aria-current','step');
      else target.removeAttribute('aria-current');
    }
  });
}
sync();
// 场景在一条折返向上的路线上展开，手势翻页始终跟随滑动方向。
const directions=[[0,1],[1,0],[0,1],[-1,0],[0,1],[1,0],[0,1]];
function go(to,vector){
  if(moving||to===current||!pages[to]||sheet.open||studio.open||reveal.open||map.open) return;
  const before=pages[current], after=pages[to];
  const dir = Math.sign(to-current);
  const [x,y]=vector || directions[Math.max(current,to)].map(n=>dir*n);
  // 快速翻页时停止上一页的计数。
  cancelAnimationFrame(countFrame);
  const counts=Array.from(after.querySelectorAll('[data-count]')).map(el=>[el,Number(el.dataset.count)]);
  for(const [el] of counts)el.textContent='0';
  moving=true;
  before.classList.add('exiting');
  before.inert=true;
  current=to;
  after.inert=false;
  after.classList.add('active');
  sync();
  countUp(counts);
  const done=()=>{
    before.classList.remove('active','exiting');
    moving=false;
    document.body.classList.remove('turning');
    if(!motion.matches)draw(performance.now());
    pageTurn.prepare(vector);
    $('#announcer').textContent='第 '+(to+1)+' 页，'+after.dataset.name;
  };
  if(motion.matches){done();return}
  cancelAnimationFrame(frame);
  document.body.classList.add('turning');
  pageTurn.start(before,after,x,y,done);
}
$('#start').onclick=$('#next').onclick=()=>go(current+1);
$('#back').onclick=()=>go(current-1);
$('#restart').onclick=()=>go(0,[0,-1]);
window.addEventListener('keydown',e=>{
  if(map.open||sheet.open||studio.open||reveal.open||e.metaKey||e.ctrlKey||e.altKey) return;
  const key=e.key;
  if(key===' '&&e.target.closest('button'))return;
  if(['ArrowLeft','ArrowUp','PageUp'].includes(key))go(current-1);
  else if(['ArrowRight','ArrowDown','PageDown',' '].includes(key))go(current+1);
  else if(key==='Home')go(0);
  else if(key==='End')go(pages.length-1);
  else return;
  e.preventDefault();
});
let wheelTotal=0, lastWheel=0, locked=false;
window.addEventListener('wheel',e=>{
  if(e.ctrlKey||map.open||sheet.open||studio.open||reveal.open)return;
  const now=performance.now();
  if(now-lastWheel>160){wheelTotal=0;locked=false}
  lastWheel=now;
  if(locked||moving)return;
  wheelTotal+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?40:1);
  if(Math.abs(wheelTotal)>=32){go(current+Math.sign(wheelTotal));locked=true}
},{passive:true});
let finger=null;
window.addEventListener('touchstart', e=>{
  finger=e.touches.length===1&&!map.open&&!sheet.open&&!studio.open&&!reveal.open&&!e.target.closest('button,a')?e.touches[0]:null;
},{passive:true});
window.addEventListener('touchend',e=>{
  if(!finger)return;
  const dx=finger.clientX-e.changedTouches[0].clientX,dy=finger.clientY-e.changedTouches[0].clientY;
  finger=null;
  const horizontal=Math.abs(dx)>Math.abs(dy);
  const delta=horizontal?dx:dy;
  if(Math.abs(delta)<36)return;
  const dir=Math.sign(delta);
  go(current+dir,horizontal?[dir,0]:[0,dir]);
},{passive:true});
window.addEventListener('touchcancel',()=>finger=null);
window.addEventListener('pointermove',e=>{
  if(moving||motion.matches||e.pointerType!=='mouse')return;
  const img=pages[current].querySelector('img');
  img.style.setProperty('--mx',(0.5-e.clientX/innerWidth)*13+'px');
  img.style.setProperty('--my',(0.5-e.clientY/innerHeight)*9+'px');
});

// 校园里的花瓣、落叶、浮尘与星光共用一张画布。
const air=$('#air'), ctx=air.getContext('2d');
let width,height,frame,lastTime=0,artBounds=[];
const motes=Array.from({length:76},()=>({
  x:Math.random(),y:Math.random(),speed:.55+Math.random(),phase:Math.random()*6.28,size:.4+Math.random()
}));
function resize(){
  if(moving&&(width!==air.clientWidth||height!==air.clientHeight))pageTurn.finish();
  const ratio=Math.min(window.devicePixelRatio||1,1.5);
  width=air.clientWidth;height=air.clientHeight;
  pageTurn.prepare();
  air.width=width*ratio;air.height=height*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  // 让花瓣、尘埃和星光随各页的插画移动，避开竖屏的信息区。
  artBounds=pages.map(page=>{
    const img=page.querySelector('.scene img');
    return {top:img.offsetTop,height:img.offsetHeight};
  });
}
function glint(x,y,r,brush=ctx){
  brush.beginPath();
  brush.moveTo(x-r,y);
  for(const [sx,sy,ex,ey] of [[-.1,-.1,0,-1.4],[.1,-.1,1,0],[.1,.1,0,1.4],[-.1,.1,-1,0]]){
    brush.quadraticCurveTo(x+r*sx,y+r*sy,x+r*ex,y+r*ey);
  }
  brush.fill();
}
function draw(now){
  frame=requestAnimationFrame(draw);
  if(now-lastTime<32||map.open||sheet.open||studio.open||reveal.open)return;
  lastTime=now;
  const t=now*.001;
  const vertical=width<=height*.9;
  const size=Math.min(1.4,Math.max(.72,width/1300));
  ctx.clearRect(0,0,width,height);
  ctx.save();
  const lake=current===0,night=current===6,fire=current===5||current===2;
  const bounds=artBounds[current];
  const total=lake||night?76:vertical?21:36;
  for(let i=0;i<total;i++){
    const m=motes[i],a=t*m.speed+m.phase;
    const alpha=.5+.5*Math.sin(2*a);
    const r=m.size*size;
    ctx.fillStyle=current===2?'#fff9d5':fire?'#ffdc65':'#fffde7';
    ctx.globalAlpha=alpha*(fire?.58:.82);
    if(lake||night){
      const x=width*m.x;
      const y=bounds.top+bounds.height*(lake ? (vertical?.69:.726)+m.y*(vertical?.09:.115) : m.y*.53);
      if(alpha>.72 && (night||m.x<.57))glint(x,y,r*6*(alpha-.72)*3);
    }else{
      const x=width*((m.x+t*m.speed*(fire?.003:.023))%1)+Math.sin(a)*12;
      const drift=(m.y+1+(current===3||current===1?1:-1)*(t*m.speed*.023%1))%1;
      const y=bounds.top+bounds.height*(.12+drift*.82)+Math.cos(a)*12;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(.56*Math.sin(a)-.62);
      if(fire||current===4){
        ctx.shadowBlur=10;ctx.shadowColor='#ffb22a';
        ctx.beginPath();ctx.arc(0,0,r*2,0,Math.PI*2);ctx.fill();
      }else if(current===3){
        ctx.fillStyle=i%2?'#ffe15f':'#ffb53f';
        ctx.rotate(a);ctx.scale(r*.65,r*.65*Math.cos(a));
        ctx.beginPath();ctx.moveTo(0,5);
        ctx.lineTo(-9,-5);ctx.quadraticCurveTo(-4,-12,0,-7);
        ctx.quadraticCurveTo(6,-12,10,-5);ctx.closePath();ctx.fill();
        ctx.strokeStyle=ctx.fillStyle;ctx.beginPath();ctx.moveTo(0,5);ctx.lineTo(0,11);ctx.stroke();
      }else if(current===1 && i%3===0){
        ctx.fillStyle='#ffd0dc';ctx.rotate(a);
        ctx.beginPath();ctx.ellipse(0,0,r*6,r*3.7,0,0,Math.PI*2);ctx.fill();
      }else if(i%6===0){
        ctx.fillStyle=i%2===0&&i%12===0?'#ffe35e':'#c6ea80';
        ctx.scale(1,Math.sin(a));
        ctx.beginPath();ctx.moveTo(-8*r,0);
        ctx.quadraticCurveTo(0,-6*r,8*r,-2*r);
        ctx.quadraticCurveTo(0,5*r,-8*r,0);
        ctx.fill();
      }else{
        ctx.beginPath();ctx.ellipse(0,0,r*2.9,r*1.05,0,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
  }
  if(night){
    const u=(t%5)/1.2;
    if(u<1){
      ctx.globalAlpha=Math.sin(Math.PI*u);
      const x=width*(.9-.47*u),y=bounds.top+bounds.height*(.06+.31*u);
      const grad=ctx.createLinearGradient(x,y,x+140,y-68);
      grad.addColorStop(0,'white');grad.addColorStop(1,'#ffffff00');
      ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(x,y+1.5);
      ctx.lineTo(x+140,y-68);ctx.lineTo(x,y-1);ctx.fill();
      glint(x,y,5);
    }
  }
  ctx.restore();
}
function animateAir(){
  cancelAnimationFrame(frame);
  resize();
  if(motion.matches)pageTurn.finish();
  else frame=requestAnimationFrame(draw);
}
window.addEventListener('resize',resize);
motion.addEventListener('change',animateAir);
animateAir();

// 轻柔的分解和弦，只在点击后合成，页面不可见时暂停。
const audio=$('#audio');
let player, bus, beat=0, timer, music=false;
const chords=[[50,57,62,66,69,76],[45,52,61,64,69,73],[47,54,59,62,66,73],[43,50,59,62,66,69]];
function note(midi,volume,duration){
  const t=player.currentTime;
  const osc=player.createOscillator(), envelope=player.createGain();
  osc.frequency.value=440*Math.pow(2,(midi-69)/12);
  envelope.gain.setValueAtTime(.0001,t);
  envelope.gain.exponentialRampToValueAtTime(volume,t+.055);
  envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
  osc.connect(envelope).connect(bus);osc.start(t);osc.stop(t+duration);
}
function playBeat(){
  const chord=chords[Math.floor(beat/8)%4],step=beat%8;
  if(!step){note(chord[0],.115,4);note(chord[1],.06,3)}
  const pick=[2,3,4,3,5,4,3,4][step];
  if(step!==7)note(chord[pick],step%2?.035:.068,2.45);
  if(beat%16===4||beat%16===10)note(chord[3]+12,.036,3.2);
  beat++;
}
function sound(){
  clearInterval(timer);
  if(!player) return;
  if(music&&!document.hidden){
    player.resume();
    bus.gain.setTargetAtTime(.58,player.currentTime,.15);
    playBeat();
    timer=setInterval(playBeat,425);
  }else{
    bus.gain.setTargetAtTime(.0001,player.currentTime,.07);
    if(document.hidden)player.suspend();
  }
}
function notify(text){
  $('#notice').textContent=text;
  setTimeout(()=>$('#notice').textContent='',2400);
}
audio.onclick=()=>{
  try{
    if(!player){
      player=new (window.AudioContext||window.webkitAudioContext)();
      bus=player.createGain();bus.gain.value=.0001;
      bus.connect(player.destination);
    }
    music=!music;
    sound();
    audio.setAttribute('aria-pressed',String(music));
    audio.title=audio.ariaLabel=music?'暂停音乐':'播放音乐';
  }catch{notify('当前浏览器无法播放音乐')}
};
document.addEventListener('visibilitychange',sound);

// 浮窗隐藏不会触发 visibilitychange。重复关闭时不可反向开启音乐。
function pauseMusic(){
  if(music)audio.click();
}
window.addEventListener('message',event=>{
  if(event.source===window.parent&&event.data?.type==='canvas-report:modal-closed')pauseMusic();
});
window.addEventListener('pagehide',pauseMusic);
