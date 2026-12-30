// 以固定的画布排版，横屏与竖屏设备导出的图片尺寸相同。
const figure=$('#figure');
const exportPages = ['年度纪念卡',...pages.map(el=>el.dataset.name)];
const portrait = new Image();
portrait.src=$('.cover source').getAttribute('srcset');
// 导出时只替换标志的不透明部分，保留边缘透明度和其他页面的原色。
function whiteMark(image){
  const layer=document.createElement('canvas');
  layer.width=image.naturalWidth;
  layer.height=image.naturalHeight;
  const ctx=layer.getContext('2d');
  ctx.drawImage(image,0,0);
  ctx.globalCompositeOperation='source-in';
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,layer.width,layer.height);
  return layer;
}
// 直接从与正文相同的显示项排版，避免读取翻页时尚未滚动完的数字。
function drawMetrics(c,section){
  const {text,line,circle}=painter(c);
  const {main,unit,lines,details,insights,share,marks}=section;
  if(main){
    text(main.text,60,534,185,yellow,900,578,'italic');
    text(section.posterUnit||unit,Math.min(578,c.measureText(main.text).width)+107,530,74,'white',800,500);
  }else text(section.title,70,506,115,yellow,850,930,'italic');
  if(section.empty){
    text(emptyPage,74,645,47,'white',500);
    return;
  }
  if(section.bar!==undefined){
    if(lines.length)text(lines.map(partsText).join('，')+'。',74,655,47,'white',500);
    if(section.bar!==null){
      line(74,703,965,'#ffffff60');
      line(74,703,74+891*section.bar,yellow);
    }
  }else if(lines.length===1){
    text(partsText(lines[0]),74,655,47,'white',500);
  }else lines.forEach((parts,i)=>text(partsText(parts),74,619+62*i,45,'white',500));

  const split=share!=null;
  if(split){
    c.fillStyle='#74e2ff';c.fillRect(75,705,900,16);
    c.fillStyle=yellow;c.fillRect(75,705,900*share,16);
  }
  const y=lines.length?791:700;
  details.forEach(({label,parts,bar},i)=>{
    const x=75+458*i;
    if(split)circle(x+11,y-14,10,i?'#74e2ff':yellow);
    text(label,x+(split?37:0),y,38,'white',500);
    text(partsText(parts),x-3,y+116,96,'white',800,details.length===1?880:422,'italic');
    if(bar!=null){
      c.fillStyle='#ffffff55';c.fillRect(x,y+163,380,9);
      c.fillStyle='#a4edce';c.fillRect(x,y+163,380*bar,9);
    }
  });
  const insightY=details.length?y+259:y;
  insights.forEach(([before,v,after],i)=>{
    const baseline=insightY+78*i;
    text(before,75,baseline,42,'white',500);
    const x=91+c.measureText(before).width;
    text(v,x,baseline,52,yellow,750);
    text(after,x+c.measureText(v).width+(after.length>1?14:0),baseline,42,'white',500);
  });
  for(let j=0;j<Math.min(marks||0,30);j++){
    circle(79+30*j,details.length?y+175:y,8,j<+data.足迹.活跃课程?yellow:'#ffffff66');
  }
}
async function drawPage(c,index){
  const {text,brand,line}=painter(c);
  const page=pages[index], scene=index? page.querySelector('.scene img'): portrait;
  await scene.decode();
  const tint=getComputedStyle(page).getPropertyValue('--tint').trim();
  // 导出和浏览共用版式标记，只在绘制插画期间翻转坐标。
  const imageFirst=page.classList.contains('image-first');
  const startY=imageFirst || !index ? 0 : index===2 || index===3 ? 910 : 650;
  const h=imageFirst ? (index===6 ? 1200 : index===1 ? 1110 : 1020) : 1920-startY;
  const w=h*scene.naturalWidth/scene.naturalHeight;
  c.fillStyle=tint;c.fillRect(0,0,1080,1920);
  c.save();
  if(page.classList.contains('mirror')){
    c.translate(1080,0);c.scale(-1,1);
  }
  c.drawImage(scene,(1080-w)*[.5,.86,.78,.80,.48,.77,.78][index],startY,w,h);
  c.restore();
  if(index){
    const edge=imageFirst ? h : startY;
    const sky=c.createLinearGradient(0,edge,0,edge+(imageFirst?-330:490));
    sky.addColorStop(0,tint);sky.addColorStop(1,tint+'00');
    if(index===3||index===5)sky.addColorStop(.50,tint+'b3');
    c.fillStyle=sky;c.fillRect(0,startY,1080,h);
  }
  if(imageFirst||!index){
    const top=c.createLinearGradient(0,0,0,330);
    top.addColorStop(0,'#001536c2');top.addColorStop(1,'#00153600');
    c.fillStyle=top;c.fillRect(0,0,1080,330);
  }
  if(!index){
    const haze=c.createRadialGradient(720,700,0,720,700,500);
    haze.addColorStop(0,'#0546a885');haze.addColorStop(1,'#0546a800');
    c.fillStyle=haze;c.fillRect(0,0,1080,1200);
  }
  const shade=c.createLinearGradient(0,1550,0,1920);
  shade.addColorStop(0,'#00163400');shade.addColorStop(1,'#001634af');
  c.fillStyle=shade;c.fillRect(0,1550,1080,370);
  brand(72,82,'white');
  c.textAlign='right';text((index?'2026   /   ':'')+'年度学习报告',1008,134,37,'white');c.textAlign='left';
  if(!index){
    const svg=$('.lettering').cloneNode(true);
    svg.setAttribute('width','944');svg.setAttribute('height','336');svg.setAttribute('fill','white');
    const image=new Image();
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await image.decode();c.drawImage(image,54,370,944,336);
    text('2026',72,366,102,yellow,900,500,'italic');
    c.drawImage(whiteMark(crest),96+Math.min(500,c.measureText('2026').width),272,110,110);
    text($('.hello').textContent,78,824,52,'white',600);
  }else if(index===6){
    // 结尾保留星空校门，用解锁后的画像替换网页上的操作按钮。
    line(76,1160,152,yellow);
    text(page.querySelector('.eyebrow').textContent,178,1174,40,yellow,650);
    text(page.querySelector('h2').textContent,65,1350,126,yellow,900,940,'italic');
    const codeWidth=drawCode(c,profile.code==='UUUU'?'2026':profile.code,73,1555,455,119,'white',yellow);
    drawRoleName(c,profile.name,73+codeWidth+52,1545,'white',410);
    text(profile.code==='UUUU'?profile.motto.replace('\n',''):profile.traits.map(([,meaning])=>meaning).join('  ·  '),75,1668,40,'#b9dcff',500,925);
    line(75,1742,1005,'#ffffff50',[7,10]);
  }else{
    c.save();
    if(imageFirst)c.translate(0,index===1?760:705);
    text(page.querySelector('.eyebrow').textContent,72,299,41,yellow,650);
    if(index===5){
      text(page.querySelector('h2').textContent,70,438,88,'white',800);
      const rows=$$('.camp dl div');
      if(!rows.length)text($('.camp .no-records').textContent,75,555,47,'white',500);
      rows.forEach((row,i)=>{
        text(row.firstElementChild.textContent,75,550+95*i,34,yellow,600,234);
        text(row.lastElementChild.textContent,341,550+95*i,39,'white',600,672);
        if(i<rows.length-1)line(75,580+95*i,1007,'#ffffff4d',[6,9]);
      });
    }else drawMetrics(c,metrics[index]);
    c.restore();
  }
  const identity=identityLine(data);
  if(identity)text(identity,74,1826,40,'white',650,697);
  c.textAlign='right';text(pad(index+1)+'   /   '+pad(pages.length),1006,1826,39,'white',650);
}

let ready=false,studioJob;
const files=[],thumbs=[],checks=[],previewImage=$('#previewImage');
function showPreview(i){
  thumbs.forEach((el,j)=>{
    if(j===i)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');
  });
  const file=files[i];
  $('#caption').textContent=exportPages[i];
  if(previewImage.src!==file.url)previewImage.src=file.url;
  previewImage.alt=exportPages[i]+(i?'':' · '+cardThemes[savedDesign.color].label)+'预览';
  $('#single').href=file.url;
  $('#single').download=file.name;
}
function selectedFiles(){
  return checks.flatMap((el,i)=>el.checked?[files[i]]:[]);
}
function updateChoice(){
  const n=selectedFiles().length;
  $('#selectAll').textContent=n===checks.length?'取消全选':'全选';
  $('#total').textContent='已选 '+n+' / '+checks.length+' 张';
  $('#export').disabled=!ready||!n;
  $('#export span').textContent=n>1?'打包保存 '+n+' 张图片':'保存所选图片';
  $('#saveNote').textContent=n>1?'ZIP 内每张图片都是独立的 JPG 文件':'每页单独生成一张 JPG 图片';
}
exportPages.forEach((name,i)=>{
  const item=document.createElement('div'),btn=document.createElement('button'),input=document.createElement('input');
  item.className='thumb';
  btn.innerHTML='<img alt="">'+(i?name:'纪念卡');
  btn.setAttribute('aria-label','预览'+name);
  input.type='checkbox';input.setAttribute('aria-label','选择'+name);input.checked=i===0;
  btn.onclick=()=>showPreview(i);
  input.onchange=()=>{if(input.checked)showPreview(i);updateChoice()};
  item.append(btn,input);$('#thumbs').append(item);
  thumbs.push(btn);checks.push(input);
});
$('#selectAll').onclick=()=>{
  const all=checks.every(el=>el.checked);
  checks.forEach(el=>el.checked=!all);
  updateChoice();
};
async function createPoster(i,design){
  const canvas=document.createElement('canvas');
  canvas.width=1080;
  canvas.height=i?1920:1500;
  try{
    const context=canvas.getContext('2d');
    if(i===0)paintDesign(context,design);else await drawPage(context,i-1);
    const jpg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));
    if(!jpg)throw Error('图片编码失败');
    // 缩略图单独缩到原图的 1/4，避免手机同时解码八张全尺寸 JPG。
    const small=document.createElement('canvas');
    small.width=canvas.width/4;small.height=canvas.height/4;
    small.getContext('2d').drawImage(canvas,0,0,small.width,small.height);
    const thumbnail=small.toDataURL('image/jpeg',.88);
    const bytes=new Uint8Array(await jpg.arrayBuffer());
    const suffix=i?'':'-'+cardThemes[design.color].label;
    return {name:'2026-'+pad(i)+'-'+exportPages[i]+suffix+'.jpg',url:URL.createObjectURL(jpg),bytes,thumbnail};
  }finally{canvas.width=canvas.height=1}
}
let cardJob;
function ensureCard(){
  if(!cardJob)cardJob=loadCardArt(figure)
    .then(async()=>{files[0]=await createPoster(0,savedDesign)})
    .catch(error=>{cardJob=null;throw error});
  return cardJob;
}
async function prepareImages(){
  const images=thumbs.map(button=>button.querySelector('img'));
  if(!ready){
    await ensureCard();
    // 逐张释放原图画布，全部完成后才给预览窗口绑定图片。
    for(let i=1;i<exportPages.length;i++)if(!files[i])files[i]=await createPoster(i);
    for(let i=1;i<images.length;i++)images[i].src=files[i].thumbnail;
  }
  // 后台准备海报时也能选色，打开窗口前确认大图和缩略图都是最后选中的版本。
  let card;
  do{
    card=files[0];
    if(images[0].src!==card.thumbnail)images[0].src=card.thumbnail;
    showPreview(0);
    await Promise.all([previewImage,...images].map(image=>image.decode()));
  }while(card!==files[0]);
  ready=true;
  updateChoice();
}
function prepareStudio(){
  // 拆袋预生成和立即点击保存共用一个任务，重复打开时只确认图片已解码。
  if(!studioJob)studioJob=prepareImages().finally(()=>{studioJob=null});
  return studioJob;
}
$('#leaveStudio').onclick=()=>studio.close();
$('#export').onclick=()=>{
  const chosen=selectedFiles();
  if(!chosen.length||!ready)return;
  const link=document.createElement('a');
  if(chosen.length===1){
    link.href=chosen[0].url;link.download=chosen[0].name;
  }else{
    const zipURL=URL.createObjectURL(archive(chosen));
    link.href=zipURL;
    link.download='2026-Canvas年度图片.zip';
    setTimeout(()=>URL.revokeObjectURL(zipURL),60000);
  }
  document.body.append(link);link.click();link.remove();
};
