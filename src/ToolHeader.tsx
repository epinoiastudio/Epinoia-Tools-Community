import {useEffect,useRef, type ReactNode, type RefObject} from 'react';
import type {ToolId} from './ToolShelf';
import {ToolArt} from './ToolArt';
import {MotionButton} from './ToolsWeave';
import {ArrowLeft} from 'lucide-react';

type Props = {
  kind:ToolId;
  title:string;
  desc:string;
  back:()=>void;
  heading:RefObject<HTMLHeadingElement|null>;
  icon:ReactNode;
  busy?:boolean;
};

export function ToolHeader({kind,title,desc,back,heading,icon,busy}:Props){
  const art=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=art.current;
    if(!node)return;
    const view=new IntersectionObserver(([entry])=>node.toggleAttribute('data-visible',entry.isIntersecting));
    view.observe(node);
    return ()=>view.disconnect();
  },[]);
  useEffect(()=>{heading.current?.focus({preventScroll:true})},[heading]);
  return <div className="utility-heading">
    <button className="text-button back" onClick={back} disabled={busy}><ArrowLeft size={15}/> Strumenti</button>
    <div className="utility-title">
      <span className="tool-icon" aria-hidden="true">{icon}</span>
      <div><h1 ref={heading} tabIndex={-1}>{title}<span className="brand-dot">.</span></h1><p>{desc}</p></div>
      <div className="utility-art" ref={art}>
        <ToolArt kind={kind}/>
        <MotionButton size={13}/>
      </div>
    </div>
  </div>;
}
