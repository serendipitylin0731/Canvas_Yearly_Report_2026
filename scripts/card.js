// 个人报告和形象图鉴共用同一套纪念卡排版。
const yellow='#ffe365';
const cardThemes={
  blue:{label:'思源蓝',accent:'#2865ae',ink:'#203c5b',paper:'#fffefa',stitch:'#a5bfd8'},
  red:{label:'交大红',accent:'#b13644',ink:'#552832',paper:'#fffdf8',stitch:'#dcb2aa'},
  green:{label:'梧桐绿',accent:'#187362',ink:'#17443e',paper:'#fbfff9',stitch:'#95c4ae'},
  gold:{label:'银杏金',accent:'#aa6816',ink:'#55391c',paper:'#fffdf5',stitch:'#dec193'}
};
let cardColor='blue';
// 图鉴内的配色预览独立于个人年报。
function initCardColors(onChange){
  const buttons=[];
  for(const group of document.querySelectorAll('.cardColors')){
    for(const [key,theme] of Object.entries(cardThemes)){
      const button=document.createElement('button');
      button.type='button';
      button.dataset.color=key;
      button.title=theme.label;
      button.setAttribute('aria-label',theme.label);
      button.setAttribute('aria-pressed',String(key===cardColor));
      button.style.setProperty('--swatch',theme.accent);
      const label=document.createElement('span');
      label.textContent=theme.label;
      button.append(label);
      button.onclick=()=>{
        if(cardColor===key)return;
        cardColor=key;
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===key)));
        onChange();
      };
      buttons.push(button);
      group.append(button);
    }
  }
}
const logo=document.getElementById('canvasLogo'), crest=document.getElementById('sjtuLogo');
// 始终取横版封面原图，避免 picture 在手机上切换到竖构图后改变取景。
const lakeArt=new Image(),autumnArt=document.getElementById('cardAutumn');
lakeArt.src=document.getElementById('cardLake').src;
function loadCardArt(figure){
  const images=[logo,crest,figure,lakeArt,autumnArt].map(img=>img.decode());
  return Promise.all([...images,document.fonts.load('74px RoleBrush','少年')]);
}
function drawRoleName(c,name,x,y,color,width){
  c.save();
  c.font='74px RoleBrush, "Kaiti SC", KaiTi, serif';
  c.fillStyle=color;
  c.fillText(name,x,y,width);
  c.restore();
}
const cardFontFamily='Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
function painter(c){
  function text(label,x,y,px,color=cardThemes.blue.ink,weight=600,max=930,style=''){
    c.font=style+' '+weight+' '+px+'px '+cardFontFamily;
    c.fillStyle=color;
    c.fillText(label,x,y,max);
  }
  function circle(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  function brand(x,y,fg){
    c.drawImage(logo,x,y,70,70);
    text('Canvas@SJTU',x+85,y+51,45,fg,750,390);
  }
  function line(x,y,end,color,dash=[]){
    c.save();c.beginPath();c.setLineDash(dash);c.moveTo(x,y);c.lineTo(end,y);
    c.lineWidth=3;c.strokeStyle=color;c.stroke();c.restore();
  }
  return {text,circle,brand,line};
}
// 只取原画中无人经过的景物，让树影和天空在文字前淡入纸面。
const lakeView={img:lakeArt,crop:[.30,.17,.38,.83]};
const autumnView={img:autumnArt,crop:[.79,0,.21,.47]};
function drawCampus(c,color,view,left){
  const {paper,accent,stitch}=cardThemes[color];
  const {img:scene,crop,wide}=view;
  const top=346, height=800;
  const w=scene.naturalWidth,h=scene.naturalHeight;
  c.save();
  if(left){c.translate(1080,0);c.scale(-1,1)}
  c.save();
  c.globalAlpha=.65;
  if(wide){
    // 体育场只延展天空和跑道，让灯柱、看台和字母保持原比例与朝向。
    if(left){c.translate(425+1066,0);c.scale(-1,1)}
    const x=crop[0]*w, width=crop[2]*w;
    const roof=Math.round(h*.34), track=Math.round(h*.72);
    const standHeight=Math.round((track-roof)*641/width);
    const standY=top+Math.round(height*.41);
    c.drawImage(scene,x,0,width,roof,425,top,641,standY-top);
    c.drawImage(scene,x,roof,width,track-roof,425,standY,641,standHeight);
    const trackY=standY+standHeight;
    c.drawImage(scene,x,track,width,h-track,425,trackY,641,top+height-trackY);
  }else{
    c.drawImage(scene,crop[0]*w,crop[1]*h,crop[2]*w,crop[3]*h,425,top,641,height);
  }
  c.restore();
  const vertical=c.createLinearGradient(0,top,0,top+height);
  for(const [t,a] of [[0,'ff'],[.12,'bb'],[.38,'11'],[.7,'00'],[.93,'88'],[1,'ff']]){
    vertical.addColorStop(t,paper+a);
  }
  c.fillStyle=vertical;c.fillRect(424,top-1,643,height+2);
  const fade=c.createLinearGradient(425,0,1066,0);
  fade.addColorStop(0,paper);fade.addColorStop(.5,paper+'34');fade.addColorStop(1,paper+'00');
  c.fillStyle=fade;c.fillRect(424,top-1,643,height+2);

  c.restore();
  c.save();
  if(left)c.translate(-570,45);
  // 呼应首页的纸飞机和飞行轨迹。
  c.lineWidth=3;c.strokeStyle=stitch;c.lineCap='round';c.setLineDash([7,12]);
  c.stroke(new Path2D('M662 434 Q791 426 774 360 C758 308 695 381 774 395 Q828 405 885 330'));
  c.fillStyle=accent;c.fill(new Path2D('M831 316 L970 264 L915 379 L891 333 Z'));
  c.fillStyle=stitch;c.fill(new Path2D('M970 264 L875 329 L876 367 L891 333 Z'));
  c.fillStyle=paper;c.fill(new Path2D('M876 367 L891 333 L899 348 Z'));
  c.restore();
}

function identityLine(data){
  return [data.昵称,data.学院].filter(Boolean).join('   ·   ');
}
function drawCard(c,figure,profile,data,color=cardColor,view=color==='red'?autumnView:lakeView,left=false){
  c.save();
  const {text,circle,line}=painter(c);
  const {accent,ink,paper,stitch}=cardThemes[color];
  c.fillStyle=accent;c.fillRect(0,0,1080,1500);
  c.fillStyle=paper;c.beginPath();c.roundRect(14,14,1052,1472,44);c.fill();
  drawCampus(c,color,view,left);
  c.drawImage(logo,89,80,62,62);
  text('Canvas@SJTU',164,126,37,ink,750,345);
  c.textAlign='right';text('年度学习纪念卡   /   2026',904,124,32,ink,650);c.textAlign='left';
  c.drawImage(crest,922,74,72,72);
  line(90,187,990,stitch);
  c.save();
  const edge=left?990:90;
  if(left)c.textAlign='right';
  const identity=identityLine(data),unclassified=profile.code==='UUUU';
  if(identity)text(identity,edge,254,39,ink,600,825);
  if(unclassified){
    c.translate(0,78);
    text('2026',edge,445,140,accent,900,440,'italic');
    const start=left?edge-342:edge;
    line(start,795,start+342,stitch,[10,9]);
    text('学习类型暂未判定',edge,871,37,accent,600,342);
  }
  else drawCode(c,profile.code,edge,445,left?440:526,140,accent,'#edb75b');
  drawRoleName(c,profile.name,edge,582,ink,400);
  profile.motto.split('\n').forEach((line,i)=>text(line,edge,647+i*46,34,ink,500,405));
  c.restore();

  const ratio=Math.min(498/figure.naturalWidth,548/figure.naturalHeight);
  const w=figure.naturalWidth*ratio,h=figure.naturalHeight*ratio;
  c.save();c.shadowColor='#50211c38';c.shadowBlur=20;c.shadowOffsetY=13;
  c.drawImage(figure,(left?298:742)-w/2,1090-h,w,h);c.restore();
  c.save();
  if(left)c.translate(548,0);
  if(!unclassified)profile.traits.forEach(([word,meaning],i)=>{
    const y=790+i*76;
    if(word==='Unknown'){
      text(['学习节奏','学习方式','提交时段','学习投入'][i],90,y,34,accent,700,184);
      text(meaning,286,y,30,ink,500,132);
      return;
    }
    text(word[0],90,y,45,accent,900,100,'italic');
    // 斜体可能伸出排版宽度，给首字母和后续字形的墨迹留出间隙。
    const initial=c.measureText(word[0]);
    const rest=word.slice(1);
    c.font='550 31px '+cardFontFamily;
    const start=90+Math.ceil(Math.max(initial.width,initial.actualBoundingBoxRight||0)
      +Math.max(0,c.measureText(rest).actualBoundingBoxLeft||0))+3;
    text(rest,start,y,31,ink,550,Math.min(145,276-start));
    if(left)c.textAlign='right';
    text(meaning,left?442:286,y,30,ink,500,132);
    c.textAlign='left';
  });
  c.restore();
  line(56,1159,1024,stitch,[11,11]);
  circle(14,1159,21,accent);circle(1066,1159,21,accent);
  c.textAlign='center';
  const stats=[
    [data.足迹.课程,'课程 · 门','课程数'],
    [data.时光.小时,'学习 · 小时','学习时长'],
    [data.时光.相对活跃度,'相对活跃度·校均值','相对活跃度·校均值']
  ];
  stats.forEach(([v,k,label],i)=>{
    const missing=v==null||v==='';
    if(missing)text('暂无',225+i*315,1308,52,ink,550,276);
    else text(v,225+i*315,1312,76,ink,800,276,'italic');
    text(missing?label:k,225+i*315,1384,32,accent,600,288);
  });
  c.textAlign='left';
  const centerName='上海交通大学教育技术中心';
  text(centerName,90,1450,26,ink,500);
  line(90+c.measureText(centerName).width+24,1440,990,stitch);
  c.restore();
}
