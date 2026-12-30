'use strict';
const byId=id=>document.getElementById(id);
const people=cast.flatMap(profile=>profile.editions.map((story,variant)=>({profile,story,variant})));
const grid=byId('grid'),summary=byId('summary'),reader=byId('reader');
const tints=['#fff1c4','#e3f2ff','#e2f4ed','#fae7d5','#ece9ff'];
const switches=[...document.querySelectorAll('.switch button')];
const search=byId('search');
let variantFilter=0,selected,frame;
byId('sky').src=campusArt.cover[0];
byId('logo').src=brandArt.canvas;
function label(person){
 return person.variant===0?'男生版':'女生版';
}
function showStudent(person,tint){
 selected=person;
 const {profile:p,story:d}=person;
 summary.style.setProperty('--tint',tint);
 byId('studentInfo').textContent=d.昵称+' · '+label(person)+' · 虚构数据';
 byId('portrait').src=figures[p.figure][person.variant];
 byId('name').textContent=p.name;
 byId('code').textContent=p.code==='UUUU'?'通用':p.code;
 byId('motto').textContent=p.motto;
 byId('traits').replaceChildren(...p.traits.map(([,meaning],i)=>{
   const tag=document.createElement('span'),letter=document.createElement('b');
   letter.textContent=p.code[i];tag.append(letter,meaning);return tag;
 }));
 const {足迹,时光,互动,作业}=d;
 const metrics=[['课程',足迹.课程,'门'],['学习时长',时光.小时,'小时'],['总活跃天数',足迹.天数,'天'],
   ['浏览',足迹.浏览,'次'],['最勤奋的一天',时光.最勤奋日.replace('年','/').replace('月','/').replace('日',''),''],
   ['常交作业时段',String(作业.提交时刻).padStart(2,'0')+':00',''],
   ['直播',时光.直播??'','分钟'],['点播',时光.点播??'','分钟'],['相对活跃度·校均值',时光.相对活跃度,''],
   ['完成作业',作业.完成,'项'],['签到',互动.签到,'次'],['课堂应答',互动.回答,'次']];
 byId('metrics').replaceChildren(...metrics.map(([name,value,unit])=>{
   const cell=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd'),small=document.createElement('small');
   dt.textContent=name;
   dd.textContent=value===''?'暂无':unit?Number(value).toLocaleString('zh-CN'):value;
   small.textContent=value===''?'':unit;dd.append(small);cell.append(dt,dd);return cell;
 }));
 byId('focus').textContent='重点关注课程　'+d.课程卡.重点关注;
 openSummary();
}
const groups=[];
for(let i=0;i<people.length;i+=2){
 const pair=people.slice(i,i+2),p=pair[0].profile;
 const block=document.createElement('article'),title=document.createElement('div'),name=document.createElement('h2');
 const badge=document.createElement('b'),num=document.createElement('small'),row=document.createElement('div'),desc=document.createElement('p');
 const index=String(i/2+1).padStart(2,'0'),tint=tints[(i/2)%tints.length];
 block.style.setProperty('--tint',tint);
 title.className='title';row.className='pair';badge.className='code';
 num.textContent=index;name.append(num,p.name);
 badge.textContent=p.code==='UUUU'?'通用':p.code;
 title.append(name,badge);
 desc.textContent=p.code==='UUUU'?'通用人格 · 自在行者':p.traits.map(t=>t[1]).join(' · ');
 const buttons=pair.map(person=>{
   const btn=document.createElement('button'),img=new Image(),caption=document.createElement('span');
   btn.className='student';btn.setAttribute('aria-haspopup','dialog');
   btn.setAttribute('aria-label',p.name+' '+label(person)+' '+person.story.昵称+'，查看虚构数据');
   img.src=figures[p.figure][person.variant];img.alt='';img.loading='lazy';img.decoding='async';
   caption.textContent=person.story.昵称+' · '+label(person);
   btn.append(img,caption);btn.onclick=()=>showStudent(person,tint);row.append(btn);return btn;
 });
 block.append(title,row,desc);grid.append(block);
 groups.push({block,buttons,pair,keywords:[index,p.name,p.code,badge.textContent,desc.textContent,...p.traits.flat()].join(' ').toLowerCase()});
}
function filter(){
 const terms=search.value.toLowerCase().trim().split(/\s+/);
 let total=0;
 for(const {block,buttons,pair,keywords} of groups){
   buttons.forEach((button,i)=>{
     button.hidden=(variantFilter!==0&&variantFilter!==i+1)||!terms.every(term=>keywords.includes(term)||pair[i].story.昵称.includes(term));
     if(!button.hidden)total++;
   });
   block.hidden=buttons.every(el=>el.hidden);
 }
 switches.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===variantFilter)));
 byId('count').textContent=total+' 位角色';
 byId('empty').hidden=!!total;
 if(scrollY>grid.offsetTop)window.scrollTo(0,grid.offsetTop-document.querySelector('.tools').offsetHeight);
}
switches.forEach((btn,i)=>btn.onclick=()=>{
 if(i===0&&search.value==='通用')search.value='';
 variantFilter=i;filter();
});
search.oninput=filter;
byId('reset').onclick=()=>{search.value='';variantFilter=0;filter();search.focus()};
filter();
byId('close').onclick=()=>summary.close();
byId('back').onclick=()=>{
 summary.close();
 if(reader.open)closeReader();
};
summary.onclick=e=>{
 if(e.target!==summary)return;
 const r=summary.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)summary.close();
};
function openSummary(){
 byId('openReport').textContent=reader.open?'继续翻阅　→':'翻阅年报　→';
 byId('close').setAttribute('aria-label',reader.open?'返回年报':'返回图鉴');
 summary.showModal();
 summary.scrollTop=0;
}
function closeReader(){
 if(frame){frame.remove();frame=null}
 reader.close();
}
byId('exit').onclick=closeReader;
byId('overview').onclick=openSummary;
reader.oncancel=e=>{e.preventDefault();closeReader()};
function openReader(src,title,teacher=false){
 byId('overview').hidden=teacher;
 byId('who').textContent=title+' · 虚构示例';
 reader.showModal();
 frame=document.createElement('iframe');
 frame.title=title;
 frame.src=src;
 reader.append(frame);
 frame.focus();
}
byId('openReport').onclick=()=>{
 summary.close();
 if(reader.open)return;
 const {story,profile,variant}=selected;
 openReader('student.html#'+profile.code+'-'+(variant+1),story.昵称+' · '+profile.name);
};
byId('teacher').onclick=()=>openReader('teacher.html','年度教学足迹',true);
byId('general').onclick=()=>{
 search.value='通用';
 variantFilter=0;
 filter();
 grid.scrollIntoView({block:'nearest'});
};
if(location.hash==='#teacher')byId('teacher').click();
if(location.hash==='#general')byId('general').click();
