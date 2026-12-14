import {useState,lazy,Suspense} from 'react';
import {ContactRound} from 'lucide-react';
import type {Profile} from './profile';
import type {Brand} from './workspaceModel';
import type {Quote} from './model';

export type ProfileProps={document?:Quote;kit?:Brand;apply:(value:Profile)=>void};
const ProfileDialog=lazy(()=>import('./ProfileDialog'));

export function ProfileControl(props:ProfileProps){
 const [open,setOpen]=useState(false);
 return <div className="profile-control">
  <button type="button" className="text-button" aria-haspopup="dialog" onClick={()=>setOpen(true)}>
   <ContactRound size={17}/> Profilo attività
  </button>
  {open&&<Suspense fallback={<small role="status">Apertura…</small>}>
   <ProfileDialog {...props} close={()=>setOpen(false)}/>
  </Suspense>}
 </div>;
}
