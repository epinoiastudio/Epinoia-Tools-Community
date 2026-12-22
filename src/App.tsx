import {lazy,Suspense,useEffect,useId,useLayoutEffect,useMemo,useRef,useState,type ReactNode,type ChangeEvent} from 'react';
import './profile.css';
import {ProfileControl} from './ProfileControl';
import {documentFields} from './profile';
import {recordVisit} from './shortcuts';
import {ToolShelf, catalogData, type ToolId} from './ToolShelf';
const Epimind=lazy(()=>import('./Epimind'));
const ToolGuide=lazy(()=>import('./ToolGuide'));
const PrivacyPage=lazy(()=>import('./PrivacyPage'));
import {locale,navigateLanguage} from './locale';
import {routeFromPath,routeFor,updateMetadata,type Page} from './routes';
import {ArrowDown,ArrowUp,ArrowLeft,ArrowRight,ArrowUpRight,Check,ChevronDown,Copy,Download,FileText,FolderOpen,Grid2X2,ImagePlus,ReceiptText,Home,Info,Monitor,Moon,Plus,ShieldCheck,Sun,Trash2,Upload,X,Eye,PenLine,Palette,Building2,UserRound,ListOrdered,Settings2,LoaderCircle,CheckCircle2,AlertCircle} from 'lucide-react';
import {type Quote,type Party,type Item,partyFields,newQuote,newItem,calculate,money,formatDate,partyLines,decimal,errors,validateImport,example,ink,uid,documentName,documentSlug,documentDisclaimer,newProforma,copyAsProforma,newWithBrand,type DocumentKind} from './model';
import {saveDraft,download,logoFromFile,logoFromDataURL} from './storage';
import type {WorkEntry,WorkKind} from './archiveModel';
import type {ArchiveProps} from './ArchiveSave';
import {templates,fonts,normalizeDesign,templateDefaults,corner,rowPadding,logoDimensions,tint,type Design,type Template} from './design';
import {DesignEditor,LogoOptions} from './DesignEditor';
const PriceTool=lazy(()=>import('./Tools').then(m=>({default:m.PriceTool})));const QRTool=lazy(()=>import('./Tools').then(m=>({default:m.QRTool})));
const ImageTool=lazy(()=>import('./ImageTool').then(m=>({default:m.ImageTool})));
import {initialBrand,newPlan,planFromQuote,type Brand,type Plan} from './workspaceModel';
const ArchivePage=lazy(()=>import('./ArchivePage').then(m=>({default:m.ArchivePage})));
const BrandTool=lazy(()=>import('./WorkspaceTools').then(m=>({default:m.BrandTool})));const PlannerTool=lazy(()=>import('./WorkspaceTools').then(m=>({default:m.PlannerTool})));
type Theme='light'|'dark'|'system';
const readTheme=():Theme=>{try{const v=localStorage.getItem('epinoia-tools-community-theme');return v==='light'||v==='system'?v:'dark'}catch{return 'dark'}};
function Field({label,value,onChange,placeholder='',type='text',max=300,wide=false,mode}:{label:string,value:string,onChange:(s:string)=>void,placeholder?:string,type?:string,max?:number,wide?:boolean,mode?:'decimal'}){return <label className={'field'+(wide?' wide':'')}><span>{label}</span><input type={type} inputMode={mode} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} maxLength={max}/></label>}
function Area({label,value,onChange,placeholder='',max=5000}:{label:string,value:string,onChange:(s:string)=>void,placeholder?:string,max?:number}){return <label className="field wide"><span>{label}</span><textarea rows={3} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} maxLength={max}/></label>}
function Section({id,index,title,subtitle,icon,children,open,onToggle}:{id:string,index:string,title:string,subtitle:string,icon:ReactNode,children:ReactNode,open:boolean,onToggle:()=>void}){return <section className={'section-card'+(open?' is-open':'')} id={id}><button type="button" className="section-toggle" aria-expanded={open} aria-controls={id+'-panel'} onClick={onToggle}><span className="section-icon">{icon}</span><span className="section-text"><span className="section-index">{index} / {subtitle}</span><strong>{title}</strong></span><ChevronDown className="chevron" size={19}/></button><div className="section-collapse" id={id+'-panel'} aria-hidden={!open} inert={!open}><div className="collapse-inner"><div className="section-body">{children}</div></div></div></section>}
function PartyEditor({value,onChange,children}:{value:Party,onChange:(p:Party)=>void,children?:ReactNode}){
 const field=({key,label}:typeof partyFields[number])=><Field key={key} label={label+(key==='name'?' *':'')} wide={key==='name'||key==='address'||key==='email'} type={key==='email'?'email':key==='phone'?'tel':'text'} value={value[key]} onChange={v=>onChange({...value,[key]:v})}/>;
 return <div className="fields">
   {partyFields.filter(f=>f.key==='name').map(field)}
   {children&&<div className="issuer-brand">{children}</div>}
   {partyFields.filter(f=>f.key!=='name').map(field)}
 </div>
}
function Summary({q}:{q:Quote}){const t=calculate(q);return <div className="summary"><div><span>Subtotale</span><strong>{money(t.subtotal)}</strong></div>{q.discountType!=='none'&&<div><span>Sconto</span><strong>− {money(t.discount)}</strong></div>}{q.taxEnabled&&<><div><span>Imponibile</span><strong>{money(t.base)}</strong></div><div><span>Imposta ({q.taxRate||'0'}%)</span><strong>{money(t.tax)}</strong></div></>}<div className="summary-total"><span>Totale</span><strong className="amount-change" key={t.total.toFixed(2)}>{money(t.total)}</strong></div></div>}
function Paper({q}:{q:Quote}){const t=calculate(q),d=normalizeDesign(q.design),l=logoDimensions(d);return <article className={'paper paper-'+d.template+' logo-'+d.logoPosition} style={{'--doc-accent':q.accent,'--doc-ink':ink(q.accent),'--doc-tint':tint(q.accent),'--doc-font':fonts[d.font].css,'--doc-radius':corner(d)+'px','--doc-row':rowPadding(d)+'px','--doc-logo-width':l.width/5.15+'%','--doc-logo-ratio':l.width/l.height,'--doc-logo-radius':d.logoShape==='round'?'50%':l.radius+'px','--doc-logo-fit':d.logoShape==='round'?'cover':'contain'} as React.CSSProperties}><header className="paper-head"><div><div className="paper-kicker">{q.kind==='proforma'?'DOCUMENTO NON FISCALE':'OFFERTA COMMERCIALE'}</div><h2>{documentName(q)}</h2><p>Rif. {q.number||'—'} · {formatDate(q.date)}</p>{q.expiry&&<p>{q.kind==='proforma'?'Pagamento entro':'Valido fino al'} {formatDate(q.expiry)}</p>}</div>{q.logo&&<span className="paper-logo"><img src={q.logo} alt="Logo professionista"/></span>}</header><div className="paper-parties">{[[q.issuer,'DA'],[q.client,'PER']].map(([p,label],i)=>{const party=p as Party;return <div key={i}><div className="paper-kicker">{label as string}</div><b>{party.name||'Nome / ragione sociale'}</b>{partyLines(party).map((v,n)=><p key={n}>{v}</p>)}</div>})}</div>{q.title&&<h3>{q.title}</h3>}{q.description&&<p className="paper-desc">{q.description}</p>}<table className="paper-table"><colgroup><col style={{width:'46%'}}/><col style={{width:'12%'}}/><col style={{width:'21%'}}/><col style={{width:'21%'}}/></colgroup><thead><tr><th>Descrizione</th><th>Qtà</th><th>Unitario</th><th>Importo</th></tr></thead><tbody>{q.items.map((it,i)=><tr key={it.id}><td><b>{it.title||'Nuova voce'}</b>{it.description&&<p>{it.description}</p>}</td><td>{it.quantity||'—'}</td><td>{decimal(it.price)?money(decimal(it.price)!):'—'}</td><td>{money(t.lines[i])}</td></tr>)}</tbody></table><Summary q={q}/>{[[q.payment,'Pagamento'],[q.delivery,'Tempi e consegna'],[q.notes,'Note']].filter(([v])=>v).map(([v,k])=><div className="paper-note" key={k}><div className="paper-kicker">{k.toUpperCase()}</div><p>{v}</p></div>)}<footer>{documentDisclaimer(q)}</footer></article>}
function ToolsGlyph({mono=false,className=''}:{mono?:boolean,className?:string}){return <svg className={className} viewBox="0 0 128 128" aria-hidden="true" focusable="false"><rect x="16" y="16" width="96" height="96" rx="20" fill="none" stroke={mono?'currentColor':'var(--tools-color-b)'} strokeWidth="9"/><path d="M38 43h52M38 64h52M38 85h34" stroke={mono?'currentColor':'var(--tools-color-b)'} strokeWidth="8" strokeLinecap="round"/></svg>}
function BrandStory(){return <span className="brand-trigger"><ToolsGlyph className="tools-footer-icon"/><span className="tools-wordmark">community</span></span>}
// Only the progress line and document navigation need scroll updates.
function useWorkspaceMotion(page:Page){
 useEffect(()=>{
  const progress=document.querySelector<HTMLElement>('.reading-progress');
  const app=document.querySelector('.app');
  const sections=page==='editor'?[...document.querySelectorAll<HTMLElement>('.editor-panel>.section-card')]:[];
  const jumps=document.querySelectorAll<HTMLButtonElement>('.editor-jump button[data-section]');
  let frame=0,previous:string|undefined;
  const paint=()=>{
   frame=0;
   const max=document.documentElement.scrollHeight-window.innerHeight;
   const p=max>0?Math.min(1,Math.max(0,window.scrollY/max)):0;
   if(sections.length){
    const marker=Math.max(100,window.innerHeight*.30);
    let active:string|undefined;
    for(const section of sections){
     if(!section.getClientRects().length)continue;
     active??=section.id;
     if(section.getBoundingClientRect().top>marker)break;
     active=section.id;
    }
    if(active && max>0 && window.scrollY>=max-2)active=sections.at(-1)?.id;
    if(active!==previous){
     previous=active;
     jumps.forEach(button=>{
      if(button.dataset.section===active)button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
     });
    }
   }
   if(progress)progress.style.transform='scaleX('+p+')';
  };
  const scroll=()=>{if(!frame)frame=requestAnimationFrame(paint)};
  const resize=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(scroll);
  if(app)resize?.observe(app);
  scroll();
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('resize',scroll);
  return ()=>{
   resize?.disconnect();
   cancelAnimationFrame(frame);
   window.removeEventListener('scroll',scroll);
   window.removeEventListener('resize',scroll);
  };
 },[page]);
}

function ToolDock({page,kind,go,openTool,desktop=false,action}:{page:Page;kind?:DocumentKind;go:(p:Page)=>void;openTool:(id:ToolId)=>void;desktop?:boolean;action?:ReactNode}){
 const [open,setOpen]=useState(false),trigger=useRef<HTMLButtonElement>(null),dock=useRef<HTMLElement>(null),panel=useRef<HTMLDivElement>(null),keyboardOpen=useRef(false),menuId=useId();
 useEffect(()=>{setOpen(false)},[page,kind]);
 useEffect(()=>{if(open&&keyboardOpen.current){keyboardOpen.current=false;panel.current?.querySelector<HTMLButtonElement>('.dock-category>button')?.focus({preventScroll:true})}},[open]);
 useEffect(()=>{const media=matchMedia('(min-width:761px)');const close=()=>setOpen(false);media.addEventListener('change',close);return()=>media.removeEventListener('change',close)},[]);
 useEffect(()=>{
  if(!open)return;
  function dismiss(event:Event){
   if(event.target instanceof Node&&!dock.current?.contains(event.target))setOpen(false);
  }
  function escape(event:KeyboardEvent){
   if(event.key!=='Escape')return;
   setOpen(false);
   trigger.current?.focus({preventScroll:true});
  }
  document.addEventListener('pointerdown',dismiss);
  document.addEventListener('focusin',dismiss);
  document.addEventListener('keydown',escape);
  return ()=>{
   document.removeEventListener('pointerdown',dismiss);
   document.removeEventListener('focusin',dismiss);
   document.removeEventListener('keydown',escape);
  };
 },[open]);
 const active=(id:ToolId)=>id==='quote'?page==='editor'&&kind!=='proforma':id==='proforma'?page==='editor'&&kind==='proforma':page===id;
 const icon=(glyph:ReactNode,label:string)=><><span className="nav-symbol" aria-hidden="true">{glyph}</span><span className="nav-label nav-label-full" aria-hidden="true">{label}</span><span className="nav-label nav-label-short" aria-hidden="true">{label}</span></>;
 const toolsActive=!['home','drafts','privacy'].includes(page);
 return <nav ref={dock} className={'workspace-dock '+(desktop?'header-navigation':'mobile-workspace-dock')+(open?' menu-open':'')} aria-label={desktop?'Navigazione desktop':'Navigazione mobile'}>
 <div className="dock-rail">
 <button className={!open&&page==='home'?'active':''} aria-current={page==='home'?'page':undefined} aria-label="Home" onClick={()=>{setOpen(false);go('home')}}>{icon(<Home size={21} strokeWidth={1.65}/>,'Home')}</button>
 <button ref={trigger} className={toolsActive||open?'active':''} aria-expanded={open} aria-current={toolsActive?'location':undefined} aria-controls={menuId} aria-label="Strumenti" onClick={e=>{keyboardOpen.current=!open&&e.detail===0;setOpen(v=>!v)}} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();if(open)panel.current?.querySelector<HTMLButtonElement>('.dock-category>button')?.focus({preventScroll:true});else{keyboardOpen.current=true;setOpen(true)}}}}>{icon(<Grid2X2 size={21} strokeWidth={1.65}/>,'Strumenti')}<ChevronDown className="dock-indicator" size={13} aria-hidden="true"/></button>
 <button className={!open&&page==='drafts'?'active':''} aria-current={page==='drafts'?'page':undefined} aria-label="Archivio" onClick={()=>{setOpen(false);go('drafts')}}>{icon(<FolderOpen size={21} strokeWidth={1.65}/>,'Archivio')}</button>
 </div>
 {action&&<div className="dock-document" onClick={()=>setOpen(false)}>{action}</div>}
 <div ref={panel} className={'dock-menu'+(open?' is-visible':'')} id={menuId} inert={!open} aria-hidden={!open}><div className="dock-menu-heading"><div className="dock-menu-title"><b>Strumenti</b></div><button className="icon-btn" aria-label="Chiudi strumenti" onClick={()=>{setOpen(false);trigger.current?.focus({preventScroll:true})}}><X size={18}/></button></div><div className="dock-menu-categories">{catalogData.map(g=><div className="dock-category" key={g.name}><span>{g.name}</span>{g.items.map(t=><button key={t.id} aria-current={active(t.id)?'page':undefined} className={active(t.id)?'current':''} onClick={()=>{setOpen(false);openTool(t.id)}}><span className="nav-symbol"><t.icon size={21} strokeWidth={1.65}/></span><span className="dock-tool-label">{t.title}{desktop&&<small>{t.desc}</small>}</span><ArrowRight size={14}/></button>)}</div>)}</div></div>
 </nav>
}

function App(){
 const [moreActions,setMoreActions]=useState(false);
 function changeTheme(){
   const current=document.documentElement.dataset.theme;
   setTheme(value=>(value==='system'?current:value)==='dark'?'light':'dark');
 }
 const languageReloadConfirmed=useRef(false);const [page,setPage]=useState<Page>(()=>routeFromPath(location.pathname)?.page??'home'),[brand,setBrand]=useState<Brand>(initialBrand),[plan,setPlan]=useState<Plan>(newPlan),[planBaseline,setPlanBaseline]=useState(()=>JSON.stringify(plan)),[q,setQ]=useState<Quote>(()=>routeFromPath(location.pathname)?.kind==='proforma'?newProforma():newQuote()),[theme,setTheme]=useState<Theme>(readTheme),[mobileTab,setMobileTab]=useState<'edit'|'preview'>('edit'),[open,setOpen]=useState<string[]>(['issuer','client','details','items','totals','conditions','style']),[sessions,setSessions]=useState<Partial<Record<WorkKind,WorkEntry>>>({}),[workDirty,setWorkDirty]=useState<Partial<Record<WorkKind,boolean>>>({}),[workEpoch,setWorkEpoch]=useState<Partial<Record<WorkKind,number>>>({}),[visited,setVisited]=useState<Set<Page>>(()=>new Set()),[message,setMessage]=useState(''),[problem,setProblem]=useState(false),[busy,setBusy]=useState(false),[showErrors,setShowErrors]=useState(false),[saved,setSaved]=useState(''),[baseline,setBaseline]=useState(()=>JSON.stringify(q)),[pdfPreview,setPdfPreview]=useState<{url:string,key:string}|null>(null),[confirm,setConfirm]=useState<{title:string,body:string,action:()=>void;choices?:{label:string;action:()=>void}[]}|null>(null);const importRef=useRef<HTMLInputElement>(null),logoRef=useRef<HTMLInputElement>(null),heading=useRef<HTMLHeadingElement>(null),priceHeading=useRef<HTMLHeadingElement>(null),qrHeading=useRef<HTMLHeadingElement>(null),imageHeading=useRef<HTMLHeadingElement>(null),guard=useRef(false),dialogRef=useRef<HTMLDialogElement>(null);const documentKey=useMemo(()=>JSON.stringify(q),[q]);const dirty=documentKey!==baseline&&documentKey!==saved;const planDirty=JSON.stringify(plan)!==planBaseline;const brandDirty=JSON.stringify(brand)!==JSON.stringify(sessions.brand?.data??initialBrand());useEffect(()=>{if(!dirty&&!planDirty&&!brandDirty&&!Object.values(workDirty).some(Boolean))return;const warn=(e:BeforeUnloadEvent)=>{if(languageReloadConfirmed.current)return;e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[dirty,planDirty,brandDirty,workDirty]);useEffect(()=>{return()=>{if(pdfPreview)URL.revokeObjectURL(pdfPreview.url)}},[pdfPreview]);useWorkspaceMotion(page);
useEffect(()=>recordVisit(routeFor(page,q.kind).id),[page,q.kind]);const itemList=useRef<HTMLDivElement>(null),positions=useRef<Map<string,number>|null>(null);const itemOrder=q.items.map(i=>i.id).join('|');const captureItems=()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches||!itemList.current){positions.current=null;return}const list=itemList.current;const top=list.getBoundingClientRect().top;positions.current=new Map(Array.from(list.querySelectorAll<HTMLElement>('[data-item-id]')).map(el=>[el.dataset.itemId!,el.getBoundingClientRect().top-top]))};useLayoutEffect(()=>{const old=positions.current;positions.current=null;const list=itemList.current;if(!old||!list||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const top=list.getBoundingClientRect().top;list.querySelectorAll<HTMLElement>('[data-item-id]').forEach(el=>{const before=old.get(el.dataset.itemId!);if(before===undefined)return;const delta=before-(el.getBoundingClientRect().top-top);if(Math.abs(delta)>1&&typeof el.animate==='function'){el.getAnimations().filter(anim=>typeof CSSAnimation==='undefined'||!(anim instanceof CSSAnimation)).forEach(anim=>anim.cancel());el.animate([{transform:'translateY('+delta+'px)'},{transform:'translateY(0)'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'})}})},[itemOrder]);const t=useMemo(()=>calculate(q),[q]);const problems=useMemo(()=>errors(q),[q]);const patch=(p:Partial<Quote>)=>setQ(prev=>({...prev,...p}));const notify=(s:string,error=false)=>{setMessage(s);setProblem(error)};
const catalogOrigin=useRef<{id:ToolId,category:string}|null>(null);
const navigate=(p:Page)=>{if(p==='home')catalogOrigin.current=null;setPage(p);setMessage('');window.scrollTo({top:0});};
const returnToTools=()=>{
  const id=page==='editor'?(q.kind??'quote'):page;
  if(id!=='home'&&id!=='privacy'&&id!=='drafts'){
    // A tool switch or shortcut can leave the original catalogue filter.
    const category=catalogOrigin.current?.category;
    const visible=catalogData.some(group=>group.name===category&&group.items.some(item=>item.id===id));
    catalogOrigin.current={id,category:category&&visible?category:'Tutti'};
  }
  setPage('home');setMessage('');
};
useEffect(()=>{const route=routeFor(page,q.kind);if(location.pathname!==route.path){try{if(routeFromPath(location.pathname)?.id===route.id)history.replaceState(null,'',route.path);else history.pushState(null,'',route.path)}catch{/* preview may restrict history */}}updateMetadata(route)},[page,q.kind]);
useEffect(()=>{const onPop=()=>{const next=routeFromPath(location.pathname)??routeFor('home');if(next.page==='editor'&&next.kind!==(q.kind??'quote')){if(dirty&&!window.confirm('Aprire l’altro tipo di documento? Le modifiche non salvate andranno perse.')){try{history.pushState(null,'',routeFor(page,q.kind).path)}catch{}return}const doc=next.kind==='proforma'?newProforma():newQuote();setQ(doc);setBaseline(JSON.stringify(doc));setSaved('');setPdfPreview(null);setShowErrors(false);setMobileTab('edit')}setPage(next.page);setMessage('');window.scrollTo({top:0})};window.addEventListener('popstate',onPop);return()=>window.removeEventListener('popstate',onPop)},[page,q.kind,dirty]);useLayoutEffect(()=>{
 const m=matchMedia('(prefers-color-scheme: dark)');
 let timer=0;
 const apply=()=>{const value=theme==='system'?(m.matches?'dark':'light'):theme;const root=document.documentElement;
 if(root.dataset.theme!==value){
  root.classList.add('theme-swap');
  root.dataset.theme=value;
  clearTimeout(timer);
  timer=window.setTimeout(()=>root.classList.remove('theme-swap'),320);
 }
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',value==='dark'?'#000000':'#f8f7fd');const favicon=document.querySelector<HTMLLinkElement>('#tools-favicon');const href=favicon?.dataset[value];if(favicon&&href&&favicon.getAttribute('href')!==href)favicon.setAttribute('href',href)};apply();m.addEventListener('change',apply);try{localStorage.setItem('epinoia-tools-community-theme',theme)}catch{}return()=>{m.removeEventListener('change',apply);clearTimeout(timer);document.documentElement.classList.remove('theme-swap')}},[theme]);useEffect(()=>{setVisited(prev=>prev.has(page)?prev:new Set([...prev,page]));
 if(page==='home'&&catalogOrigin.current){
   const target=document.getElementById('entry-'+catalogOrigin.current.id);
   catalogOrigin.current=null;
   if(target){
     target.focus({preventScroll:true});
     target.scrollIntoView({block:'center',behavior:'instant'});
     return;
   }
 }
 const h=page==='price'?priceHeading:page==='qr'?qrHeading:page==='images'?imageHeading:heading;h.current?.focus({preventScroll:true})},[page]);useEffect(()=>{if(!message)return;const id=setTimeout(()=>setMessage(''),6500);return()=>clearTimeout(id)},[message]);useEffect(()=>{if(confirm&&!dialogRef.current?.open)dialogRef.current?.showModal();else if(!confirm&&dialogRef.current?.open)dialogRef.current.close()},[confirm]);const start=(sample=false,kind:DocumentKind='quote')=>{const next=sample?(kind==='proforma'?{...copyAsProforma(example()),number:'PF-DEMO'}:example()):kind==='proforma'?newProforma():newQuote();setQ(next);setBaseline(JSON.stringify(next));setSaved('');setPdfPreview(null);setShowErrors(false);setMobileTab('edit');navigate('editor')};const startSafely=(sample=false,kind:DocumentKind='quote')=>{if(!dirty){start(sample,kind);return}setConfirm({title:'Sostituire il documento aperto?',body:'Le modifiche non salvate andranno perse. Salva o esporta prima il documento se vuoi conservarlo.',action:()=>start(sample,kind)})};const makeProforma=()=>{const next=copyAsProforma(q);setConfirm({title:'Crea una pro forma da questo preventivo?',body:'Verrà creata una copia separata con un nuovo riferimento da compilare. Il preventivo salvato resta invariato; salva prima eventuali modifiche che vuoi conservare.',action:()=>{setQ(next);setBaseline(JSON.stringify(next));setSaved('');setPdfPreview(null);setShowErrors(false);setMobileTab('edit');navigate('editor');notify('Pro forma creata. Inserisci un nuovo riferimento e salva la copia.')}})};const toggle=(id:string)=>setOpen(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);const editItem=(id:string,p:Partial<Item>)=>setQ(prev=>({...prev,items:prev.items.map(i=>i.id===id?{...i,...p}:i)}));const move=(index:number,delta:number)=>{captureItems();setQ(prev=>{const a=[...prev.items];if(index+delta<0||index+delta>=a.length)return prev;[a[index],a[index+delta]]=[a[index+delta],a[index]];return {...prev,items:a}})};const add=()=>{if(q.items.length>=200){notify('Massimo 200 voci per documento.',true);return}captureItems();patch({items:[...q.items,newItem()]})};const duplicate=(i:number)=>{if(q.items.length>=200){notify('Massimo 200 voci per documento.',true);return}captureItems();const a=[...q.items];a.splice(i+1,0,{...a[i],id:uid()});patch({items:a})};const remove=(id:string)=>{captureItems();setQ(prev=>({...prev,items:prev.items.filter(i=>i.id!==id)}))};
async function chooseLogo(e:ChangeEvent<HTMLInputElement>){const f=e.target.files?.[0];e.target.value='';if(!f)return;try{patch({logo:await logoFromFile(f)});notify('Logo aggiunto.')}catch(err){notify(err instanceof Error?err.message:'Logo non valido.',true)}}
async function loadJSON(e:ChangeEvent<HTMLInputElement>){const f=e.target.files?.[0];e.target.value='';if(!f)return;try{if(f.size>8*1024*1024)throw Error('File troppo grande.');const imported=validateImport(JSON.parse(await f.text()));if(imported.logo)imported.logo=await logoFromDataURL(imported.logo);setConfirm({title:'Aprire la bozza importata?',body:'Il documento aperto verrà sostituito. Le bozze salvate non saranno modificate.',action:()=>{setQ(imported);setBaseline(JSON.stringify(imported));setSaved('');setPdfPreview(null);setShowErrors(false);navigate('editor');setMobileTab('edit');notify('Bozza importata.')}})}catch(err){notify(err instanceof Error?err.message:'Importazione non riuscita.',true)}}
async function save(){try{await saveDraft(q);setSaved(documentKey);setBaseline(documentKey);notify('Bozza salvata solo su questo dispositivo.')}catch{notify('Salvataggio non riuscito. Esporta la bozza JSON per conservarla.',true)}}
function exportJSON(){download(new Blob([JSON.stringify(q,null,2)],{type:'application/json'}),documentSlug(q)+'-'+(q.number||'bozza').replace(/[^\w-]/g,'-')+'.json');notify('Esportazione bozza avviata.')}
async function exportPDF(preview=false){if(guard.current)return;setShowErrors(true);if(problems.length){setMobileTab('edit');notify('Completa i campi obbligatori prima di esportare.',true);setTimeout(()=>document.getElementById('validation')?.scrollIntoView({block:'nearest'}),50);return}guard.current=true;setBusy(true);try{const {generatePDF}=await import('./QuotePdf');const blob=await generatePDF(q);if(!blob.size)throw Error('PDF vuoto');if(preview){setPdfPreview({url:URL.createObjectURL(blob),key:documentKey});notify('Anteprima PDF pronta. Aprila dal collegamento.')}else{download(blob,documentSlug(q)+'-'+q.number.replace(/[^\w-]/g,'-')+'.pdf');notify('PDF pronto. Controlla i download del browser.')}}catch{notify('Generazione PDF non riuscita. Controlla il logo e riprova.',true)}finally{guard.current=false;setBusy(false)}}
const reuseBrand=()=>setConfirm({title:'Nuovo documento con la tua identità?',body:'Mantiene soltanto i tuoi dati professionali, logo e stile. Cliente, voci, numero e condizioni verranno azzerati. Salva prima eventuali modifiche che vuoi conservare.',action:()=>{const next=newWithBrand(q);setQ(next);setBaseline(JSON.stringify(next));setSaved('');setPdfPreview(null);setShowErrors(false);setMobileTab('edit');navigate('editor');notify('Nuovo documento con la tua identità visiva.')}});
const reset=()=>setConfirm({title:q.kind==='proforma'?'Creare una nuova pro forma?':'Creare un nuovo preventivo?',body:'Il documento aperto verrà sostituito. Salva o esporta prima i dati che vuoi conservare.',action:()=>start(false,q.kind??'quote')});
const goDraft=(d:Quote)=>{setQ(d);setBaseline(JSON.stringify(d));setSaved(JSON.stringify(d));setPdfPreview(null);setShowErrors(false);setMobileTab('edit');navigate('editor')};
const markWorkDirty=(kind:WorkKind,value:boolean)=>setWorkDirty(prev=>!!prev[kind]===value?prev:{...prev,[kind]:value});
const remountWork=(kind:WorkKind)=>{setWorkEpoch(prev=>({...prev,[kind]:(prev[kind]??0)+1}));markWorkDirty(kind,false)};
const archiveProps=(kind:WorkKind):ArchiveProps=>({onDirty:value=>markWorkDirty(kind,value),archiveEntry:sessions[kind],onArchived:entry=>setSessions(prev=>({...prev,[kind]:entry})),onArchiveReset:()=>setSessions(prev=>{const next={...prev};delete next[kind];return next})});
const canPlan=q.kind!=='proforma'&&problems.length===0;
useEffect(()=>setMoreActions(false),[page,q.id]);
function makePlan(){
 let next:Plan;
 try{next=planFromQuote(q)}catch(error){notify(error instanceof Error?error.message:'Piano non valido.',true);return}
 const replace=planDirty||workDirty.planner;
 const transfer='Copiamo titolo, cliente e voci. Il totale finale viene ripartito tra le fasi. Le date partono da oggi e puoi cambiarle. Il preventivo resta invariato.';
 const warning='Il piano aperto contiene modifiche non salvate. Se confermi, le perderai. ';
 setConfirm({
   title:replace?'Sostituire il piano in memoria?':'Creare un piano dal preventivo?',
   body:(replace?warning:'')+transfer,
   action:()=>{
     remountWork('planner');
     setSessions(prev=>{const fresh={...prev};delete fresh.planner;return fresh});
     setPlan(next);setPlanBaseline('');
     navigate('planner');
     notify('Piano in memoria. Controlla le date e salvalo quando vuoi.');
   }
 });
}
const openArchivedQuote=(d:Quote)=>{if(dirty)setConfirm({title:'Aprire questo documento?',body:'Le modifiche non salvate al documento corrente andranno perse.',action:()=>goDraft(d)});else goDraft(d)};
const openArchivedWork=(w:WorkEntry)=>{const action=()=>{remountWork(w.kind);setSessions(prev=>({...prev,[w.kind]:w}));if(w.kind==='brand')setBrand(w.data as Brand);if(w.kind==='planner'){const next=w.data as Plan;setPlan(next);setPlanBaseline(JSON.stringify(next))}navigate(w.kind)};if(workDirty[w.kind]||(w.kind==='planner'&&planDirty)||(w.kind==='brand'&&brandDirty))setConfirm({title:'Aprire il lavoro salvato?',body:'Sostituisce il lavoro corrente in memoria. Le copie già archiviate restano intatte.',action});else action()};
const newArchiveTool=(id:Exclude<ToolId,'epimind'>)=>{if(id==='quote'||id==='proforma'){startSafely(false,id==='proforma'?'proforma':'quote');return}const action=()=>{remountWork(id);setSessions(prev=>{const next={...prev};delete next[id];return next});if(id==='brand')setBrand(initialBrand());if(id==='planner'){const p=newPlan();setPlan(p);setPlanBaseline(JSON.stringify(p))}navigate(id)};if(workDirty[id]||(id==='planner'&&planDirty)||(id==='brand'&&brandDirty))setConfirm({title:'Creare un nuovo lavoro?',body:'Sostituisce il lavoro corrente in memoria, non le copie in archivio.',action});else action()};
const changedQuote=(d:Quote,deleted:boolean)=>{if(q.id!==d.id)return;if(deleted){setSaved('');setBaseline('')}else{const next={...q,archiveName:d.archiveName};setQ(next);if(!dirty){setSaved(JSON.stringify(next));setBaseline(JSON.stringify(next))}}};
const changedWork=(w:WorkEntry,deleted:boolean)=>setSessions(prev=>{if(prev[w.kind]?.id!==w.id)return prev;const next={...prev};if(deleted)delete next[w.kind];else next[w.kind]=w;return next});
const chooseDestination=(title:string,apply:(doc:Quote)=>Quote)=>{
 const finish=(doc:Quote,fresh:boolean)=>{if(fresh){setBaseline(JSON.stringify(doc));setSaved('')}setQ(apply(doc));setPdfPreview(null);setShowErrors(false);setMobileTab('edit');navigate('editor');notify('Modifiche applicate a: '+documentName(doc)+'.')};
 const fresh=(kind:DocumentKind)=>{const action=()=>finish(kind==='proforma'?newProforma():newQuote(),true);if(dirty)setConfirm({title:'Sostituire il documento in memoria?',body:'Le modifiche non salvate al documento corrente andranno perse. I documenti archiviati restano intatti.',action});else action()};
 setConfirm({title,body:'Scegli se modificare il documento in memoria oppure crearne uno nuovo. I documenti già archiviati non cambiano finché non li salvi.',action:()=>{},choices:[{label:'Documento corrente · '+documentName(q)+(q.number?' '+q.number:'')+(q.client.name?' · '+q.client.name.slice(0,65):''),action:()=>finish(q,false)},{label:'Nuovo preventivo',action:()=>fresh('quote')},{label:'Nuova pro forma',action:()=>fresh('proforma')}]})
};
const applyBrand=(b:Brand)=>chooseDestination('Dove applicare l’identità?',doc=>({...doc,accent:b.colors[0],design:{...normalizeDesign(doc.design),font:b.font},...(b.logo?{logo:b.logo}:{})}));
const openTool=(id:ToolId)=>{if(id==='quote'||id==='proforma'){const kind=id==='proforma'?'proforma':'quote';if((q.kind??'quote')===kind){navigate('editor');return}startSafely(false,kind)}else navigate(id)};
const transferPrice=(price:string,title:string)=>{chooseDestination('Dove inserire il prezzo?',doc=>{const items=[...doc.items];const first=items.length===1&&items[0].title===''&&items[0].description===''&&items[0].price===''&&items[0].quantity==='1';if(!first&&items.length>=200){notify('Il documento ha già 200 voci.',true);return doc}const row={...newItem(),title:title.trim().slice(0,300)||'Servizio / prodotto',price};if(first)items[0]=row;else items.push(row);setOpen(prev=>prev.includes('items')?prev:[...prev,'items']);return {...doc,items}})};
const changeLanguage=()=>{if(busy){notify('Attendi la fine dell’operazione.',true);return}const next=locale==='it'?'en':'it';const action=()=>{languageReloadConfirmed.current=true;try{navigateLanguage(next,routeFor(page,q.kind,next).path)}catch{languageReloadConfirmed.current=false;notify('Cambio lingua non riuscito.',true)}};if(dirty||planDirty||brandDirty||Object.values(workDirty).some(Boolean)){setConfirm({title:'Cambiare lingua?',body:'Il cambio di lingua ricarica la pagina. Le modifiche non salvate andranno perse; i lavori archiviati rimangono disponibili. Salva o esporta prima i lavori che vuoi conservare.',action});return}action()};
const sec=(id:string,index:string,title:string,subtitle:string,icon:ReactNode,children:ReactNode)=><Section key={id} id={id} index={index} title={title} subtitle={subtitle} icon={icon} open={open.includes(id)} onToggle={()=>toggle(id)}>{children}</Section>;
return <div className="app" data-page={page}><div className="reading-progress" aria-hidden="true"/><a className="skip" href="#main">Salta al contenuto</a><header className="top"><div className="brand"><BrandStory/><span className="brand-sep"/><button className="tools-home" onClick={()=>navigate('home')} aria-label="Epinoia Tools Community home">tools<span className="brand-dot">.</span></button></div><ToolDock page={page} kind={q.kind} go={navigate} openTool={openTool} desktop/><div className="top-right">
 <button type="button" className="nav-theme" aria-label={'Cambia tema, attuale '+theme} title="Cambia tema" onClick={changeTheme}>{theme==='dark'?<Moon size={21} strokeWidth={1.65}/>:theme==='light'?<Sun size={21} strokeWidth={1.65}/>:<Monitor size={21} strokeWidth={1.65}/>}</button>
 <button type="button" className="nav-language" title={locale==='it'?'English':'Italiano'} onClick={changeLanguage}><span className="language-code">{locale.toUpperCase()}</span><span className="sr-only">{locale==='it'?'Passa all’inglese':'Switch to Italian'}</span></button>
</div></header>
<main id="main" className={(page==='editor'?'main editor-main':'main content-main')+' route-enter'}>
{page==='epimind'&&<Suspense fallback={<div className="utility-loading" role="status"><LoaderCircle className="spin" size={24}/> Apertura strumento…</div>}><Epimind heading={heading} back={returnToTools}/></Suspense>}
{page==='home'&&<ToolShelf heading={heading} initialCategory={catalogOrigin.current?.category} onOpen={(id,category)=>{catalogOrigin.current={id,category};openTool(id)}} go={navigate}/>}
{(page==='brand'||page==='planner')&&<Suspense fallback={<div className="utility-loading" role="status"><LoaderCircle className="spin" size={24}/> Apertura strumento…</div>}>{page==='brand'?<BrandTool heading={heading} back={returnToTools} onApply={applyBrand} b={brand} setB={setBrand} {...archiveProps('brand')}/>:<PlannerTool heading={heading} back={returnToTools} p={plan} setP={setPlan} baseline={planBaseline} setBaseline={setPlanBaseline} {...archiveProps('planner')}/>}</Suspense>}
{(page==='images'||visited.has('images'))&&<div className="preserved-tool" hidden={page!=='images'} inert={page!=='images'}><Suspense fallback={<div className="utility-loading" role="status"><LoaderCircle className="spin" size={24}/> Apertura strumento…</div>}><ImageTool key={workEpoch.images??0} heading={imageHeading} back={returnToTools} {...archiveProps('images')}/></Suspense></div>}
{(page==='price'||visited.has('price'))&&<div className="preserved-tool" hidden={page!=='price'} inert={page!=='price'}><Suspense fallback={<div className="utility-loading" role="status"><LoaderCircle className="spin" size={24}/> Apertura strumento…</div>}><PriceTool key={workEpoch.price??0} heading={priceHeading} back={returnToTools} onTransfer={transferPrice} destination={documentName(q)} {...archiveProps('price')}/></Suspense></div>}
{(page==='qr'||visited.has('qr'))&&<div className="preserved-tool" hidden={page!=='qr'} inert={page!=='qr'}><Suspense fallback={<div className="utility-loading" role="status"><LoaderCircle className="spin" size={24}/> Apertura strumento…</div>}><QRTool key={workEpoch.qr??0} heading={qrHeading} back={returnToTools} {...archiveProps('qr')}/></Suspense></div>}
{page==='editor'&&<><div className="editor-top"><div><button className="text-button back" onClick={returnToTools}><ArrowLeft size={15}/> Strumenti</button><h1 ref={heading} tabIndex={-1}>{q.kind==='proforma'?'Nuova pro forma':'Nuovo preventivo'}<span className="brand-dot">.</span></h1><p>{q.kind==='proforma'?'Documento non fiscale: non sostituisce una fattura.':'Modifica i dati e controlla il documento in tempo reale.'}</p><div className="document-status"><span className={dirty?"status-dot changed":"status-dot"}/>{dirty?"Modifiche non salvate":saved===documentKey?"Bozza salvata sul dispositivo":"Documento in memoria"}<span className="status-divider"/> {problems.length?problems.length+" controlli da completare":"Pronto per il PDF"}</div></div><div className="editor-actions">
  {canPlan
   ?<button className="secondary compact" disabled={busy} onClick={makePlan}><ListOrdered size={16}/> Crea piano</button>
   :<button type="button" className="secondary compact" disabled={busy} onClick={()=>startSafely(true,q.kind)}><FileText size={16}/> Esempio</button>}
  <button className="secondary compact" onClick={save} title="Salva nell’archivio"><FolderOpen size={16}/> Salva</button>
  <button type="button" className="secondary compact extra-toggle" aria-expanded={moreActions} aria-controls="extra-actions" onClick={()=>setMoreActions(open=>!open)}>Altro <ChevronDown size={16}/></button>
  <button className="primary compact desktop-export" disabled={busy} onClick={()=>exportPDF()}>{busy?<LoaderCircle className="spin" size={16}/>:<Download size={16}/>} PDF</button>
  <div id="extra-actions" className="editor-more" hidden={!moreActions}>
    {canPlan&&<button type="button" className="secondary compact" disabled={busy} onClick={()=>startSafely(true,q.kind)}><FileText size={16}/> Carica esempio</button>}
    {q.kind!=='proforma'&&<button className="secondary compact" onClick={makeProforma}><ReceiptText size={16}/> Pro forma da preventivo</button>}<button className="secondary compact" onClick={reset}><Plus size={16}/> Nuovo</button><button className="secondary compact" onClick={reuseBrand}><Palette size={16}/> Riusa identità</button><button className="secondary compact" onClick={()=>importRef.current?.click()}><Upload size={16}/> Importa</button>
  </div></div></div><div className="mobile-tabs" role="group" aria-label="Visualizzazione"><button aria-pressed={mobileTab==='edit'} onClick={()=>setMobileTab('edit')}><PenLine size={16}/> Editor</button><button aria-pressed={mobileTab==='preview'} onClick={()=>setMobileTab('preview')}><Eye size={16}/> Anteprima</button></div><div className={'workspace mobile-'+mobileTab}><div className="editor-panel"><nav className="editor-jump" aria-label="Sezioni documento">{[["issuer","I tuoi dati"],["client","Cliente"],["details","Dettagli"],["items","Voci"],["totals","Totali"],["conditions","Note"],["style","Stile"]].map(([id,label])=><button key={id} data-section={id} onClick={()=>{setOpen(prev=>prev.includes(id)?prev:[...prev,id]);requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}))}}>{label}</button>)}</nav>
{showErrors&&problems.length>0&&<div className="validation" id="validation" role="alert"><AlertCircle size={20}/><div><b>{q.kind==='proforma'?'Completa la pro forma':'Completa il preventivo'}</b><ul>{problems.map(p=><li key={p}>{p}</li>)}</ul></div></div>}
{sec('issuer','01','I tuoi dati','PROFESSIONISTA',<Building2 size={21}/>,<><ProfileControl document={q} apply={value=>patch(documentFields(value,q))}/><PartyEditor value={q.issuer} onChange={issuer=>patch({issuer})}><div className="logo-upload">{q.logo?<img src={q.logo} alt="Logo caricato"/>:<span className="logo-placeholder"><ImagePlus size={23}/></span>}<div><b>Logo del documento</b><p>PNG, JPEG o WebP · solo locale</p></div><button className="secondary compact" onClick={()=>logoRef.current?.click()}>{q.logo?'Sostituisci':'Carica'}</button>{q.logo&&<button className="icon-btn" title="Rimuovi logo" aria-label="Rimuovi logo" onClick={()=>patch({logo:''})}><X size={16}/></button>}</div>{q.logo&&<LogoOptions design={normalizeDesign(q.design)} onChange={v=>patch({design:{...normalizeDesign(q.design),...v}})} />}</PartyEditor></>)}
{sec('client','02','Dati del cliente','DESTINATARIO',<UserRound size={21}/>,<PartyEditor value={q.client} onChange={client=>patch({client})}/>)}
{sec('details','03','Dettagli del documento','RIFERIMENTI',<FileText size={21}/>,<div className="fields"><Field label="Numero *" value={q.number} onChange={number=>patch({number})} placeholder="001/2026" wide/><Field label="Data di emissione *" type="date" value={q.date} onChange={date=>patch({date})}/><Field label={q.kind==='proforma'?'Pagamento entro il':'Valido fino al'} type="date" value={q.expiry} onChange={expiry=>patch({expiry})}/><Field wide label="Titolo del progetto" value={q.title} onChange={title=>patch({title})} placeholder="Es. Progettazione sito web"/><Area label="Descrizione del progetto" value={q.description} onChange={description=>patch({description})}/></div>)}
{sec('items','04','Voci e prezzi','SERVIZI / PRODOTTI',<ListOrdered size={21}/>,<><div className="item-list" ref={itemList}>{q.items.map((it,i)=><div className="item" key={it.id} data-item-id={it.id}><div className="item-head"><span className="item-number">{String(i+1).padStart(2,'0')}</span><strong>{money(t.lines[i])}</strong><div className="item-actions"><button className="icon-btn" disabled={i===0} aria-label={'Sposta voce '+(i+1)+' in alto'} onClick={()=>move(i,-1)}><ArrowUp size={15}/></button><button className="icon-btn" disabled={i===q.items.length-1} aria-label={'Sposta voce '+(i+1)+' in basso'} onClick={()=>move(i,1)}><ArrowDown size={15}/></button><button className="icon-btn" disabled={q.items.length>=200} aria-label={'Duplica voce '+(i+1)} onClick={()=>duplicate(i)}><Copy size={15}/></button><button className="icon-btn danger" aria-label={'Elimina voce '+(i+1)} onClick={()=>remove(it.id)}><Trash2 size={15}/></button></div></div><div className="fields"><Field wide label="Titolo *" value={it.title} onChange={title=>editItem(it.id,{title})} placeholder="Nome del servizio"/><Area label="Descrizione" value={it.description} onChange={description=>editItem(it.id,{description})} max={3000}/><Field label="Quantità *" mode="decimal" max={25} value={it.quantity} onChange={quantity=>editItem(it.id,{quantity})}/><Field label="Prezzo unitario (€) *" mode="decimal" max={25} value={it.price} onChange={price=>editItem(it.id,{price})} placeholder="0,00"/></div></div>)}</div><button className="add-item" disabled={q.items.length>=200} onClick={add}><Plus size={18}/> Aggiungi voce</button></>)}
{sec('totals','05','Sconti e imposte','CALCOLO',<Settings2 size={21}/>,<><div className="fields"><label className="field wide"><span>Tipo di sconto</span><select value={q.discountType} onChange={e=>patch({discountType:e.target.value as Quote['discountType']})}><option value="none">Nessuno</option><option value="percent">Percentuale (%)</option><option value="fixed">Importo fisso (€)</option></select></label>{q.discountType!=='none'&&<Field wide label={q.discountType==='percent'?'Sconto (%)':'Sconto (€)'} mode="decimal" max={25} value={q.discount} onChange={discount=>patch({discount})}/>}<label className="check-line wide"><input type="checkbox" checked={q.taxEnabled} onChange={e=>patch({taxEnabled:e.target.checked})}/><span>Applica un’imposta configurabile</span></label>{q.taxEnabled&&<Field wide label="Imposta (%)" mode="decimal" max={25} value={q.taxRate} onChange={taxRate=>patch({taxRate})}/>}</div><p className="hint">Lo sconto precede l’imposta. Imposta aliquote e condizioni in base alla tua situazione.</p><Summary q={q}/>
{canPlan&&<button type="button" className="text-button plan-from-total" disabled={busy} onClick={makePlan}>Crea piano di lavoro <ArrowRight size={16}/></button>}</>)}
{sec('conditions','06','Condizioni e note','ACCORDI',<Info size={21}/>,<div className="fields"><Area label="Condizioni di pagamento" value={q.payment} onChange={payment=>patch({payment})}/><Area label="Tempi e consegna" value={q.delivery} onChange={delivery=>patch({delivery})}/><Area label="Note aggiuntive" value={q.notes} onChange={notes=>patch({notes})}/></div>)}
{sec('style','07','Stile del documento','MODELLI / DESIGN',<Palette size={21}/>,<DesignEditor quote={q} onChange={patch}/> )}
<div className="editor-bottom"><button className="secondary" onClick={exportJSON}><Download size={17}/> Esporta bozza JSON</button><span className="hint">{saved===JSON.stringify(q)?'Bozza locale aggiornata':'Salvataggio manuale, non automatico'}</span></div></div>
<aside className="preview-panel"><div className="preview-top"><div><span className="eyebrow"><span className="signal"/> ANTEPRIMA LIVE</span><b>{templates.find(t=>t.id===normalizeDesign(q.design).template)?.name} · A4</b></div><span className="small-tag">LOCALE</span></div><div className="paper-stage"><Paper key={normalizeDesign(q.design).template} q={q}/></div><div className="preview-bottom"><div className="preview-tools"><p>Anteprima live indicativa. Controlla l’impaginazione reale prima di inviare.</p>{pdfPreview?.key===documentKey?<a className="text-button pdf-link" href={pdfPreview.url} target="_blank" rel="noopener noreferrer"><Eye size={16}/> Apri PDF reale</a>:<button className="text-button pdf-check" disabled={busy} onClick={()=>exportPDF(true)}><Eye size={16}/> Verifica PDF reale</button>}</div><button className="primary" onClick={()=>exportPDF()} disabled={busy}>{busy?<LoaderCircle className="spin" size={17}/>:<Download size={17}/>} Esporta PDF</button></div></aside></div></>}
{page==='drafts'&&<Suspense fallback={<div className="utility-loading" role="status"><LoaderCircle className="spin" size={24}/> Apertura archivio…</div>}><ArchivePage Paper={Paper} heading={heading} onNew={newArchiveTool} onOpenQuote={openArchivedQuote} onOpenWork={openArchivedWork} onQuoteChange={changedQuote} onWorkChange={changedWork}/></Suspense>}
{page==='privacy'&&<Suspense fallback={<LoaderCircle className="spin"/>}><PrivacyPage heading={heading} system={theme==='system'} onArchive={()=>navigate('drafts')} onSystem={()=>setTheme('system')}/></Suspense>}
{page!=='home'&&page!=='privacy'&&page!=='drafts'&&<Suspense fallback={null}><ToolGuide routeId={routeFor(page,q.kind).id} onOpen={openTool}/></Suspense>}
</main><footer className="footer"><div className="tools-footer-brand"><ToolsGlyph className="tools-footer-icon"/><div><b>Epinoia Tools Community</b><span>Edizione Community · strumenti locali</span>{window.location.hostname==='epinoia-tools-community.pages.dev'&&<small className="footer-vat">P. IVA 13552010012</small>}</div></div><div className="footer-links"><a className="text-button" href={locale==='en'?'https://tools.epinoiastudio.it/en/':'https://tools.epinoiastudio.it/'} target="_blank" rel="noopener noreferrer">Epinoia Tools ↗</a><a className="text-button" href="https://github.com/epinoiastudio/Epinoia-Tools-Community" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a className="text-button" href={routeFor('privacy').path} onClick={e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();navigate('privacy')}}>Privacy e cookie</a></div><small>v3.7.0-community.2</small></footer>
<ToolDock page={page} kind={q.kind} go={navigate} openTool={openTool}
 action={page==='editor'&&<button type="button" className="dock-pdf primary" disabled={busy} onClick={()=>exportPDF()}>
  <span>{busy?<LoaderCircle className="spin" size={15}/>:<Download size={15}/>} PDF</span>
  <span className="sr-only">{q.kind==='proforma'?'Totale pro forma':'Totale preventivo'}</span>
  <b>{money(t.total)}</b>
 </button>}/>
<input hidden ref={importRef} type="file" accept=".json,application/json" onChange={loadJSON}/><input hidden ref={logoRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseLogo}/>{message&&<div role={problem?'alert':'status'} className={'toast'+(problem?' toast-error':'')}>{problem?<AlertCircle size={20}/>:<CheckCircle2 size={20}/>}<span>{message}</span><button className="icon-btn" aria-label="Chiudi notifica" onClick={()=>setMessage('')}><X size={16}/></button></div>}<dialog ref={dialogRef} onCancel={()=>setConfirm(null)} className="modal">{confirm&&<><h2>{confirm.title}</h2><p>{confirm.body}</p><div className="actions"><button className="secondary" onClick={()=>setConfirm(null)} autoFocus>Annulla</button>{confirm.choices?confirm.choices.map(c=><button key={c.label} className="secondary destination-choice" onClick={()=>{setConfirm(null);c.action()}}>{c.label}<ArrowRight size={16}/></button>):<button className="primary" onClick={()=>{const action=confirm.action;setConfirm(null);action()}}>Conferma</button>}</div></>}</dialog></div>}
export default App;