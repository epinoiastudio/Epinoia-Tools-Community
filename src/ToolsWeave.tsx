import {useLayoutEffect,useRef} from 'react';
import {Pause,Play} from 'lucide-react';
import {createStack} from './stack';
import {useDecorativeMotion} from './motion';

export function MotionButton({size=15}:{size?:number}){
  const {paused,toggle,reduced}=useDecorativeMotion();
  if(reduced)return null;
  const Icon=paused?Play:Pause;
  return <button className="motion-button" type="button" onClick={toggle}
    aria-label={paused?'Riproduci animazione':'Pausa animazione'}>
    <Icon size={size} fill="currentColor"/>
  </button>;
}

export function ToolsStack(){
  const ref=useRef<HTMLCanvasElement>(null);
  const {paused}=useDecorativeMotion();
  const control=useRef<(pause:boolean)=>void>(null);
  useLayoutEffect(()=>{
    const canvas=ref.current,ctx=canvas?.getContext('2d');
    if(!canvas||!ctx)return;
    const draw=createStack(ctx),root=document.documentElement;
    const pointer={x:0,y:0,weight:0},target={...pointer};
    let frame=0,last=0,deadline=0,time=0;
    let visible=false,stopped=true;
    const light=()=>root.dataset.theme==='light'?1:0;
    let tint=light();
    const paint=()=>draw(time,pointer,tint);
    const recolor=()=>{
      if(stopped||!visible||document.hidden){tint=light();paint()}
    };
    const tick=(now:number)=>{
      if(now>=deadline-1){
        const dt=Math.min(.064,(now-last)/1000);
        const amount=1-Math.exp(-dt*8);
        pointer.x+=(target.x-pointer.x)*amount;
        pointer.y+=(target.y-pointer.y)*amount;
        pointer.weight+=(target.weight-pointer.weight)*amount;
        const delta=light()-tint;
        tint+=Math.sign(delta)*Math.min(Math.abs(delta),dt/.26);
        time+=dt;last=now;
        deadline=Math.max(deadline+1000/60,now+1000/120);
        paint();
      }
      frame=requestAnimationFrame(tick);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);
      last=deadline=performance.now();
      if(visible&&!stopped&&!document.hidden)frame=requestAnimationFrame(tick);
      else if(tint!==light())recolor();
    };
    function resize(){
      if(!canvas)return;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(1050000/(w*h)));
      const width=Math.round(w*ratio),height=Math.round(h*ratio);
      if(canvas.width!==width||canvas.height!==height||!last){
        canvas.width=width;canvas.height=height;paint();
      }
    }
    function follow(event:PointerEvent){
      if(stopped||event.pointerType==='touch'||!canvas)return;
      target.x=event.offsetX/canvas.clientWidth*2-1;
      target.y=event.offsetY/canvas.clientHeight*2-1;
      target.weight=1;
    }
    const leave=()=>{target.weight=0};
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    const size=new ResizeObserver(resize);
    const palette=new MutationObserver(recolor);
    view.observe(canvas);
    size.observe(canvas);
    palette.observe(root,{attributes:true,attributeFilter:['data-theme']});
    document.addEventListener('visibilitychange',sync);
    canvas.addEventListener('pointermove',follow);
    canvas.addEventListener('pointerleave',leave);
    control.current=pause=>{stopped=pause;sync()};
    resize();
    return ()=>{
      control.current=null;
      cancelAnimationFrame(frame);
      view.disconnect();size.disconnect();palette.disconnect();
      document.removeEventListener('visibilitychange',sync);
      canvas.removeEventListener('pointermove',follow);
      canvas.removeEventListener('pointerleave',leave);
    };
  },[]);
  useLayoutEffect(()=>control.current?.(paused),[paused]);
  return <div className="stack-stage">
    <canvas ref={ref} width={640} height={504} aria-hidden="true"/>
    <MotionButton/>
  </div>;
}
