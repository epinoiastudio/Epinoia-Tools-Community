import {DocumentPreview,type PreviewPaper} from './DocumentPreview';
import {locale} from './locale';
import {orderArchive} from './sessionModel';
import {useId,useEffect,useRef,useState,type RefObject} from 'react';
import {Ellipsis,FolderOpen,FileText,ReceiptText,Calculator,QrCode,Image as ImageIcon,Palette,CalendarDays,Plus,Upload,Download,Copy,Trash2,ArrowRight,PenLine,Search,ShieldCheck,X} from 'lucide-react';
import {type Quote,documentName,validateImport,uid,calculate,money} from './model';
import {listDrafts,listWorks,saveDraft,saveWork,deleteDraft,deleteWork,download,logoFromFile} from './storage';
import {workKinds,workLabels,archiveName,makeWork,validateWork,type WorkEntry,type WorkKind} from './archiveModel';
import {validateBrand} from './workspaceModel';
type Kind='quote'|'proforma'|WorkKind;
type Entry={id:string;kind:'quote'|'proforma';q:Quote;name:string;detail:string;updatedAt?:string}|{id:string;kind:WorkKind;w:WorkEntry;name:string;detail:string;updatedAt?:string};
const groups=[{name:'Documenti',kinds:['quote','proforma']},{name:'Business',kinds:['price','planner']},{name:'Design e web',kinds:['qr','images','brand']}] as {name:string;kinds:Kind[]}[];
const labels:Record<Kind,string>={quote:'Preventivi',proforma:'Pro forma',...workLabels};
const icons={quote:FileText,proforma:ReceiptText,price:Calculator,qr:QrCode,images:ImageIcon,brand:Palette,planner:CalendarDays};
const documentEntry=(q:Quote):Entry=>({id:q.id,kind:q.kind??'quote',q,updatedAt:q.updatedAt,name:q.archiveName||q.title||q.client.name||documentName(q)+' senza titolo',detail:[documentName(q),q.client.name,q.number,money(calculate(q).total)].filter(Boolean).join(' · ')});
const workEntry=(w:WorkEntry):Entry=>({id:w.id,kind:w.kind,w,updatedAt:w.updatedAt,name:w.name,detail:workLabels[w.kind]+(w.kind==='images'?' · Solo impostazioni':w.kind==='qr'?' · Contenuto e stile':'')});
async function cleanLogo(logo:string){const bytes=Uint8Array.from(atob(logo.split(',')[1]),c=>c.charCodeAt(0));return logoFromFile(new File([bytes],'logo.png',{type:'image/png'}))}
function ArchiveActions({entry,children}:{entry:Entry;children:React.ReactNode}){
 const [open,setOpen]=useState(false);
 const id=useId(),toggle=useRef<HTMLButtonElement>(null),root=useRef<HTMLDivElement>(null);
 function close(){
  toggle.current?.focus({preventScroll:true});
  setOpen(false);
 }
 useEffect(()=>{
  if(!open)return;
  const outside=(ev:Event)=>{
   if(ev.target instanceof Node&&!root.current?.contains(ev.target))setOpen(false);
  };
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')close()};
  document.addEventListener('keydown',escape);
  document.addEventListener('pointerdown',outside);
  document.addEventListener('focusin',outside);
  return ()=>{
   document.removeEventListener('keydown',escape);
   document.removeEventListener('pointerdown',outside);
   document.removeEventListener('focusin',outside);
  };
 },[open]);
 return <div ref={root} className="archive-options">
  <button ref={toggle} type="button" className="icon-btn" title="Altro" aria-label={(locale==='en'?'More actions for ':'Altre azioni per ')+entry.name}
   aria-controls={id} aria-expanded={open} onClick={()=>setOpen(!open)}><Ellipsis size={19}/></button>
  <div className="archive-more" id={id} hidden={!open} onClick={ev=>{if((ev.target as Element).closest('button'))close()}}>
   {children}
  </div>
 </div>;
}

export function ArchivePage({Paper,heading,onNew,onOpenQuote,onOpenWork,onQuoteChange,onWorkChange}:{Paper:PreviewPaper;heading:RefObject<HTMLHeadingElement|null>;onNew:(kind:Kind)=>void;onOpenQuote:(q:Quote)=>void;onOpenWork:(w:WorkEntry)=>void;onQuoteChange:(q:Quote,deleted:boolean)=>void;onWorkChange:(w:WorkEntry,deleted:boolean)=>void}){
 const [preview,setPreview]=useState<Extract<Entry,{q:Quote}>|null>(null);
 const [entries,setEntries]=useState<Entry[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState(''),[search,setSearch]=useState(''),[filter,setFilter]=useState<'all'|Kind>('all'),[choose,setChoose]=useState(false),[rename,setRename]=useState<{key:string;name:string}|null>(null),[busy,setBusy]=useState(false);
 const file=useRef<HTMLInputElement>(null),lock=useRef(false),mounted=useRef(false);
 const refresh=async()=>{const [docs,works]=await Promise.all([listDrafts(),listWorks()]);if(mounted.current)setEntries(orderArchive([...docs.map(documentEntry),...works.map(workEntry)]))};
 useEffect(()=>{mounted.current=true;heading.current?.focus({preventScroll:true});refresh().catch(()=>{if(mounted.current)setError('Archivio non accessibile. I dati non sono stati eliminati.')}).finally(()=>{if(mounted.current)setLoading(false)});return()=>{mounted.current=false}},[]);
 const action=async(fn:()=>Promise<void>,message:string)=>{if(lock.current)return;lock.current=true;setBusy(true);setError('');setNotice('');try{await fn();await refresh();if(mounted.current)setNotice(message)}catch(e){if(mounted.current)setError(e instanceof Error?e.message:'Operazione non riuscita.')}finally{lock.current=false;if(mounted.current)setBusy(false)}};
 const idOf=(e:Entry)=>e.kind+':'+e.id;
 const visible=entries.filter(e=>(filter==='all'||e.kind===filter)&&[e.name,e.detail,labels[e.kind]].join(' ').toLocaleLowerCase(locale).includes(search.trim().toLocaleLowerCase(locale)));
 const doRename=(e:Entry)=>action(async()=>{const name=archiveName(rename?.name);if('q'in e){const q={...e.q,archiveName:name};await saveDraft(q);onQuoteChange(q,false)}else{const w={...e.w,name,updatedAt:new Date().toISOString()};await saveWork(w);onWorkChange(w,false)}setRename(null)},'Nome aggiornato.');
 const duplicate=(e:Entry)=>action(async()=>{const name=(e.name.slice(0,112)+' · copia').slice(0,120);if('q'in e)await saveDraft({...e.q,id:uid(),archiveName:name,number:'',items:e.q.items.map(i=>({...i,id:uid()}))});else await saveWork(makeWork(e.w.kind,name,e.w.data))},'Copia aggiunta all’archivio.');
 const remove=(e:Entry)=>{if(!window.confirm('Eliminare “'+e.name+'” dall’archivio locale? I file già scaricati non verranno rimossi.'))return;void action(async()=>{if('q'in e){await deleteDraft(e.id);onQuoteChange(e.q,true)}else{await deleteWork(e.id);onWorkChange(e.w,true)}},'Lavoro eliminato.')};
 const backup=(e:Entry)=>download(new Blob([JSON.stringify('q'in e?e.q:e.w,null,2)],{type:'application/json'}),'epinoia-'+e.kind+'-'+e.id.replace(/[^a-zA-Z0-9_-]/g,'').slice(0,60)+'.json');
 const importFile=async(f:File)=>{if(f.size>8*1024*1024)throw Error('File troppo grande.');const raw=JSON.parse(await f.text());if(raw&&typeof raw==='object'&&Array.isArray(raw.phases)){await saveWork(makeWork('planner',String(raw.name||'Piano importato').slice(0,120),raw));return}if(raw&&typeof raw==='object'&&Array.isArray(raw.colors)){const b=validateBrand(raw);if(b.logo)b.logo=await cleanLogo(b.logo);await saveWork(makeWork('brand',b.name.trim()||'Kit importato',b));return}if(raw&&workKinds.includes(raw.kind)&&'data'in raw){const w=validateWork(raw);if(w.kind==='brand'){const b=validateBrand(w.data);if(b.logo)b.logo=await cleanLogo(b.logo);w.data=b}await saveWork(makeWork(w.kind,w.name,w.data));return}const q=validateImport(raw);if(q.logo)q.logo=await cleanLogo(q.logo);await saveDraft(q)};
 return <section className="simple-page archive-page"><span className="eyebrow">ARCHIVIO / LOCALE</span><h1 ref={heading} tabIndex={-1}>Il tuo archivio<span className="brand-dot">.</span></h1><p>Ritrova, modifica e riutilizza i lavori che hai scelto di salvare su questo dispositivo.</p><div className="actions"><button className="primary" aria-expanded={choose} onClick={()=>setChoose(v=>!v)}><Plus size={17}/> Nuovo</button><button className="secondary" disabled={busy} onClick={()=>file.current?.click()}><Upload size={17}/> Importa JSON</button><input hidden ref={file} type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void action(()=>importFile(f),'Lavoro importato nell’archivio.')}}/></div>
 {choose&&<div className="archive-chooser"><div className="archive-chooser-head"><h2>Cosa vuoi creare?</h2><button className="icon-btn" aria-label="Chiudi scelta strumenti" onClick={()=>setChoose(false)}><X size={19}/></button></div>{groups.map(g=><div key={g.name}><span className="eyebrow">{g.name}</span><div className="archive-choice-grid">{g.kinds.map(k=>{const Icon=icons[k];return <button key={k} className="secondary" onClick={()=>{setChoose(false);onNew(k)}}><Icon size={18}/>{labels[k]}<ArrowRight size={14}/></button>})}</div></div>)}</div>}
 {error&&<p className="utility-error" role="alert">{error}</p>}{notice&&<p className="hint" role="status">{notice}</p>}{loading?<p role="status">Apertura archivio…</p>:!entries.length?<div className="empty"><FolderOpen size={38}/><h3>Nessun lavoro salvato</h3><p>Apri uno strumento e scegli Salva nell’archivio. I tuoi lavori appariranno qui.</p><button className="secondary" onClick={()=>setChoose(true)}>Scegli uno strumento <ArrowRight size={15}/></button></div>:<><div className="archive-toolbar"><label className="field archive-search"><span>Cerca nei tuoi lavori</span><div><Search size={17}/><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Nome, cliente o strumento…"/></div></label><label className="field"><span>Tipo di lavoro</span><select value={filter} onChange={e=>setFilter(e.target.value as 'all'|Kind)}><option value="all">Tutti · {entries.length}</option>{groups.flatMap(g=>g.kinds).map(k=><option key={k} value={k}>{labels[k]} · {entries.filter(e=>e.kind===k).length}</option>)}</select></label></div><p className="hint">{visible.length} lavori</p><div className="draft-list">{visible.map(e=>{const Icon=icons[e.kind];return <div className="draft-card archive-row" key={idOf(e)}>{'q'in e?
  <button className="archive-thumb" type="button" onClick={()=>setPreview(e)} aria-label={'Anteprima · '+e.name} aria-haspopup="dialog">
   <span style={{borderColor:e.q.accent}}>
    {e.q.logo&&<img loading="lazy" decoding="async" alt="" src={e.q.logo}/>}
    <b>{e.kind==='proforma'?'PF':'PR'}</b>
    <i style={{background:e.q.accent}}/>{e.q.items.slice(0,3).map((_,i)=><i key={i}/>)}
   </span>
  </button>:<span className="tool-icon"><Icon size={22}/></span>}<div className="archive-row-copy">{rename?.key===idOf(e)?<form className="archive-rename" onSubmit={ev=>{ev.preventDefault();void doRename(e)}}><input aria-label="Nuovo nome" autoFocus maxLength={120} required value={rename.name} onChange={ev=>setRename({...rename,name:ev.target.value})}/><button className="secondary compact" disabled={busy}>Salva</button><button type="button" className="text-button" onClick={()=>setRename(null)}>Annulla</button></form>:<><b>{e.name}</b><p>{e.detail}</p></>}</div><div className="archive-row-actions">{'q'in e&&<button type="button" className="text-button compact" aria-haspopup="dialog" disabled={busy} onClick={()=>setPreview(e)}>Anteprima</button>}<button className="secondary compact" disabled={busy} onClick={()=>{if('q'in e)onOpenQuote(e.q);else{try{onOpenWork(validateWork(e.w))}catch(err){setError(err instanceof Error?err.message:'Lavoro non valido.')}}}}>Apri <ArrowRight size={15}/></button>
 <ArchiveActions entry={e}>
  <button type="button" disabled={busy} onClick={()=>setRename({key:idOf(e),name:e.name})}><PenLine size={16}/>Rinomina</button>
  <button type="button" disabled={busy} onClick={()=>void duplicate(e)}><Copy size={16}/>Duplica</button>
  <button type="button" onClick={()=>backup(e)}><Download size={16}/>Esporta JSON</button>
  <button type="button" className="danger" disabled={busy} onClick={()=>remove(e)}><Trash2 size={16}/>Elimina</button>
 </ArchiveActions>
</div></div>})}{!visible.length&&<p className="hint">Nessun risultato. Prova un altro filtro.</p>}</div></>}
 {preview&&<DocumentPreview q={preview.q} name={preview.name} Paper={Paper} close={()=>setPreview(null)} open={()=>onOpenQuote(preview.q)}/>}
 <div className="utility-tip archive-privacy"><ShieldCheck size={19}/><p>Salvataggio solo su richiesta, sul dispositivo. I dati non sono sincronizzati né cifrati. Esporta JSON per conservare una copia; le ricette immagini non includono foto e i QR Wi-Fi non conservano password.</p></div></section>
}
