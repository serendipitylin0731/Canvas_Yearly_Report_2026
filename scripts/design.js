// 背景沿用本份年报的性别版本。裁切框按原图宽、高归一化，避开插画中的人物。
const sceneAt=index=>pages[index].querySelector('.scene img');
const cardScenes=[
  {name:'思源湖',...lakeView},
  {name:'林荫道',img:sceneAt(1),crop:[.20,.06,.42,.93]},
  {name:'中院',img:sceneAt(2),crop:[.46,.005,.253,.56]},
  {name:'银杏路',...autumnView},
  {name:'教学楼',img:sceneAt(4),crop:[.49,.04,.43,.95]},
  {name:'宿舍灯火',img:sceneAt(5),crop:[.55,.02,.44,.97]},
  {name:'星空校门',img:sceneAt(6),crop:[.721,.23,.279,.62]},
  {name:'体育场',img:$('#cardStadium'),crop:[.13,0,.605,1],wide:true}
];
const defaultDesign={color:'blue',scene:0,left:false};
let savedDesign=defaultDesign,draftDesign;
const customizer=$('#customizer'),draftCanvas=$('#cardDraft'),applyDesign=$('#applyDesign');
function paintDesign(context,design){
  drawCard(context,figure,profile,data,design.color,cardScenes[design.scene],design.left);
}
function updateDraft(changes){
  draftDesign={...draftDesign,...changes};
  const {color,scene,left}=draftDesign;
  for(const el of $$('#customizer [role=group] button')){
    const option=el.dataset;
    const active=option.side?option.side===(left?'left':'right'):
      option.color?option.color===color:Number(option.scene)===scene;
    el.setAttribute('aria-pressed',String(active));
  }
  customizer.style.setProperty('--tone',cardThemes[color].accent);
  $('#designError').textContent='';
  paintDesign(draftCanvas.getContext('2d'),draftDesign);
}
for(const el of $$('#positionOptions button'))el.onclick=()=>updateDraft({left:el.dataset.side==='left'});
for(const [color,theme] of Object.entries(cardThemes)){
  const el=document.createElement('button');
  el.dataset.color=color;
  el.style.setProperty('--swatch',theme.accent);
  el.textContent=theme.label;
  el.onclick=()=>updateDraft({color});
  $('#colorOptions').append(el);
}
function buildScenePicker(){
  cardScenes.forEach(({img,name,wide},scene)=>{
    const el=document.createElement('button'),thumb=new Image();
    thumb.alt='';thumb.src=img.src;
    if(wide)thumb.className='stadiumThumb';
    el.dataset.scene=scene;
    el.append(thumb,name);
    el.onclick=()=>updateDraft({scene});
    $('#sceneOptions').append(el);
  });
}
$('#customize').onclick=async()=>{
  const token=showing;
  try{
    if(!$('#sceneOptions').childElementCount)buildScenePicker();
    await Promise.all(cardScenes.map(({img})=>img.decode()));
    if(showing!==token||!reveal.open||!stage.classList.contains('opened')||studio.open)return;
    updateDraft(savedDesign);
    customizer.showModal();
    $('.designOptions').scrollTop=0;
  }catch{
    packStatus.textContent='背景加载失败，请重新打开定制页';
  }
};
$('#resetDesign').onclick=()=>updateDraft(defaultDesign);
$('#cancelDesign').onclick=()=>customizer.close();
customizer.oncancel=e=>{if(customizer.hasAttribute('aria-busy'))e.preventDefault()};
applyDesign.onclick=async()=>{
  if(customizer.hasAttribute('aria-busy'))return;
  customizer.setAttribute('aria-busy','true');
  $('.designPanel').inert=true;
  applyDesign.textContent='正在生成…';
  let next;
  try{
    next=await createPoster(0,draftDesign);
    const img=new Image();
    img.src=next.url;
    await img.decode();
    const old=files[0];
    savedDesign=draftDesign;
    files[0]=next;
    prize.src=next.url;
    customizer.close();
    URL.revokeObjectURL(old.url);
    // 只更新纪念卡，保留七页海报及已勾选的项目。
    prepareStudio().catch(error=>console.warn('海报预生成失败',error));
    $('#customize').focus({preventScroll:true});
  }catch{
    if(next)URL.revokeObjectURL(next.url);
    $('#designError').textContent='生成失败，请重新尝试';
  }finally{
    customizer.removeAttribute('aria-busy');
    $('.designPanel').inert=false;
    applyDesign.textContent='完成定制';
  }
};
