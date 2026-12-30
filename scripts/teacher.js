'use strict';
const $=selector=>document.querySelector(selector);
illustrate(seasons);
const {天数:daysActive, 常用时段:peak, 最活跃日:busiest}=faculty.夏日足迹;
const two=n=>String(n).padStart(2,'0');
const moments=[];
for(const [id,value] of [['#peak',peak],['#busiest',busiest]]){
  const item=$(id);
  if(!value){item.parentElement.remove();continue}
  item.textContent=value;
  moments.push({label:item.previousElementSibling.textContent,value});
}
const intro=$('#activityIntro');
const hasDays=daysActive!=='';
if(!hasDays){
  $('#summer .days').hidden=true;
  intro.hidden=moments.length>0;
  intro.textContent='暂无可展示的活跃记录。';
}
$('#summer dl').hidden=!moments.length;
// 只读取当前教师的年度统计。缺项时让下一条可用的教学记录占据主位。
const teaching=[
  {value:faculty.秋日课堂.课程,label:'讲授课程',verb:'讲授了',unit:'门',noun:'课程'},
  {value:faculty.秋日课堂.作业,label:'布置作业',verb:'布置了',unit:'项',noun:'作业'},
  {value:faculty.秋日课堂.教学文件,label:'访问教学文件',verb:'访问了',unit:'份',noun:'教学文件'}
].filter(({value})=>value!=null&&value!==''&&Number.isSafeInteger(+value)&&+value>=0);
const formatCount=new Intl.NumberFormat('zh-CN').format;
const teachingList=$('#teaching dl');
teaching.forEach(({value,label,verb,unit,noun},i)=>{
  let number;
  if(!i){
    $('#teachingIntro').textContent='这一年，您在 Canvas 上'+verb;
    const lead=$('#teaching .days');
    lead.hidden=false;
    number=lead.querySelector('strong');
    // 缺少课程数时，较大的文件数也可能升到第一行。
    const digits=formatCount(value).length;
    if(digits>4)number.style.fontSize=Math.min(8.6,31/digits)+'em';
    lead.querySelector('span').textContent=unit+noun;
  }else{
    const item=document.createElement('div');
    const name=document.createElement('dt'),stat=document.createElement('dd');
    number=document.createElement('strong');
    const suffix=document.createElement('span');
    name.textContent=label;
    suffix.textContent=unit;
    stat.append(number,suffix);
    item.append(name,stat);
    teachingList.append(item);
    teachingList.hidden=false;
  }
  number.dataset.count=value;
  number.textContent=formatCount(value);
});
const studio=$('#studio'),full=$('#full'),poster=$('#poster');
const pages=Array.from(document.querySelectorAll('.season'));
const tabs=Array.from(document.querySelectorAll('#seasons button'));
const scenes=pages.map(page=>page.querySelector('.scenery'));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const landscape=matchMedia('(orientation: landscape)');
let current=0,previewIndex=0;
$('#days').textContent=daysActive;
if(hasDays)$('#days').dataset.count=daysActive;
const choices=Array.from(document.querySelectorAll('#posterPages button'));
const checks=Array.from(document.querySelectorAll('#posterPages input'));
const save=$('#save');
const titles=pages.map(page=>page.querySelector('h1 strong,h2').textContent);
const coverNote=$('.invitation p').textContent,reflection=$('#reflection').textContent;
const wishes=Array.from($('#wishes').childNodes).filter(node=>node.nodeType===3).map(node=>node.textContent);
const descriptions=[
  coverNote,
  [hasDays?'活跃天数 '+daysActive+' 天':'',...moments.map(({label,value})=>label+' '+value)]
    .filter(Boolean).join('，')||intro.textContent,
  teaching.map(({label,value,unit})=>label+' '+formatCount(value)+' '+unit).join('，')||$('#teachingIntro').textContent,
  reflection+wishes.join('')
];
const palettes=[
  {ink:'#462f3c',accent:'#a6374f',soft:'#fff8ee'},
  {ink:'#fffff1',accent:'#ffe69b',soft:'#073a30'},
  {ink:'#522815',accent:'#96361f',soft:'#ffe4ca'},
  {ink:'#f9faff',accent:'#ffe0a2',soft:'#0b1d44'}
];
const fontStack='Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
async function renderPoster(index,wide=landscape.matches,onThumbnail){
  const page=document.createElement('canvas');
  page.width=wide?1536:1024;page.height=wide?1024:1536;
  const {width,height}=page;
  const c=page.getContext('2d');
  const {ink,accent,soft}=palettes[index];
  const text=(value,x,y,size,colour=ink,weight=500,face=fontStack)=>{
    c.font=weight+' '+size+'px '+face;
    c.fillStyle=colour;
    c.fillText(value,x,y);
    return c.measureText(value).width;
  };
  c.drawImage(scenes[index],0,0,width,height);
  // 横向文字区靠左，竖向文字区在上方。让插画在文字边缘自然淡出。
  const haze=wide?c.createLinearGradient(0,0,1010,0):c.createLinearGradient(0,100,860,660);
  if(wide){
    haze.addColorStop(0,soft+'d6');
    haze.addColorStop(.52,soft+(index===2?'ca':'99'));
    haze.addColorStop(.69,soft+'76');
  }else{
    haze.addColorStop(0,soft+(index===1?'cf':'66'));
    haze.addColorStop(.62,soft+(index===1?'98':'26'));
  }
  haze.addColorStop(1,soft+'00');
  c.fillStyle=haze;c.fillRect(0,0,width,height);
  if(!wide){
    c.save();
    c.translate(495,index===1||index===2?620:508);
    c.scale(2.9,1.45);
    const mist=c.createRadialGradient(0,0,58,0,0,260);
    mist.addColorStop(0,soft+'bc');
    mist.addColorStop(.52,soft+'93');
    mist.addColorStop(1,soft+'00');
    c.fillStyle=mist;c.fillRect(-260,-260,520,520);
    c.restore();
  }
  const shade=c.createLinearGradient(0,height-(wide?260:346),0,height);
  shade.addColorStop(0,'#0d1c2400');shade.addColorStop(1,'#0d1c24d9');
  c.fillStyle=shade;c.fillRect(0,0,width,height);
  c.save();
  if(wide){
    c.translate(20,15);
    c.scale(.84,.84);
  }
  c.drawImage($('#logo'),78,57,49,49);
  const end=140+text('Canvas@SJTU',140,94,35,ink,700);
  c.fillStyle=ink;c.fillRect(end+25,66,2,31);
  text(index?'2026 年度教学足迹':'年度教学足迹',end+51,93,29,ink,600);
  if(index===0){
    const yearWidth=text('2026',80,wide?268:226,74,accent,700,'Georgia,serif');
    c.drawImage($('#crest'),98+yearWidth,wide?203:161,78,78);
    text($('#title span').textContent,76,wide?414:350,90,ink,400,'TeacherBrush');
  }
  c.save();
  const titleY=(wide?323:278)+(index===0?278:0);
  c.translate(66,titleY);c.rotate(-.045);
  if(!index)c.scale(1.32,1.32);
  text(titles[index],0,0,125,accent,400,'TeacherBrush');
  c.fillStyle=accent;c.globalAlpha=.74;
  c.fill(new Path2D('M15 26 Q184 -2 478 18 L497 23 Q229 11 30 31Z M120 33 Q290 10 490 27 Q335 18 120 36'));
  c.restore();
  if(wide)c.translate(0,75);
  if(index===0){
    text(coverNote,82,710,46,ink,500);
  }else if(index===3){
    text(reflection,80,430,42);
    text(wishes[0],76,580,69,accent,400,'TeacherBrush');
    text(wishes[1],80,684,44);
  }else{
    // 与阅读页保持同一主指标，始终读取原值，避免截到计数动画中间的一帧。
    const summer=index===1;
    const lead=summer?(hasDays?{value:daysActive,unit:'天',noun:''}:null):teaching[0];
    const entries=summer?moments:teaching.slice(1);
    const caption=summer?intro:$('#teachingIntro');
    if(!caption.hidden)text(caption.textContent,80,394,36);
    if(lead){
      const digits=formatCount(lead.value);
      const size=Math.min(154,825/digits.length);
      const w=text(digits,74,560,size,accent,700,'Georgia,serif');
      text(lead.unit+lead.noun,94+w,551,49,ink,600);
    }
    const y=lead?655:394;
    entries.forEach(({label,value,unit},i)=>{
      const x=80+416*i;
      text(label,x,y,34);
      if(summer)text(value,x-2,y+80,i?(wide?45:48):54,ink,700);
      else{
        const digits=formatCount(value);
        const w=text(digits,x-2,y+88,Math.min(80,450/digits.length),accent,700,'Georgia,serif');
        text(unit,x+w+12,y+86,36,ink,600);
      }
    });
    if(entries.length===2){
      c.fillStyle=ink;c.globalAlpha=.36;c.fillRect(448,y-29,2,123);
    }
  }
  c.restore();
  text(choices[index].textContent,76,height-118,43,'#fff6dc',600);
  const lineStart=102+text('上海交通大学教育技术中心',78,height-56,26,'#fffbee');
  c.fillStyle='#fffbee99';c.fillRect(lineStart,height-67,width-285-lineStart,2);
  text(two(index+1)+'   /   04',width-245,height-54,32,'#fffbee',600,'Georgia,serif');
  if(onThumbnail){
    const small=document.createElement('canvas');
    small.width=width/6;small.height=height/6;
    small.getContext('2d').drawImage(page,0,0,small.width,small.height);
    onThumbnail(small.toDataURL('image/jpeg',.86));
    small.width=small.height=1;
  }
  // 同一张海报在缩略图、放大和下载之间共用 Blob，避免手机保留多份长字符串。
  try{
    const blob=await new Promise(resolve=>page.toBlob(resolve,'image/jpeg',.95));
    if(!blob)throw Error('图片编码失败');
    return blob;
  }finally{page.width=page.height=1}
}

function setAmbience(){
  const index=current,wide=landscape.matches;
  const layer=pages[index].querySelector('.ambience');
  for(const node of document.querySelectorAll('.ambience'))node.replaceChildren();
  if(reduced.matches||studio.open)return;
  const effect=['petals','water','ginkgo','windows'][index];
  layer.className='ambience '+effect;
  const items=document.createDocumentFragment();
  const between=(min,max)=>min+Math.random()*(max-min);
  function add(x,y,width,duration){
    const node=document.createElement('i');
    node.style.cssText='left:'+x+'%;top:'+y+'%;width:'+width+
      '%;animation-duration:'+duration+'s;animation-delay:-'+between(0,duration)+'s';
    items.append(node);
    return node;
  }
  if(effect==='water'){
    for(let i=0;i<18;i++){
      const x=wide?between(76,96):between(57,94);
      const y=wide?between(60.5,64+(x-76)*.5):between(62,65+(x-57)*.18);
      add(x,y,between(.45,2.4),between(2,4));
    }
  }else if(effect==='windows'){
    const lights=wide?[[64,40],[69,40],[78,40],[87,40],[50,57],[74,78]] :
                      [[42,49],[55,49],[67,49],[80,49],[14,68],[64,88]];
    for(const [x,y] of lights)add(x,y,wide?10:16,between(5,9));
    for(let i=0;i<64;i++){
      const near=i%4===0;
      const snow=add(between(0,105),-4,near?between(.5,.94):between(.15,.42),near?between(5,8):between(8,15));
      snow.className='snow';
      snow.style.setProperty('--drift',between(-16,12)+'vmin');
    }
  }else{
    for(let i=0;i<14;i++){
      const node=add(between(wide?53:31,100),between(0,50),
                     (index===0?1:1.25)*between(.5,1.35)*(wide?1:1.8),between(8,16));
      node.style.setProperty('--drift',between(-16,6)+'vmin');
    }
  }
  layer.replaceChildren(items);
}

let counter;
function go(index){
  if(index<0||index>=pages.length||index===current||studio.open)return;
  const previous=pages[current];
  cancelAnimationFrame(counter);
  previous.inert=true;
  previous.classList.remove('current');
  tabs[current].removeAttribute('aria-current');
  current=index;
  document.body.dataset.season=['spring','summer','autumn','winter'][current];
  const page=pages[current];
  page.inert=false;
  page.classList.add('current');
  tabs[current].setAttribute('aria-current','step');
  $('#number').textContent=two(current+1);
  $('#prev').disabled=!current;
  $('#next').disabled=current===pages.length-1;
  document.body.style.setProperty('--progress',(current+1)*25+'%');
  setAmbience();
  const counts=Array.from(page.querySelectorAll('[data-count]'));
  if(!reduced.matches&&counts.length){
    for(const el of counts)el.textContent='0';
    const start=performance.now()+300;
    const roll=now=>{
      if(current!==index)return;
      const t=Math.min(1,Math.max(0,(now-start)/850));
      for(const el of counts)el.textContent=formatCount(Math.round(+el.dataset.count*(1-(1-t)**3)));
      if(t<1)counter=requestAnimationFrame(roll);
    };
    counter=requestAnimationFrame(roll);
  }else for(const el of counts)el.textContent=formatCount(el.dataset.count);
}
tabs.forEach((button,i)=>button.onclick=()=>go(i));
$('#unlock').onclick=()=>go(1);
$('#prev').onclick=()=>go(current-1);
$('#next').onclick=()=>go(current+1);
let touch,wheelTime=0;
const main=$('main');
main.addEventListener('touchstart',event=>{
  touch=!studio.open&&event.touches.length===1?event.touches[0]:null;
},{passive:true});
main.addEventListener('touchcancel',()=>{touch=null});
main.addEventListener('touchend',event=>{
  if(!touch||studio.open)return;
  const end=event.changedTouches[0],dx=touch.clientX-end.clientX,dy=touch.clientY-end.clientY;
  touch=null;
  const delta=Math.abs(dx)>Math.abs(dy)?dx:dy;
  if(Math.abs(delta)>42)go(current+Math.sign(delta));
},{passive:true});
main.addEventListener('wheel',event=>{
  if(event.ctrlKey||studio.open)return;
  const delta=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY;
  if(Math.abs(delta)<8||Date.now()-wheelTime<880)return;
  wheelTime=Date.now();
  go(current+Math.sign(delta));
},{passive:true});

// 预览和勾选彼此独立，转屏时只重绘图片。
let revision=0,files=[];
function showPreview(index){
  previewIndex=index;
  choices.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));
  const file=files[index];
  if(!file||studio.getAttribute('aria-busy')==='true')return;
  $('#wash').src=scenes[index].currentSrc;
  poster.alt=titles[index]+'，'+descriptions[index];
  poster.src=file.url;
  if(full.open){
    const image=full.querySelector('img');
    image.alt=poster.alt;image.src=file.url;
  }
}
function updateSelection(){
  const count=checks.filter(input=>input.checked).length;
  $('#total').textContent='已选 '+count+' / '+checks.length+' 张';
  $('#selectAll').textContent=count===checks.length?'取消全选':'全选';
  $('#save span').textContent=count>1?'打包保存 '+count+' 张图片':'保存所选图片';
  save.disabled=!count||studio.hasAttribute('aria-busy')||files.length!==checks.length;
}
async function prepareChoices(){
  const version=++revision,wide=landscape.matches;
  const stale=()=>version!==revision||wide!==landscape.matches;
  studio.setAttribute('aria-busy','true');
  save.disabled=true;
  $('#notice').textContent='';
  try{
    await Promise.all([document.fonts.load('125px TeacherBrush',titles.join('')),$('#logo').decode(),$('#crest').decode()]);
    // 依次释放高清画布，等四张缩略图都准备好再显示。
    for(let i=0;i<pages.length;i++){
      if(stale())return;
      const old=files[i];
      if(old&&old.wide===wide)continue;
      await scenes[i].decode();
      if(stale())return;
      let thumbnail;
      const blob=await renderPoster(i,wide,src=>thumbnail=src);
      const bytes=new Uint8Array(await blob.arrayBuffer());
      if(stale())return;
      if(old)URL.revokeObjectURL(old.url);
      const name='2026-年度教学足迹-'+two(i+1)+'-'+titles[i]+(wide?'-横版':'-竖版')+'.jpg';
      files[i]={wide,name,bytes,thumbnail,url:URL.createObjectURL(blob)};
    }
    await Promise.all(choices.map((button,i)=>{
      const img=button.querySelector('img');
      if(img.src!==files[i].thumbnail)img.src=files[i].thumbnail;
      return img.decode();
    }));
    if(stale())return;
    studio.removeAttribute('aria-busy');
    updateSelection();
    showPreview(previewIndex);
    if(!studio.open){
      await poster.decode();
      if(stale())return;
      studio.showModal();
      setAmbience();
      choices[previewIndex].focus({preventScroll:true});
    }
  }catch(error){
    if(stale())return;
    $('#notice').textContent='海报未能加载，请重试';
    if(studio.open)studio.close();
    console.error(error);
  }finally{
    if(version===revision)$('#openSave').disabled=false;
  }
}
choices.forEach((button,i)=>button.onclick=()=>showPreview(i));
checks.forEach((input,i)=>input.onchange=()=>{
  if(input.checked)showPreview(i);
  updateSelection();
});
$('#selectAll').onclick=()=>{
  const select=checks.some(input=>!input.checked);
  checks.forEach(input=>input.checked=select);
  updateSelection();
};
$('#openSave').onclick=()=>{
  $('#openSave').disabled=true;
  prepareChoices();
};
save.onclick=()=>{
  const chosen=files.filter((file,i)=>checks[i].checked);
  if(!chosen.length||save.disabled)return;
  const link=document.createElement('a');
  if(chosen.length===1){
    link.href=chosen[0].url;
    link.download=chosen[0].name;
  }else{
    const url=URL.createObjectURL(archive(chosen));
    link.href=url;
    link.download='2026-年度教学足迹-'+chosen.length+'张'+(chosen[0].wide?'-横版':'-竖版')+'.zip';
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  document.body.append(link);link.click();link.remove();
};
$('#return').onclick=()=>studio.close();
studio.addEventListener('close',()=>{
  revision++;
  files.forEach(file=>URL.revokeObjectURL(file.url));
  files=[];
  studio.removeAttribute('aria-busy');
  $('#openSave').disabled=false;
  poster.removeAttribute('src');
  $('#wash').removeAttribute('src');
  save.disabled=true;
  setAmbience();
  $('#openSave').focus({preventScroll:true});
});
$('#inspect').onclick=()=>{
  const img=full.querySelector('img');
  img.alt=poster.alt;img.src=poster.src;
  full.showModal();
};
full.onclick=()=>full.close();
full.onclose=()=>full.querySelector('img').removeAttribute('src');
document.addEventListener('keydown',event=>{
  if(full.open||event.altKey||event.metaKey||event.ctrlKey)return;
  const step={ArrowLeft:-1,ArrowUp:-1,PageUp:-1,ArrowRight:1,ArrowDown:1,PageDown:1}[event.key];
  if(!step){
    if(event.key==='Escape'&&!studio.open)go(current-1);
    return;
  }
  event.preventDefault();
  if(!studio.open)go(current+step);
  else{
    showPreview((previewIndex+step+choices.length)%choices.length);
    choices[previewIndex].focus({preventScroll:true});
  }
});
function onChange(query,handler){
  if(query.addEventListener)query.addEventListener('change',handler);
  else query.addListener(handler);
}
onChange(landscape,()=>requestAnimationFrame(()=>{
  if(studio.open||$('#openSave').disabled)prepareChoices();
  else setAmbience();
}));
onChange(reduced,setAmbience);
setAmbience();
