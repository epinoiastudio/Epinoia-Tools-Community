// Orthographic projection onto a 640 × 504 stage. One shared rounded profile
// becomes a continuous stack of sections, each sampled at a different phase.
export type Pointer = {x:number;y:number;weight:number};
const {sin,cos,PI}=Math;
const count=37;
const dark={
  glass:['#403086','#1a1437','#282053','#100d20','#352670'],
  rib:['#21184a','#090717','#181130','#090718','#261955'],
  edge:['#7353ee','#c1acff','#6044be','#382875','#a08cff','#51349a','#bfafff'],
  seam:'#44318a',grid:'#c2adff',spark:'#ffffff',shine:'#f0e9ff',shadow:'#09051e',
};
const light={
  glass:['#b8acff','#fbfaff','#eee8ff','#d0bfff','#c8bcff'],
  rib:['#d4caff','#f8f6ff','#c6b7fc','#eeeaff','#cec4ff'],
  edge:['#7656db','#fff','#946ff3','#b3a5f8','#7152ee','#b7aaff','#7653d4'],
  seam:'#af97ed',grid:'#7a54dd',spark:'#5633c9',shine:'#ffffff',shadow:'#683cd5',
};
type Palette=typeof dark;

// Only build intermediate inks during the brief theme fade.
function blend(t:number):Palette{
  function mix(a:string,b:string){
    const from=parseInt(a.slice(1),16),to=parseInt(b.slice(1),16);
    const channel=(bits:number)=>Math.round(((from>>bits)&255)*(1-t)+((to>>bits)&255)*t);
    return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
  }
  const ramp=(key:'glass'|'rib'|'edge')=>dark[key].map((c,i)=>mix(c,light[key][i]));
  return {
    glass:ramp('glass'),rib:ramp('rib'),edge:ramp('edge'),
    seam:mix(dark.seam,light.seam),grid:mix(dark.grid,light.grid),
    spark:mix(dark.spark,light.spark),shine:mix(dark.shine,light.shine),shadow:mix(dark.shadow,light.shadow),
  };
}

export function createStack(ctx:CanvasRenderingContext2D){
  const profile=new Path2D();
  profile.roundRect(-169,-169,338,338,46);
  const inset=new Path2D();
  inset.roundRect(-164,-164,328,328,42);
  const grid=new Path2D();
  for(let xy=-144;xy<=144;xy+=16){
    grid.moveTo(xy,-164);grid.lineTo(xy,164);
    grid.moveTo(-164,xy);grid.lineTo(164,xy);
  }
  const tile=new Path2D();
  tile.roundRect(-24,-24,48,48,16);
  const star=new Path2D('M0 -25 C3 -12 12 -3 25 0 C12 3 3 12 0 25 C-3 12 -12 3 -25 0 C-12 -3 -3 -12 0 -25 Z');
  const {canvas}=ctx;
  function gradient(x:number,y:number,u:number,v:number,colors:string[]){
    const g=ctx.createLinearGradient(x,y,u,v);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  // Gradients stay in object space. No blur filters, image reads or DOM
  // measurements are needed inside the animation loop.
  function paints(p:Palette){
    return {
      glass:gradient(-130,-170,110,180,p.glass),
      rib:gradient(-200,-135,170,170,p.rib),
      rim:gradient(-205,174,205,-174,p.edge),
      side:gradient(-35,8,35,-8,p.edge),
      tiles:[
        gradient(-27,5,21,-4,['#b7a0ff','#e1d6ff','#fefeff']),
        gradient(-22,20,16,-24,['#6440e7','#9767ff','#d8bcff']),
        gradient(-26,12,16,-22,['#3412b5','#6941ff','#a88aff']),
      ],
    };
  }
  const inks={light:paints(light),dark:paints(dark)};
  const layers=Array.from({length:count},(_,i)=>({z:i/(count-1),end:i===0||i===count-1}));
  return (time:number,pointer:Pointer,tint:number)=>{
    const p=tint===1?light:tint===0?dark:blend(tint);
    const paint=p===light?inks.light:p===dark?inks.dark:paints(p);
    const t=time*PI/6;
    const dx=pointer.weight*pointer.x,dy=pointer.weight*pointer.y;
    const zoom=canvas.width/640;
    ctx.setTransform(zoom,0,0,canvas.height/504,0,0);
    ctx.clearRect(0,0,640,504);
    const top=151+5*sin(t*2)-dy*6;
    const pitch=.48+.025*cos(t)-dy*.035;
    const travel=sin(t-.25)*125+dx*75;
    const gleam=gradient(travel-119,0,travel+119,0,['#ffffff00','#ffffff02','#ffffff25','#ffffff03','#ffffff00']);
    const flash=gradient(travel-65,0,travel+65,0,['#ffffff00',p.shine,'#ffffff00']);
    // Paint from the bottom. The upper faces hide the back edges naturally.
    for(let i=count-1;i>=0;i--){
      const {z,end}=layers[i];
      const wave=sin(PI*z);
      const shift=sin(t*2-PI*z*2);
      const x=320+wave*16*cos(t-4*z)+dx*(z-.5)*36;
      const y=top+z*(199-7*sin(2*t))+wave*shift*6;
      const a=PI*.25+.115*sin(t)+z*1.52+wave*.47*sin(t-4*z)+dx*(.18-.32*z);
      const scale=1-wave*(.11+.065*cos(t*2-3*z));
      const c=cos(a)*scale,s=sin(a)*scale;
      ctx.save();
      ctx.translate(x,y);
      ctx.transform(c,s*pitch,-s,c*pitch,0,0);
      ctx.fillStyle=i===0?paint.glass:paint.rib;
      ctx.fill(profile);
      ctx.lineWidth=end?2.45:1.55;
      ctx.strokeStyle=paint.rim;
      ctx.globalAlpha=end?1:.64+.24*cos(z*10-t*2);
      ctx.stroke(profile);
      ctx.lineWidth=end?2.4:1.6;
      ctx.strokeStyle=flash;
      ctx.stroke(profile);
      ctx.globalAlpha=1;
      if(i===0){
        ctx.strokeStyle=p.seam;ctx.lineWidth=1;ctx.stroke(inset);
        ctx.save();ctx.clip(inset);
        ctx.strokeStyle=p.grid;ctx.lineWidth=.65;ctx.globalAlpha=.22;ctx.stroke(grid);
        ctx.globalAlpha=1;ctx.fillStyle=gleam;ctx.fill(inset);
        ctx.restore();
        ctx.scale(1.98,1.98);
        for(let tileIndex=0;tileIndex<4;tileIndex++){
          ctx.save();
          ctx.translate(tileIndex===0||tileIndex===1?-28:28,tileIndex===0||tileIndex===3?-28:28);
          const shape=tileIndex===3?star:tile;
          const depth=5+1.5*sin(t*2-tileIndex*.8)+pointer.weight*2;
          const offset=(v:number)=>ctx.translate(-sin(a)*v,-cos(a)*v);
          ctx.fillStyle=p.shadow;ctx.globalAlpha=.38;ctx.fill(shape);ctx.globalAlpha=1;
          ctx.fillStyle=paint.side;
          for(let k=0;k<6;k++){offset(depth/6);ctx.fill(shape)}
          ctx.fillStyle=paint.tiles[tileIndex]??p.spark;ctx.fill(shape);
          ctx.strokeStyle=tileIndex===3?p.spark:p.shine;ctx.lineWidth=.65;ctx.stroke(shape);
          ctx.restore();
        }
      }
      ctx.restore();
    }
  };
}
