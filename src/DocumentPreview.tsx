import {useLayoutEffect,useRef,type ComponentType} from 'react';
import {X} from 'lucide-react';
import type {Quote} from './model';

export type PreviewPaper=ComponentType<{q:Quote}>;
export function DocumentPreview({q,name,Paper,close,open}:{
 q:Quote;name:string;Paper:PreviewPaper;close:()=>void;open:()=>void
}){
 const ref=useRef<HTMLDialogElement>(null);
 useLayoutEffect(()=>{ref.current?.showModal()},[]);
 return <dialog ref={ref} className="archive-preview" aria-labelledby="preview-title" onClose={close}>
  <header>
   <div><small>Anteprima</small><h2 id="preview-title">{name}</h2></div>
   <button type="button" className="secondary compact" onClick={()=>{ref.current?.close();open()}}>Apri</button>
   <button type="button" className="icon-btn" aria-label="Chiudi" onClick={()=>ref.current?.close()}><X size={20}/></button>
  </header>
  <div className="paper-stage" tabIndex={0}><Paper q={q}/></div>
 </dialog>;
}
