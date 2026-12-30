// 年度代号的手写字形。每个字母按 100 单位高绘制，依次记录字距、轮廓和刷毛走向。
const brushLetters={
  P:[86,
    'M1 12 Q26 0 51 1 C99 2 81 55 27 66 L22 96 L19 93 L16 103 L12 97 L11 101 L4 98 Q3 69 9 32 L5 34 Z M30 25 L27 48 C62 39 77 12 30 25 Z',
    'M17 15 Q11 61 9 102 M0 19 C101 -16 81 53 23 57'],
  F:[85,
    'M1 9 Q37 4 79 1 L74 5 L80 6 L76 16 L78 19 L31 25 L28 46 Q45 41 67 41 L62 46 L67 47 L63 57 L27 65 L24 94 L21 93 L20 101 L14 99 L10 104 L5 98 L6 68 L2 69 L1 54 L8 50 L11 28 L5 29 Z',
    'M18 12 Q12 65 10 102 M0 17 L81 5 M0 57 Q24 49 66 46'],
  L:[76,
    'M11 4 L27 0 L26 5 L33 2 Q25 47 25 80 Q52 73 72 76 L67 81 L72 81 L68 93 Q42 95 12 104 L3 95 Q3 53 11 4 Z',
    'M18 0 Q10 45 10 96 M3 95 Q28 85 74 81'],
  R:[91,
    'M1 11 Q30 -1 54 1 C91 3 84 40 48 55 Q66 76 87 92 L81 92 L85 98 L73 101 L71 105 Q43 85 27 65 L22 99 L19 96 L16 103 L5 99 Q4 73 10 29 L5 31 Z M30 23 L27 45 Q54 35 57 25 Q58 16 30 23 Z',
    'M15 12 L9 102 M3 16 C89 -12 87 37 31 53 M31 51 Q50 75 87 99'],
  M:[107,
    'M2 98 Q7 46 14 5 L25 4 L32 0 Q46 26 51 51 Q70 21 87 0 L100 4 L97 10 L101 8 L95 99 L88 96 L86 103 L76 98 Q73 75 77 46 L53 85 L42 82 L31 46 L20 101 L17 97 L13 104 L6 99 Z',
    'M23 3 L8 104 M21 1 Q36 31 47 85 M93 -1 L44 85 M93 1 Q84 49 83 104'],
  N:[93,
    'M2 98 Q5 48 13 5 L26 2 L33 0 Q47 27 61 63 Q63 32 70 4 L85 0 L83 5 L91 2 Q82 55 79 97 L70 99 L63 104 Q44 70 29 40 L20 100 L15 97 L12 103 Z',
    'M21 2 Q12 53 8 102 M23 1 Q49 58 71 103 M79 0 Q70 45 69 101'],
  S:[85,
    'M79 13 L72 24 L69 22 L65 28 Q48 14 26 35 Q22 39 45 47 C117 69 47 116 0 96 L3 87 L1 84 L6 77 C32 88 77 75 37 66 C-38 45 33 -19 73 5 Z',
    'M81 18 C57 -10 -29 33 36 51 C116 75 29 105 -1 87'],
  D:[87,
    'M0 10 Q18 3 36 2 C104 0 96 77 30 98 L10 104 L11 99 L3 101 Q3 73 11 29 L5 31 Z M32 24 Q27 54 26 79 C69 61 74 15 32 24 Z',
    'M18 8 L9 104 M0 16 C91 -11 105 70 10 97'],
  E:[76,
    'M2 11 L77 1 L74 6 L79 5 L74 19 L32 26 L29 43 L64 39 L60 45 L65 44 L60 56 L27 63 L25 81 Q49 75 73 76 L68 81 L75 80 L69 94 Q31 98 11 104 L3 96 L7 66 L2 65 L5 52 L10 49 L13 29 L5 30 Z',
    'M20 10 L10 97 M1 17 L77 6 M2 56 L66 45 M8 94 Q42 83 76 81'],
  A:[92,
    'M0 99 L14 68 L8 70 L11 56 L22 52 Q35 23 50 3 L64 1 L62 6 L69 3 L76 44 L88 43 L84 59 L79 60 L88 96 L80 94 L81 100 L66 104 L58 64 L36 66 L19 102 L16 97 L11 104 Z M43 50 L56 48 L53 26 Z',
    'M7 103 Q35 34 56 0 M60 0 L76 104 M6 62 L91 48'],
  U:[86,
    'M12 5 L27 1 L26 6 L34 2 Q11 97 44 77 Q59 65 65 6 L79 1 L78 6 L85 5 C78 57 76 95 36 102 Q-11 109 12 5 Z',
    'M18 1 C-13 128 66 122 74 2']
};

function drawCode(c,code,x,baseline,width,height,ink,swash){
  const letters=Array.from(code,k=>brushLetters[k]);
  if(letters.some(g=>!g)){
    painter(c).text(code,x,baseline,height,ink,900,width,'italic');
    return width;
  }
  const advance=letters.reduce((n,g)=>n+g[0],0);
  const scale=Math.min(width/(advance+22),height/100);
  // 用独立透明层留出飞白，笔触的缝隙可以透出卡纸或第七页的星空。
  const layer=document.createElement('canvas');
  layer.width=Math.ceil((advance+24)*scale);
  layer.height=Math.ceil(162*scale);
  const brush=layer.getContext('2d');
  brush.scale(scale,scale);
  brush.translate(0,24);
  brush.fillStyle=swash;
  brush.fill(new Path2D('M12 125 Q135 89 '+advance+' 103 Q130 107 15 131 Z'));
  brush.fill(new Path2D('M43 132 Q92 118 180 114 Q87 123 43 134 Z'));
  brush.transform(1,-.052,-.21,1,22,0);
  for(const [i,[step,outline,grain]] of letters.entries()){
    brush.save();
    brush.translate(0,[0,3,-1,1][i]);
    const shape=new Path2D(outline),fibers=new Path2D(grain);
    brush.fillStyle=ink;
    brush.fill(shape,'evenodd');
    brush.clip(shape,'evenodd');
    brush.globalCompositeOperation='destination-out';
    // 纹路跟随各自的主笔画，固定间距和断点使预览与导出一致。
    for(let j=0;j<19;j++){
      brush.save();
      const offset=(j-9)*.85;
      brush.translate(offset,offset*.78);
      brush.lineWidth=j%5===0?1.12:.56;
      brush.globalAlpha=j%4===0 ? .82 : .38;
      brush.setLineDash([1+j%4,2+j%7,10+j%11,6+j%9,2,11]);
      brush.lineDashOffset=j*17;
      brush.stroke(fibers);
      brush.restore();
    }
    brush.restore();
    brush.translate(step,0);
  }
  c.drawImage(layer,c.textAlign==='right'?x-layer.width:x,baseline-124*scale);
  return layer.width;
}
