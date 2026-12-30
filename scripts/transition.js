'use strict';

// 沿交界摆放物件，插画只在物件下方的一小段距离内渐变。
const pageTurn=(()=>{
  const themes=[
    {art:'flight',light:'#b7e7ff',accent:'#fff5bf'},
    {art:'leaf',light:'#c1f88a',accent:'#ffe4ab'},
    {art:'paper',light:'#ffcf96',accent:'#ffefc9'},
    {art:'ginkgo',light:'#ffab29',accent:'#ffec71'},
    {art:'flight',light:'#b1e2ff',accent:'#fff9d7'},
    {art:'firefly',light:'#ff842e',accent:'#ffe570'},
    {art:'stars',light:'#777aff',accent:'#acdcff'}
  ];
  const duration=1200, textStart=.38, tau=Math.PI*2;
  const easing='cubic-bezier(.33,0,.67,1)';
  let turn=null,next=null;

  // 缩小的透明度蒙版只生成一次，两侧完全显示各自的校园插画。
  function mask(x,sign,span,length,drift,margin,feather,shape){
    const map=document.createElement('canvas');
    const n=160;
    map.width=map.height=n;
    const ctx=map.getContext('2d');
    for(let i=0;i<n;i++){
      const v=(span+2*drift)*(i+.5)/n-drift;
      const at=margin-shape(v);
      const center=sign>0?at:length-at;
      const a=n*(center-sign*feather)/length,b=n*(center+sign*feather)/length;
      const ramp=x?ctx.createLinearGradient(a,0,b,0):ctx.createLinearGradient(0,a,0,b);
      ramp.addColorStop(0,'transparent');
      ramp.addColorStop(.5,'#0008');
      ramp.addColorStop(1,'black');
      ctx.fillStyle=ramp;
      if(x)ctx.fillRect(0,i,n,1);
      else ctx.fillRect(i,0,1,n);
    }
    return 'url('+map.toDataURL()+') 0 0 / 100% 100% no-repeat';
  }

  // 空闲时只预绘下一站；反向翻页、地图跳转或旋转屏幕时，以实际尺寸和方向为准。
  function matches(key,x,y){
    return next&&next.key===key&&next.x===x&&next.y===y&&next.width===width&&next.height===height;
  }
  function prepare(vector){
    if(motion.matches||moving)return;
    const key=(current+1)%pages.length;
    const [x,y]=key===0?[0,-1]:vector||directions[key];
    const render=()=>{
      if(!moving&&!motion.matches&&(current+1)%pages.length===key&&!matches(key,x,y)){
        next=build(key,x,y);
      }
    };
    if(window.requestIdleCallback)requestIdleCallback(render);
    else setTimeout(render,80);
  }
  function build(key,x,y){
    const sign=x||y,span=x?height:width,travel=x?width:height;
    const size=Math.min(92,Math.max(26,Math.min(width,height)*.078));
    const drift=span*.065,amplitude=Math.min(travel*.094,span*.14);
    const feather=size*.92,margin=Math.ceil(amplitude*1.1+feather)+2;
    const length=travel+2*margin;
    const phase=(key*.27+.17)*tau;
    const shape=v=>{
      const u=v/span;
      return amplitude*(.7*Math.sin(u*5.3+phase)+.27*Math.sin(u*9.5-phase*.7)+.08*Math.cos(u*18+phase*2));
    };

    const alpha=mask(x,sign,span,length,drift,margin,feather,shape);
    const edge=document.createElement('div');
    edge.className='passage';
    edge.setAttribute('aria-hidden','true');
    const half=Math.ceil(amplitude*1.1+size*2.1);
    const axis=sign>0?-margin:travel+margin;
    Object.assign(edge.style,{left:(x?axis-half:-drift)+'px',top:(y?axis-half:-drift)+'px',
      width:(x?2*half:span+2*drift)+'px',height:(y?2*half:span+2*drift)+'px'});
    const flurry=decorate(edge,themes[key],x,y,half,span,drift,size,shape);
    return {key,x,y,width,height,edge,flurry,alpha,span,travel,size,drift,margin,length};
  }

  function start(before,after,x,y,done){
    const from=pages.indexOf(before),to=pages.indexOf(after);
    const key=Math.abs(to-from)===1?Math.max(from,to):to;
    const {edge,flurry,alpha,span,travel,size,drift,margin,length}=matches(key,x,y)?next:build(key,x,y);
    next=null;
    // 外层为蒙版的软边留出空间，内页反向等速移动，使背景保持原位。
    const shutter=after.parentElement;
    const left=x?(x>0?-2*margin:0):-drift,top=y?(y>0?-2*margin:0):-drift;
    Object.assign(shutter.style,{left:left+'px',top:top+'px',zIndex:1,
      width:(x?length:span+2*drift)+'px',height:(y?length:span+2*drift)+'px',
      webkitMask:alpha,mask:alpha});
    Object.assign(after.style,{left:-left+'px',top:-top+'px',width:width+'px',height:height+'px'});
    shutter.parentElement.append(edge);

    const animations=[];
    function animate(el,frames,options={}){
      const animation=el.animate(frames,{duration,fill:'both',easing,...options});
      animations.push(animation);
      return animation;
    }
    const move=(t,k)=>'translate3d('+k*(x*length*(1-t)+y*drift*(2*t-1))+'px,'+
      k*(y*length*(1-t)+x*drift*(2*t-1))+'px,0)';
    const sweep=[{transform:move(0,1)},{transform:move(1,1)}];
    const slide=animate(shutter,sweep);
    animate(after,[{transform:move(0,-1)},{transform:move(1,-1)}]);
    animate(edge,sweep);
    animate(edge,[0,1,1,1,1,1,0].map(opacity=>({opacity})),{easing:'linear'});
    const breeze=k=>'translate('+size*k*(y-x*.4)+'px,'+size*k*(x-y*.4)+'px)';
    animate(flurry,[{transform:breeze(-.7),opacity:.25},{transform:breeze(0),opacity:1},
      {transform:breeze(.7),opacity:.38}]);

    const copy=page=>page.querySelector('article,.intro');
    animate(copy(before),[
      {opacity:1},{opacity:0,transform:'translate('+(-x*30)+'px,'+(-y*30)+'px)'}
    ],{duration:duration/2,easing:'ease-in'});
    animate(copy(after),[{opacity:0},{opacity:0,offset:textStart},{opacity:1}]);

    // 竖屏上下翻页时，让远离交界的插画随物件移动，避免大片空白。
    if(y&&width<=height*.9){
      const rest={transform:'translateY(0)'};
      const pause=2*margin/length;
      for(const page of [before,after]){
        const incoming=page===after;
        if(page.classList.contains('cover')||
          page.classList.contains('image-first')!==(incoming?y>0:y<0))continue;
        const moved={transform:'translateY('+(incoming?y:-y)*travel*.78+'px)'};
        animate(page.querySelector('.scene'),incoming
          ?[moved,{...rest,offset:1-pause},rest]
          :[rest,{...rest,offset:pause},moved]);
      }
    }
    turn={animations,shutter,after,edge,done};
    slide.onfinish=finish;
  }
  function finish(){
    if(!turn)return;
    const {animations,shutter,after,edge,done}=turn;
    turn=null;
    for(const animation of animations){
      animation.onfinish=null;
      animation.cancel();
    }
    for(const name of ['width','height','top','left']){
      shutter.style[name]='';
      after.style[name]='';
    }
    shutter.style.mask=shutter.style.webkitMask=shutter.style.zIndex='';
    edge.remove();
    done();
  }

  function halo(ctx,x,y,r,color){
    const glow=ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,color);
    glow.addColorStop(.44,color+'78');
    glow.addColorStop(1,color+'00');
    ctx.fillStyle=glow;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  // 在 100 × 100 的局部坐标中绘制。不同深度的物件复用相同轮廓。
  const leaf=new Path2D('M-40 14Q-23-25 12-16Q27-12 41-17C24 12-3 30-40 14Z');
  const petal=new Path2D('M-32 12Q-13-34 21-20L15-11L29-13Q28 13-32 12Z');
  const fan=new Path2D('M1 27C-2 12-37 10-40-14Q-34-26-23-26L-22-23Q-18-31-3-32L1-20L4-32Q18-33 25-24L27-27Q41-20 39-9C26 11 4 11 1 27Z');
  const page=new Path2D('M-39-29Q-22-19 26-35Q22-10 39 24Q-5 27-26 37Q-40 13-39-29Z');
  function paint(ctx,art,i){
    const fill=(shape,color)=>{
      ctx.fillStyle=color;
      ctx.fill(typeof shape==='string'?new Path2D(shape):shape);
    };
    const stroke=(path,color,size)=>{
      ctx.lineWidth=size;
      ctx.strokeStyle=color;
      ctx.stroke(new Path2D(path));
    };
    function blend(a,b){
      const gradient=ctx.createLinearGradient(-12,-27,9,22);
      gradient.addColorStop(0,a);
      gradient.addColorStop(1,b);
      return gradient;
    }
    ctx.lineCap=ctx.lineJoin='round';
    if(art==='leaf'&&i%3===2){
      fill(petal,blend('#fff6de','#f599ad'));
      stroke('M-24 9Q-6 6 11-10','#ffc1b5',1.5);
    }else if(art==='leaf'){
      fill(leaf,blend('#fff8a8',i%2?'#64ab53':'#16896f'));
      fill('M-39 14Q-10 10 41-17Q8 17-39 14Z','#e7ff9766');
      stroke('M-47 16Q-17 13 39-16M-21 10L-11-7M-10 6L6 12M0 2L9-11M9-1L21 3','#ffffc9',1.55);
    }else if(art==='ginkgo'){
      fill(fan,blend(i%2?'#fff69d':'#ffe558','#f37d16'));
      stroke('M2 41Q-1 29 1 22M-2 17Q-9 4-32-14M0 17Q-5-1-18-23M1 16L-5-22M2 16L10-25M4 15Q10-5 24-17M7 12L34-10','#fff5a0',1.35);
    }else if(art==='paper'&&i%4===1){
      fill('M-13-39L12-38Q8-4 15 43L2 31L-12 42Q-18 5-13-39Z',blend('#ffb67c','#bc442c'));
      stroke('M-8-32L6-32M-8-28L6-28','#ffe3ac',1.6);
    }else if(art==='paper'){
      fill(page,blend('#fffef0','#ffdfa7'));
      fill('M-39-29Q-21-17-12-2Q-29-4-39-29Z','#e8bc7f');
      for(let n=0;n<5;n++){
        const y=-12+n*7;
        stroke('M'+(-23+n*1.4)+' '+y+'q18 0 39 -6',n?'#ac744989':'#bc5838',n?1.1:2.2);
      }
      fill('M17 26Q31 23 29 7L39 24Z','#deb171');
      stroke('M9-27L18-29L20-21L11-19Z','#b64f39',1.1);
    }else if(art==='flight'){
      fill('M-46-25L47 0L-38 25L-22 2Z',blend('#ffffff','#ffebc6'));
      fill('M-22 2L47 0L-27 32Z','#579ad0');
      fill('M-27 32L-13 17L47 0Z','#a2daf7');
      stroke('M-45-25L47 0L-38 25','#ffffff',1.4);
    }else if(art==='firefly'){
      halo(ctx,0,0,49,'#ffb136');
      halo(ctx,0,0,21,'#fff78f');
      fill('M-1-1Q-22-17-18-5Q-14 2-1 2M1-1Q17-23 16-9Q15-1 1 2','#fffce3c4');
      ctx.fillStyle='#ffffee';
      glint(0,0,5,ctx);
    }else{
      halo(ctx,0,0,46,i%2?'#92d6ff':'#ffe6a7');
      ctx.fillStyle='#fffef4';
      glint(0,0,20,ctx);
    }
  }

  function blossom(ctx){
    for(let i=0;i<5;i++){
      ctx.rotate(tau/5);
      const pink=ctx.createLinearGradient(0,0,0,-40);
      pink.addColorStop(0,'#f58287');
      pink.addColorStop(.68,'#ffc8bf');
      pink.addColorStop(1,'#fff8df');
      ctx.fillStyle=pink;
      ctx.fill(new Path2D('M0 1Q-31-30-7-39L0-33L7-39Q30-29 0 1Z'));
    }
    ctx.fillStyle='#ffed87';
    for(let i=0;i<10;i++){
      ctx.rotate(tau/10);
      ctx.beginPath();
      ctx.arc(0,10,2.6,0,tau);
      ctx.fill();
    }
  }

  // 仅绘制交界附近。前景的物件排成交错的簇，外围的碎片另随气流移动。
  function decorate(edge,theme,x,y,half,span,drift,size,shape){
    const {art,light,accent}=theme;
    const total=span+2*drift;
    const width=x?2*half:total,height=y?2*half:total;
    let seed=125+art.length*71;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    const jitter=()=>random()*2-1;
    function surface(ratio){
      const el=document.createElement('canvas');
      el.width=Math.ceil(width*ratio);
      el.height=Math.ceil(height*ratio);
      edge.append(el);
      const ctx=el.getContext('2d');
      ctx.scale(el.width/width,el.height/height);
      if(x)ctx.transform(0,1,-x,0,half,drift);
      else ctx.transform(1,0,0,-y,drift,half);
      return ctx;
    }
    const ratio=Math.min(1.5,devicePixelRatio||1,Math.sqrt(920000/(width*height)));
    const back=surface(ratio),front=surface(Math.min(1,ratio));
    const flight=art==='flight',night=art==='firefly'||art==='stars';
    function item(ctx,v,offset,angle,scale,i,flower=false){
      ctx.save();
      ctx.translate(v,shape(v)+offset*size);
      ctx.rotate(angle);
      ctx.scale(scale*size/100,scale*size/100);
      if(flower)blossom(ctx);
      else paint(ctx,art,i);
      ctx.restore();
    }
    // 色彩来自一团团有间隙的云、萤火和星尘，不作连续描边。
    const count=Math.ceil(total/size);
    for(let i=0;i<count*3;i++){
      const v=total*random()-drift;
      back.globalAlpha=(night?.42:.21)+.28*random();
      halo(back,v,shape(v)+size*.29*jitter(),size*(.48+random()*.61),i%4?light:accent);
    }
    if(flight){
      // 纸飞机从高低错落的云团中穿过。
      const cloud=new Path2D('M-67-13Q-70 6-53 9Q-48 23-32 18C-22 45 16 45 23 22Q41 29 51 8Q69 9 73-10Q32-23-67-13Z');
      for(let i=0;i<count*2;i++){
        const v=total*(i+.28*jitter())/(count*2)-drift;
        const r=size*(.006+.006*random());
        back.save();
        back.translate(v,shape(v)+size*.18*jitter());
        back.rotate(Math.atan((shape(v+1)-shape(v-1))/2));
        back.scale(r,r);
        const tint=back.createLinearGradient(0,34,0,-17);
        tint.addColorStop(0,'#fffdf1');
        tint.addColorStop(.5,'#d8f0ffcc');
        tint.addColorStop(1,'#80c4f300');
        back.globalAlpha=.7+random()*.3;
        back.fillStyle=tint;
        back.fill(cloud);
        back.restore();
      }
      back.globalAlpha=1;
      const planes=Math.max(3,Math.floor(count/5));
      for(let i=0;i<planes;i++){
        const v=(i+.46)*span/planes;
        item(back,v,.23+.28*jitter(),1.1+jitter()*.42,i===1?1.7:.87+random()*.4,i);
      }
    }else if(night){
      for(let i=0;i<count*14;i++){
        const v=total*random()-drift,r=size*(.035+random()**3*.27);
        const d=shape(v)+size*jitter()*(.22+.45*random());
        back.globalAlpha=.33+random()*.58;
        halo(back,v,d,r,i%3?accent:'#fffde3');
        back.fillStyle='#fffee9';
        if(i%4===0)glint(v,d,r*.47,back);
      }
      for(let i=0;i<count;i++){
        const v=total*(i+.22+.4*random())/count-drift;
        back.globalAlpha=.96;
        item(back,v,.3*jitter(),.51*jitter(),.64+.65*random(),i);
      }
    }else{
      // 首段为开花的枝叶，之后依次是卷动的书页与书签、成簇的银杏。
      const leafage=art==='leaf';
      const n=Math.ceil(count*(leafage?3.4:art==='paper'?1.7:2.4));
      for(let i=0;i<n;i++){
        const v=total*(i+.52+.24*jitter())/n-drift;
        const tangent=Math.atan((shape(v+1)-shape(v-1))/2);
        const side=i%2?1:-1;
        back.globalAlpha=.82+random()*.18;
        const angle=tangent+(leafage?side*.54+.24*jitter():art==='paper'?.57*jitter():side*.97+jitter());
        item(back,v,.14*side+.15*jitter(),angle,.63+.5*random(),leafage?i%2:i);
      }
      if(leafage){
        for(let i=0;i<count;i++){
          const v=total*(i+.5+.25*jitter())/count-drift;
          back.globalAlpha=1;
          item(back,v,.23*jitter(),random()*tau,.45+.43*random(),i,true);
          if(i%3===0)item(back,v+size*.31,.34,jitter(),.42,i,true);
        }
      }
    }
    for(let i=0;i<count*9;i++){
      const v=total*random()-drift;
      const offset=(random()**2+.35)*(i%2?1:-1);
      const d=shape(v)+size*offset;
      front.globalAlpha=.52+random()*.48;
      if(i%6===0&&!flight){
        item(front,v,offset,random()*tau,.18+.36*random(),i+2);
      }else{
        const r=size*(.015+random()*.048);
        front.fillStyle=i%3?'#fffde6':accent;
        if(i%4===0)glint(v,d,r*1.65,front);
        else{
          front.beginPath();
          front.arc(v,d,r*.64,0,tau);
          front.fill();
        }
      }
    }
    return front.canvas;
  }
  return {start,finish,prepare,textDelay:duration*textStart};
})();
