import {createContext,useContext,useLayoutEffect,useState,type ReactNode} from 'react';

// Keep the visitor's choice across client-side navigation. The operating
// system can temporarily suppress motion without overwriting that choice.
const Motion=createContext({reduced:false,paused:false,toggle:()=>{}});
export const useDecorativeMotion=()=>useContext(Motion);

export function MotionProvider({children}:{children:ReactNode}){
  const [media]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)'));
  const [reduced,setReduced]=useState(media.matches);
  const [stopped,setStopped]=useState(false);
  const paused=reduced||stopped;
  useLayoutEffect(()=>{
    const sync=()=>setReduced(media.matches);
    media.addEventListener('change',sync);
    return ()=>media.removeEventListener('change',sync);
  },[media]);
  useLayoutEffect(()=>{
    const root=document.documentElement;
    root.toggleAttribute('data-motion-paused',paused);
    return ()=>root.removeAttribute('data-motion-paused');
  },[paused]);
  return <Motion.Provider value={{reduced,paused,toggle:()=>setStopped(value=>!value)}}>{children}</Motion.Provider>;
}
