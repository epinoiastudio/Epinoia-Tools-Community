import {useLayoutEffect,useRef,useState} from 'react';
import {X} from 'lucide-react';
import {profileKey,readProfile,fromDocument,fromKit,type Profile} from './profile';
import type {ProfileProps} from './ProfileControl';

export default function ProfileDialog({document:q,kit,apply,close}:ProfileProps&{close:()=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 const [profile,setProfile]=useState<Profile>();
 const [notice,setNotice]=useState('');
 const [blocked,setBlocked]=useState(false);
 useLayoutEffect(()=>{
   const dialog=ref.current!;
   try{
     const raw=localStorage.getItem(profileKey);
     if(raw)setProfile(readProfile(raw));
   }catch{
     setBlocked(true);
     setNotice('Profilo non disponibile. Controlla la memoria del browser.');
   }
   dialog.showModal();
 },[]);
 function save(){
   if(q&&!q.issuer.name.trim()){
     setNotice('Inserisci prima il nome della tua attività.');
     return;
   }
   if(profile&&!window.confirm('Aggiornare il profilo salvato su questo dispositivo?'))return;
   try{
     const next=q?fromDocument(q,profile):fromKit(kit!,profile);
     localStorage.setItem(profileKey,JSON.stringify(next));
     setProfile(next);
     setNotice('Profilo salvato su questo dispositivo.');
   }catch{setNotice('Salvataggio non riuscito. Controlla i dati e lo spazio disponibile.')}
 }
 function remove(){
   if(!window.confirm('Eliminare il profilo da questo browser? I lavori salvati resteranno in archivio.'))return;
   try{
     localStorage.removeItem(profileKey);
     setProfile(undefined);
     setNotice('Profilo eliminato.');
   }catch{setNotice('Impossibile eliminare il profilo.')}
 }
 return <dialog className="modal business-profile" ref={ref} aria-labelledby="profile-title" onClose={close}>
  <header><h2 id="profile-title">Profilo attività</h2>
   <button type="button" className="icon-btn" aria-label="Chiudi" onClick={()=>ref.current?.close()}><X size={18}/></button>
  </header>
  {profile?<div className="profile-summary">
   {profile.brand.logo&&<img src={profile.brand.logo} alt="" width="50" height="50"/>}
   <div><b>{profile.issuer.name||profile.brand.name||'Identità visiva'}</b>
    <div className="profile-colors">{profile.brand.colors.map((color,i)=><i key={i} style={{backgroundColor:color}}/>)}</div>
   </div>
  </div>:!blocked&&<p>Nessun profilo salvato.</p>}
  <p>{q?'Salva o sostituisci i tuoi dati professionali, logo, colore e carattere. I dati del cliente restano fuori dal profilo.':
    kit?'Salva o sostituisci il kit grafico senza cambiare i contatti professionali.':
    'Usa il colore principale del profilo per questo progetto.'}</p>
  <p className="hint">Il profilo resta in questo browser, senza cifratura. Salvalo solo su un dispositivo personale.</p>
  {notice&&<p role="status">{notice}</p>}
  <div className="profile-actions">
   {profile&&<button type="button" className="primary" onClick={()=>{apply(profile);ref.current?.close()}}>
    {q?'Applica ai miei dati e allo stile':kit?'Applica al kit':'Applica colore'}
   </button>}
   {(q||kit)&&<button type="button" className={profile?'secondary':'primary'} disabled={blocked} onClick={save}>
    {profile?'Aggiorna profilo':'Salva profilo'}
   </button>}
   {profile&&<button type="button" className="text-button danger" onClick={remove}>Elimina profilo</button>}
  </div>
 </dialog>;
}
