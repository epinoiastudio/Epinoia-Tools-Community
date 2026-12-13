import {useEffect, type ReactNode, type RefObject} from 'react';
import {ArrowLeft} from 'lucide-react';

type Props = {
  title:string;
  desc:string;
  back:()=>void;
  heading:RefObject<HTMLHeadingElement|null>;
  icon:ReactNode;
  busy?:boolean;
};

const strands = Array.from({length:18},(_,i)=>
  <path key={i} d={`M${6+4*i} ${90-4*i} C${92+i*3} ${122-i*5} ${140+i*2} ${-59+i*8} ${212+i*3} ${15+i*4}`}/>
);

export function ToolHeader({title,desc,back,heading,icon,busy}:Props){
  useEffect(()=>{heading.current?.focus({preventScroll:true})},[heading]);
  return <div className="utility-heading">
    <button className="text-button back" onClick={back} disabled={busy}><ArrowLeft size={15}/> Strumenti</button>
    <div className="utility-title">
      <span className="tool-icon" aria-hidden="true">{icon}</span>
      <div><h1 ref={heading} tabIndex={-1}>{title}<span className="brand-dot">.</span></h1><p>{desc}</p></div>
      <svg className="tool-strands" viewBox="0 0 270 110" fill="none" stroke="currentColor" aria-hidden="true">{strands}</svg>
    </div>
  </div>;
}
