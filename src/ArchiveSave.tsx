import {useEffect,useRef,useState} from 'react';
import {FolderOpen,Copy,LoaderCircle} from 'lucide-react';
import {makeWork,type WorkEntry,type WorkKind} from './archiveModel';
import {saveWork} from './storage';
export type ArchiveProps={archiveEntry?:WorkEntry;onArchived?:(entry:WorkEntry)=>void;onArchiveReset?:()=>void;onDirty?:(dirty:boolean)=>void};
export function ArchiveSave({kind,data,defaultName,archiveEntry,onArchived,disabled=false,hint}:{kind:WorkKind;data:unknown;defaultName:string;disabled?:boolean;hint?:string}&ArchiveProps){
 const [name,setName]=useState(archiveEntry?.name??''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);const guard=useRef(false);const entry=archiveEntry;
 useEffect(()=>{setName(entry?.name??'')},[entry?.id]);
 const save=async(copy=false)=>{if(guard.current||disabled)return;guard.current=true;setBusy(true);setNotice('');try{const next=makeWork(kind,(name.trim()||defaultName).slice(0,120),data,copy?undefined:entry?.id);await saveWork(next);setName(next.name);onArchived?.(next);setNotice(copy?'Copia salvata nell’archivio.':'Lavoro salvato nell’archivio locale.')}catch(e){setNotice(e instanceof Error?e.message:'Salvataggio non riuscito.')}finally{guard.current=false;setBusy(false)}};
 return <div className="archive-save"><span className="eyebrow">ARCHIVIO LOCALE</span><label className="field"><span>Nome del lavoro</span><input value={name} onChange={e=>setName(e.target.value)} placeholder={defaultName} maxLength={120}/></label>{hint&&<p className="hint">{hint}</p>}<button className="secondary" disabled={disabled||busy} onClick={()=>void save()}>{busy?<LoaderCircle size={16} className="spin"/>:<FolderOpen size={16}/>} {entry?'Aggiorna lavoro salvato':'Salva nell’archivio'}</button>{entry&&<button className="text-button" disabled={disabled||busy} onClick={()=>void save(true)}><Copy size={15}/> Salva come copia</button>}{notice&&<p className="hint" role="status">{notice}</p>}</div>
}
