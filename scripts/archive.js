// JPG 已经压缩，直接按 ZIP 的 Store 模式打包，避免浏览器阻止连续下载。
function archive(files){
  const local=[],central=[];
  const table=Uint32Array.from({length:256},(_,n)=>{
    for(let j=0;j<8;j++)n=(n>>>1)^((n&1)?0xedb88320:0);
    return n;
  });
  let pos=0;
  const now=new Date();
  const date=(now.getFullYear()-1980)*512+(now.getMonth()+1)*32+now.getDate();
  const time=now.getHours()*2048+now.getMinutes()*32+(now.getSeconds()>>1);
  for(const {name,bytes} of files){
    const file=new TextEncoder().encode(name);
    let crc=0xffffffff;
    for(const b of bytes)crc=table[(crc^b)&255]^(crc>>>8);
    const head=new DataView(new ArrayBuffer(30));
    head.setUint32(0,0x04034b50,true);
    head.setUint16(4,20,true);head.setUint16(6,0x800,true);
    head.setUint16(10,time,true);head.setUint16(12,date,true);
    head.setUint32(14,crc^0xffffffff,true);
    head.setUint32(18,bytes.length,true);head.setUint32(22,bytes.length,true);
    head.setUint16(26,file.length,true);
    local.push(head,file,bytes);
    const entry=new DataView(new ArrayBuffer(46));
    entry.setUint32(0,0x02014b50,true);entry.setUint16(4,20,true);
    new Uint8Array(entry.buffer).set(new Uint8Array(head.buffer,4),6);
    entry.setUint32(42,pos,true);
    central.push(entry,file);
    pos+=30+file.length+bytes.length;
  }
  const end=new DataView(new ArrayBuffer(22));
  end.setUint32(0,0x06054b50,true);
  end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
  end.setUint32(12,central.reduce((sum,b)=>sum+b.byteLength,0),true);
  end.setUint32(16,pos,true);
  return new Blob([...local,...central,end],{type:'application/zip'});
}
