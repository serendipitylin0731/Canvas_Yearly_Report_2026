// 纪念卡可以复用，每次打开都从完整的包装开始。
const stage=$('.stage'), prize=$('#prizeImg'), packStatus=$('#packStatus');
const unlockButton=$('#unlock'), skipPack=$('#skipPack'), packActions=$('#packActions');
const tear=$('#tear'),saveButton=$('#save');
let showing=0, entrance=null, drag=null, torn=0, direction=0, tearFrame;
for(let i=0;i<38;i++){
  const star=document.createElement('i'), angle=i*2.4, radius=59+(i%5)*6;
  star.style.cssText='--x:'+Math.cos(angle)*radius+'cqw;--y:'+Math.sin(angle)*radius*1.31+'cqw;--size:'+(2+i%6)+'cqw;--wait:'+(.61+(i%9)*.05)+'s;--color:'+['#fffacd','#ffda47','#ffffff','#88eaff'][i%4];
  $('.burst').append(star);
}
function setTorn(value){
  torn=value;
  stage.toggleAttribute('data-from-right',direction<0);
  stage.style.setProperty('--torn',value*100+'%');
  stage.style.setProperty('--lift',Math.sqrt(value)*10+'deg');
  stage.style.setProperty('--light',value);
  tear.setAttribute('aria-valuenow',Math.round(value*100));
}
function releaseGrip(){
  if(!drag)return;
  const {id}=drag;
  drag=null;
  if(tear.hasPointerCapture(id))tear.releasePointerCapture(id);
  if(torn>0)packStatus.textContent=direction<0?'沿虚线继续向左撕开':'沿虚线继续向右撕开';
}
function resetPack(){
  releaseGrip();
  saveButton.removeAttribute('aria-busy');
  cancelAnimationFrame(tearFrame);
  entrance?.cancel();
  entrance=null;
  stage.className='stage';
  direction=0;
  setTorn(0);
  packActions.hidden=skipPack.hidden=tear.hidden=true;
}
function presentCard(){
  if(!reveal.open||!stage.classList.contains('opening'))return;
  stage.className='stage opened';
  packStatus.textContent=profile.code==='UUUU'?profile.name:profile.code+' · '+profile.name;
  skipPack.hidden=true;
  packActions.hidden=false;
  saveButton.focus({preventScroll:true});
}
function finishTear(){
  if(!stage.classList.contains('sealed'))return;
  releaseGrip();
  tear.hidden=true;
  stage.className='stage peeling';
  packStatus.textContent='正在抽出你的年度形象…';
  // 只在撕到末端时带走余下的窄边，半途松手不会自动完成。
  const from=torn, start=performance.now();
  function peel(now){
    const t=motion.matches?1:Math.min(1,Math.max(0,(now-start)/(from?125:420)));
    setTorn(1-(1-from)*(1-t)**2);
    if(t<1){tearFrame=requestAnimationFrame(peel);return}
    stage.className='stage opening';
    if(motion.matches){presentCard();return}
    skipPack.hidden=false;
    skipPack.focus({preventScroll:true});
  }
  peel(start);
}
function advanceTear(value,atEdge=false){
  if(value<=torn)return;
  setTorn(Math.min(1,value));
  if(torn>=.88||(atEdge&&torn>=.8))finishTear();
}
tear.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||drag||!stage.classList.contains('sealed'))return;
  // 整条封口都能接续。只累计本次实际划过的距离，按下时撕口不跳动。
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:torn,box:tear.getBoundingClientRect()};
  tear.setPointerCapture(e.pointerId);
});
function followSeal(e){
  if(!drag||drag.id!==e.pointerId)return;
  const {x,y,from,box}=drag;
  const dx=e.clientX-x,dy=Math.abs(e.clientY-y);
  if(e.clientY<box.top-12||e.clientY>box.bottom+12){releaseGrip();return}
  if(Math.abs(dx)<7||Math.abs(dx)<dy)return;
  if(!direction)direction=Math.sign(dx);
  const remaining=direction>0?box.right-e.clientX:e.clientX-box.left;
  advanceTear(from+direction*dx/box.width,remaining<box.width*.08);
}
tear.addEventListener('pointermove',followSeal);
tear.addEventListener('pointerup',e=>{
  followSeal(e);
  if(drag?.id===e.pointerId)releaseGrip();
});
for(const type of ['pointercancel','lostpointercapture']){
  tear.addEventListener(type,e=>{if(drag?.id===e.pointerId)releaseGrip()});
}
window.addEventListener('resize',releaseGrip);
tear.addEventListener('keydown',e=>{
  if(drag||!stage.classList.contains('sealed'))return;
  if(e.key==='Enter'||e.key===' '||e.key==='End'){
    e.preventDefault();
    finishTear();
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    const step=e.key==='ArrowRight'?1:-1;
    if(!direction)direction=step;
    if(step===direction)advanceTear(torn+.1);
  }
});

function liftPack(origin){
  if(motion.matches)return null;
  // 封口、袋身和背衬一起从按钮中心升起，横屏下拆袋区域会偏左。
  const box=stage.getBoundingClientRect();
  const dx=origin.left+origin.width/2-box.left-box.width/2;
  const dy=origin.top+origin.height/2-box.top-box.height/2;
  return stage.animate([
    {opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.16) rotate(-7deg)',easing:'cubic-bezier(.28,.12,.25,1)'},
    {opacity:1,transform:'translate(0,-2.5%) scale(1.025) rotate(1.2deg)',offset:.76,easing:'ease-in-out'},
    {opacity:1,transform:'translate(0,0) scale(1) rotate(0)'}
  ],{duration:720});
}
async function openPack(event){
  const token=++showing;
  const origin=event.currentTarget.getBoundingClientRect();
  resetPack();
  packStatus.textContent='正在准备纪念卡…';
  if(!reveal.open){
    reveal.showModal();
    unlockButton.setAttribute('aria-expanded','true');
  }
  stage.classList.add('arriving');
  entrance=liftPack(origin);
  const landed=entrance?.finished.catch(()=>{});
  try{
    await ensureCard();
    if(token!==showing||!reveal.open)return;
    if(prize.src!==files[0].url)prize.src=files[0].url;
    await Promise.all([prize.decode(),landed]);
    if(token!==showing||!reveal.open)return;
    stage.className='stage sealed';
    packStatus.textContent='沿着虚线滑动，撕开封口';
    tear.hidden=false;
    tear.focus({preventScroll:true});
    // 纪念袋就位后再准备其余海报，预生成失败时点击保存可重试。
    prepareStudio().catch(error=>console.warn('海报预生成失败',error));
  }catch{
    if(token===showing&&reveal.open){
      packStatus.textContent='纪念卡准备失败，请关闭后重试';
    }
  }
}
saveButton.onclick=async()=>{
  if(studio.open||saveButton.hasAttribute('aria-busy'))return;
  const token=showing;
  saveButton.setAttribute('aria-busy','true');
  const hint=setTimeout(()=>{
    if(token===showing&&reveal.open)packStatus.textContent='正在准备 '+exportPages.length+' 张图片…';
  },150);
  try{
    await prepareStudio();
    // 等待期间关闭或重新拆袋时，旧请求不能再打开保存窗口。
    if(token!==showing||!reveal.open)return;
    packStatus.textContent=profile.code==='UUUU'?profile.name:profile.code+' · '+profile.name;
    studio.showModal();
    studio.scrollTop=0;
  }catch(error){
    if(token===showing&&reveal.open)packStatus.textContent='图片准备失败，请再次点击保存海报';
    console.error(error);
  }finally{
    clearTimeout(hint);
    if(token===showing)saveButton.removeAttribute('aria-busy');
  }
};
stage.addEventListener('animationend',event=>{
  if(event.animationName==='pullCard')presentCard();
});
unlockButton.onclick=$('#againPack').onclick=openPack;
skipPack.onclick=presentCard;
$('#closeReveal').onclick=()=>reveal.close();
reveal.addEventListener('close',()=>{
  if(reveal.open)return;
  showing++;
  resetPack();
  unlockButton.setAttribute('aria-expanded','false');
});
motion.addEventListener('change',()=>{
  if(!motion.matches||!reveal.open)return;
  if(stage.classList.contains('arriving'))entrance?.finish();
  if(stage.classList.contains('opening'))presentCard();
});
