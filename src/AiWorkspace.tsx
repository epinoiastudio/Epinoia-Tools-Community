import {useRef,useState,type RefObject} from 'react';
import {BrainCircuit,Check,Copy,Download,FileText,Layers3,MessageSquare,RotateCcw,ShieldCheck,Sparkles,Upload,ArrowRight} from 'lucide-react';
import {ToolHeader} from './ToolHeader';
import {ArchiveSave,type ArchiveProps} from './ArchiveSave';
import {useWorkDirty} from './useWorkDirty';
import {download} from './storage';
import {emptyAiMemory,exampleAiMemory,memoryFields,memoryLabels,memoryLimit,memoryFileLimit,memoryProblem,memoryText,readAiMemoryJSON,validateAiMemory,type AiMemory} from './aiMemory';
import {tr} from './locale';
import './aiWorkspace.css';

type Props={back:()=>void;heading:RefObject<HTMLHeadingElement|null>}&ArchiveProps;
const descriptions={objective:'Cosa vuoi ottenere?',instructions:'Regole, preferenze e vincoli da rispettare.',progress:'Cosa è già stato fatto?',next_steps:'Cosa deve fare la prossima IA?'};
function initial(entry:Props['archiveEntry']):AiMemory{
 try{return entry?.kind==='ai'?validateAiMemory(entry.data):emptyAiMemory()}catch{return emptyAiMemory()}
}
export default function AiWorkspace({back,heading,archiveEntry,onArchived,onArchiveReset,onDirty}:Props){
 const [memory,setMemory]=useState<AiMemory>(()=>initial(archiveEntry));
 const [format,setFormat]=useState<'text'|'json'>('text');
 const [notice,setNotice]=useState('');
 const [problem,setProblem]=useState(false);
 const [busy,setBusy]=useState(false);
 const lock=useRef(false),file=useRef<HTMLInputElement>(null);
 const dirty=useWorkDirty(memory,initial(archiveEntry),onDirty);
 const issue=memoryProblem(memory),valid=issue===null,privateIssue=issue==='sensitive';
 const completed=memoryFields.filter(k=>memory[k].trim()).length;
 const count=memoryFields.reduce((n,k)=>n+memory[k].length,0);
 const preview=privateIssue?tr('Anteprima non disponibile finché non rimuovi i possibili dati sensibili.'):format==='text'?memoryText(memory):JSON.stringify(memory,null,2);
 function notify(value:string,error=false){setNotice(value);setProblem(error)}
 function replace(next:AiMemory){
  if(dirty&&!window.confirm('Sostituire la memoria in modifica? Le copie già archiviate restano intatte.'))return false;
  setMemory(next);onArchiveReset?.();notify('');return true;
 }
 async function copy(){
  if(!valid||lock.current)return;
  lock.current=true;setBusy(true);
  try{const clean=validateAiMemory(memory);await navigator.clipboard.writeText(format==='text'?memoryText(clean):JSON.stringify(clean,null,2));notify('Contesto copiato. Incollalo nella chat che vuoi utilizzare.')}
  catch{notify('Copia non disponibile. Seleziona il testo o esporta il JSON.',true)}
  finally{lock.current=false;setBusy(false)}
 }
 function exportMemory(){
  if(!valid||lock.current)return;
  try{download(new Blob([JSON.stringify(validateAiMemory(memory),null,2)],{type:'application/json'}),'epinoia-ai-workspace.json');notify('Esportazione avviata.')}
  catch{notify('Memoria non valida.',true)}
 }
 async function importMemory(input:File){
  if(lock.current)return;lock.current=true;setBusy(true);
  try{
   if(input.size>memoryFileLimit)throw Error('File non valido o troppo grande.');
   const next=readAiMemoryJSON(await input.text());
   if(replace(next))notify('Memoria importata. Controllala prima di salvare.')
  }catch{notify('File non valido o troppo grande.',true)}
  finally{lock.current=false;setBusy(false)}
 }
 return <section className="utility-page ai-workspace">
  <ToolHeader kind="ai" title="AI Workspace" desc="Conserva il contesto, riparti da dove eri rimasto." back={back} heading={heading} icon={<BrainCircuit size={27}/>} busy={busy}/>
  <div className="ai-local-strip"><span><ShieldCheck size={18}/><b>MEMORIA LOCALE</b></span><small>Collegamenti automatici non attivi</small></div>
  <div className="utility-layout ai-layout">
   <div className="utility-card ai-editor">
    <span className="eyebrow">01 / CONTESTO</span><h2>Il tuo progetto</h2>
    <p className="hint ai-intro">Compila la memoria del progetto. Ogni campo ha un limite di 4.000 caratteri.</p>
    <div className="ai-fields">{memoryFields.map((key,i)=><label className="field ai-field" key={key}>
      <span className="ai-field-heading"><span className="ai-index" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><b>{tr(memoryLabels[key])}</b><small>{memory[key].length}/{memoryLimit}</small></span>
      <textarea rows={4} value={memory[key]} placeholder={descriptions[key]} maxLength={memoryLimit} disabled={busy} onChange={e=>{setMemory(v=>({...v,[key]:e.target.value}));notify('')}}/>
     </label>)}</div>
    <div className="actions utility-actions"><button className="secondary" disabled={busy} onClick={()=>replace(exampleAiMemory())}><Sparkles size={16}/> Usa un esempio inventato</button>
     <button className="secondary" disabled={busy} onClick={()=>file.current?.click()}><Upload size={16}/> Importa JSON</button>
     <button className="text-button" disabled={busy} onClick={()=>replace(emptyAiMemory())}><RotateCcw size={15}/> Nuova memoria</button></div>
    <input ref={file} hidden type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void importMemory(f)}}/>
    <div className="ai-privacy"><ShieldCheck size={20}/><p>Non usare password, chiavi API, dati personali o contenuti riservati. Il controllo è indicativo e non garantisce di rilevare tutti i dati sensibili.</p></div>
    {privateIssue&&<p className="utility-error" role="alert">Possibili dati sensibili rilevati. Rimuovili prima di salvare, copiare o esportare.</p>}
    {issue==='empty'&&<p className="hint">Completa almeno l’obiettivo per salvare o esportare.</p>}
    <ArchiveSave kind="ai" data={memory} defaultName="AI Workspace" disabled={!valid||busy} archiveEntry={archiveEntry} onArchived={onArchived} hint="Le copie archiviate restano nel browser, senza cifratura applicativa."/>
   </div>
   <aside className="utility-card utility-result ai-preview">
    <span className="eyebrow">02 / ANTEPRIMA</span><h2>La tua memoria, pronta da passare</h2>
    <div className="ai-capsule">
     <div className="ai-capsule-symbol"><Layers3 size={34} strokeWidth={1.4}/></div>
     <div className="ai-capsule-info"><small>Campi compilati</small><strong>{completed}<span> / 4</span></strong><div className="ai-progress" role="progressbar" aria-label="Campi compilati" aria-valuenow={completed} aria-valuemin={0} aria-valuemax={4}>{memoryFields.map(k=><i key={k} className={memory[k].trim()?'filled':''}/>)}</div></div>
     <div className="ai-capsule-count"><small>Caratteri</small><b>{count.toLocaleString()}</b></div>
    </div>
    <div className="utility-switch" role="group" aria-label="Formato del contesto"><button aria-pressed={format==='text'} onClick={()=>setFormat('text')}><FileText size={15}/> Testo</button><button aria-pressed={format==='json'} onClick={()=>setFormat('json')}>JSON</button></div>
    <pre className="ai-context-preview" aria-label="Anteprima del contesto" tabIndex={0}>{preview}</pre>
    <div className="actions utility-actions"><button className="primary" disabled={!valid||busy} onClick={()=>void copy()}><Copy size={17}/> Copia contesto</button><button className="secondary" disabled={!valid||busy} onClick={exportMemory}><Download size={17}/> Esporta JSON</button></div>
    {notice&&<p className={problem?'utility-error':'hint'} role={problem?'alert':'status'}>{!problem&&<Check size={15}/>} {notice}</p>}
    <div className="utility-divider"/><span className="eyebrow">03 / PASSAGGIO</span><h2>Continua in un’altra IA</h2>
    <div className="ai-handoff"><span className="ai-node"><MessageSquare size={22} strokeWidth={1.5}/><b>ChatGPT</b><small>Non collegato</small></span><span className="ai-handoff-center" aria-hidden="true"><i/><Layers3 size={23}/><i/></span><span className="ai-node"><Sparkles size={22} strokeWidth={1.5}/><b>Claude</b><small>Non collegato</small></span></div>
    <p className="ai-manual"><ArrowRight size={17}/><span><b>Trasferimento manuale</b><small>Copia il contesto e incollalo in una nuova conversazione.</small></span></p>
    <p className="hint ai-intro">Le IA non sono collegate al progetto. Il trasferimento avviene soltanto quando incolli o esporti il contesto.</p>
   </aside>
  </div>
 </section>
}
