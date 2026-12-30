// 保留编辑器的原始坐标。底图、路径和站点共用同一个坐标系，并一起旋转、等比缩放。
const routeData=JSON.parse($('#routeData').textContent);
const landmarks=['lake-sails','autumn-bridge','courtyard-hours','quiz-pencil','class-voices','prize-books','south-gate'];
const [, , mapWidth,mapHeight]=routeData.viewBox;
const waypoints=routeData.anchors.map(anchor=>anchor.point);
const pathLayer=$('#pathway');
const routeFrame=$('.mapWindow');
const land=$('#land');
function routePath(group,d,token){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',d);
  path.setAttribute('class',token);
  group.append(path);
  return path;
}
const legs=routeData.segments.map(({from,to,via})=>{
  const points=[waypoints[from-1],...via,waypoints[to-1]];
  const d='M'+points.map(pair=>pair.join(' ')).join(' L');
  const group=document.createElementNS('http://www.w3.org/2000/svg','g');
  pathLayer.append(group);
  routePath(group,d,'roadBorder');
  routePath(group,d,'roadBase');
  routePath(group,d,'road');
  // 直线段上加方向标记，顶点位置不做平滑或吸附。
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1], dx=points[i][0]-x, dy=points[i][1]-y;
    const len=Math.hypot(dx,dy);
    if(len<120)continue;
    const n=Math.ceil(len/330);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n;
      const arrow=routePath(group,'M-6 -8 4 0 -6 8','roadArrow');
      arrow.setAttribute('transform','translate('+(x+dx*t)+' '+(y+dy*t)+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')');
    }
  }
  return group;
});
stops.forEach((button,i)=>{
  const [x,y]=waypoints[i];
  button.style.left=x/mapWidth*100+'%';
  button.style.top=y/mapHeight*100+'%';
  button.style.setProperty('--order',i);
  button.innerHTML='<i class="pin"></i><span class="station">'+
    '<svg class="landmark" aria-hidden="true" viewBox="0 0 84 72"><use href="#'+landmarks[i]+'"/></svg>'+
    '<span class="stationLabel"><b>'+pad(i+1)+'</b>'+pages[i].dataset.name+'</span></span>';
});
const pointsOnRoute=[...waypoints,...routeData.segments.flatMap(leg=>leg.via)];
function limits(axis){
  const values=pointsOnRoute.map(p=>p[axis]);
  return [Math.min(...values),Math.max(...values)];
}
const [west,east]=limits(0), [north,south]=limits(1);
// 按画面方向摆放贴纸，偏移量仅用来给相邻图标留空。
const wideLayout=['corner','corner','above','above','corner','above','above'];
const tallLayout=['left','below','right','right','corner','right','right'];
function frameMap(){
  if(!map.open)return;
  const rotated=routeFrame.clientHeight>routeFrame.clientWidth;
  const w=rotated?routeFrame.clientHeight:routeFrame.clientWidth;
  const h=rotated?routeFrame.clientWidth:routeFrame.clientHeight;
  routeFrame.classList.toggle('tallMap',rotated);
  const scale=Math.min(w/(east-west+194),h/(south-north+100));
  routeFrame.classList.toggle('miniMap',scale<.46);
  routeFrame.classList.toggle('tinyMap',scale<.355);
  const layout=rotated?tallLayout:wideLayout;
  let shifts=[0,0,0,-18,0,0,0];
  if(rotated) shifts=[0,16,0,0,0,0,0];
  else if(scale<.355) shifts=[0,0,0,-22,0,15,-6];
  stops.forEach((button,i)=>{
    button.dataset.place=(!rotated && scale<.655 && i===0)?'below':layout[i];
    button.style.setProperty('--shift',shifts[i]+'px');
  });
  const center=(a,b,extent,viewport)=>{
    const half=viewport/scale/2;
    return Math.min(extent-half,Math.max(half,(a+b)/2));
  };
  const cx=center(west,east,mapWidth,w), cy=center(north,south,mapHeight,h);
  land.style.width=mapWidth*scale+'px';
  land.style.height=mapHeight*scale+'px';
  land.style.transformOrigin=cx*scale+'px '+cy*scale+'px';
  land.style.left=routeFrame.clientWidth/2-cx*scale+'px';
  land.style.top=routeFrame.clientHeight/2-cy*scale+'px';
  routeFrame.style.setProperty('--unit',Math.min(1,scale));
}
$('#route').onclick=()=>{
  if(moving)return;
  $('#stationNumber').textContent=pad(current+1);
  stops.forEach((s,i)=>s.classList.toggle('visited',i<current));
  legs.forEach((leg,i)=>leg.classList.toggle('visited',i<current));
  map.showModal();
  frameMap();
  stops[current].focus({preventScroll:true});
};
new ResizeObserver(frameMap).observe(routeFrame);
