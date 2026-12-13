import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Pause, Play} from 'lucide-react';
import {paintWeave} from './weave';

const motionQuery = '(prefers-reduced-motion: reduce)';

export function ToolsWeave(){
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused,setPaused] = useState(()=>matchMedia(motionQuery).matches);
  const running = useRef<((value:boolean)=>void)|null>(null);
  useLayoutEffect(()=>{
    const el=canvas.current;
    if(!el)return;
    const paint=paintWeave(el);
    if(!paint)return;
    let frame=0, previous=0, deadline=0, time=0;
    let visible=true, stopped=true;
    const root=document.documentElement;
    const draw=()=>paint(time,root.dataset.theme??'dark');
    const tick=(now:number)=>{
      if(now>=deadline-1){
        time+=Math.min(.067, Math.max(0,now-previous)/1000);
        previous=now;
        deadline=Math.max(deadline+1000/60,now+1000/120);
        draw();
      }
      frame=requestAnimationFrame(tick);
    };
    const sync=()=>{
      cancelAnimationFrame(frame);
      previous=deadline=performance.now();
      if(!stopped && visible && !document.hidden)frame=requestAnimationFrame(tick);
    };
    const resize=()=>{
      const {width,height}=el.getBoundingClientRect();
      if(!width||!height)return;
      const scale=Math.min(devicePixelRatio||1,2,2400/width,Math.sqrt(1500000/(width*height)));
      if(el.width===Math.round(width*scale)&&el.height===Math.round(height*scale))return;
      el.width=Math.round(width*scale);
      el.height=Math.round(height*scale);
      draw();
    };
    const palette=new MutationObserver(draw);
    palette.observe(root,{attributes:true,attributeFilter:['data-theme']});
    const size=new ResizeObserver(resize);
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    const media=matchMedia(motionQuery);
    const preference=()=>setPaused(media.matches);
    document.addEventListener('visibilitychange',sync);
    media.addEventListener('change',preference);
    size.observe(el);
    view.observe(el);
    resize();
    running.current=value=>{stopped=!value;sync()};
    return ()=>{
      running.current=null;
      cancelAnimationFrame(frame);
      view.disconnect();
      size.disconnect();
      palette.disconnect();
      document.removeEventListener('visibilitychange',sync);
      media.removeEventListener('change',preference);
    };
  },[]);
  useEffect(()=>{running.current?.(!paused)},[paused]);
  return <>
    <div className="tools-weave" aria-hidden="true"><canvas ref={canvas}/></div>
    <button className="weave-toggle" type="button" onClick={()=>setPaused(v=>!v)}
      aria-label={paused?'Riproduci animazione':'Pausa animazione'}>
      {paused?<Play size={16} fill="currentColor"/>:<Pause size={16} fill="currentColor"/>}
    </button>
  </>;
}
