// Two bands share their ends but turn in opposite directions at the crossing.
const steps=100;
const makeBand=(start:number)=>Array.from({length:steps+1},(_,i)=>{
  const t=start+Math.PI*i/steps;
  const c=Math.cos(t),s=Math.sin(t),s2=Math.sin(2*t),c2=Math.cos(2*t);
  return {
    x:290+211*c+14*c2, y:160+71*s2-39*c,
    c,s,s2,c2, dx:0,dy:0
  };
});

export function paintWeave(canvas:HTMLCanvasElement){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const front=makeBand(0),back=makeBand(Math.PI);
  const drawBand=(band:typeof front,near:boolean,phase:number,light:boolean)=>{
    const a=Math.sin(phase), b=Math.cos(phase);
    for(const p of band){
      p.dx=41*(p.c*b-p.s*a);
      p.dy=39*(p.s2*b+p.c2*a)+9*p.c;
    }
    const ink=ctx.createLinearGradient(64,78,544,242);
    const gleam=.5+.22*Math.sin(phase+(near?0:Math.PI));
    ink.addColorStop(0,light?'#7654dc':'#b8a4ff');
    ink.addColorStop(gleam-.22,light?'#a699ee':'#6441cb');
    ink.addColorStop(gleam,light?'#532ec3':'#ede7ff');
    ink.addColorStop(gleam+.22,light?'#9987ed':'#8060ed');
    ink.addColorStop(1,light?'#5836bf':'#c6b5ff');

    // The front fold masks only the intersection, leaving the loops hollow.
    if(near){
      ctx.beginPath();
      for(let i=33;i<=67;i++){
        const p=band[i];
        ctx.lineTo(p.x-p.dx,p.y-p.dy);
      }
      for(let i=67;i>=33;i--){
        const p=band[i];
        ctx.lineTo(p.x+p.dx,p.y+p.dy);
      }
      ctx.fillStyle=light?'#f8f7fd':'#000';
      ctx.fill();
    }
    ctx.strokeStyle=ink;
    const lines=canvas.width<340 ? 15 : 23;
    for(let i=0;i<lines;i++){
      const u=2*i/(lines-1)-1;
      ctx.globalAlpha=(near ? .9 : .73)*(.51+.49*u*u);
      ctx.lineWidth=(1.05+.6*u*u)*23/lines;
      ctx.beginPath();
      for(const p of band)ctx.lineTo(p.x+u*p.dx,p.y+u*p.dy);
      ctx.stroke();
    }
    ctx.globalAlpha=1;
  };
  return (time:number,theme:string)=>{
    const phase=.77+time*Math.PI/12;
    ctx.setTransform(canvas.width/600,0,0,canvas.height/320,0,0);
    ctx.clearRect(0,0,600,320);
    drawBand(back,false,phase,theme==='light');
    drawBand(front,true,phase,theme==='light');
  };
}
