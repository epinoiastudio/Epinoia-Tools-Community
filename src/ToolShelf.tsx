import {locale} from './locale';
import {readShortcuts,saveShortcuts,type Shortcuts} from './shortcuts';
import {useLayoutEffect,useRef,useState, type MouseEvent, type RefObject} from 'react';
import {Star,History,X,ArrowDown, ArrowUpRight, Calculator, CalendarDays, FileText,
  FolderOpen, Image as ImageIcon, Palette, QrCode, ReceiptText} from 'lucide-react';
import {useDecorativeMotion} from './motion';
import {ToolsStack} from './ToolsWeave';
import {ToolArt} from './ToolArt';
import {toolPath,routeFor} from './routes';

function EpimindIcon({size}:{size:number;strokeWidth:number}){
 return <img src="/epimind-icon.svg" alt="" width={size} height={size}/>;
}

export const catalogData = [
  {name:'Documenti',summary:'Dalla prima offerta alla richiesta di pagamento.', items:[
    {id:'quote',icon:FileText,title:'Preventivi',desc:'Offerte in PDF con il tuo logo.'},
    {id:'proforma',icon:ReceiptText,title:'Fattura pro forma',desc:'Documento non fiscale in PDF.'}
  ]},
  {name:'Business',summary:'Gestisci prezzi, progetti e decisioni.', items:[
    {id:'price',icon:Calculator,title:'Prezzi e margini',desc:'Costi, ricarichi e guadagno.'},
    {id:'planner',icon:CalendarDays,title:'Project Planner',desc:'Fasi, scadenze e pagamenti.'},
    {id:'epimind',icon:EpimindIcon,title:'Epimind',desc:'Una memoria per ChatGPT e Claude.'}
  ]},
  {name:'Design e web',summary:'Prepara i materiali da condividere con i clienti.', items:[
    {id:'qr',icon:QrCode,title:'Generatore QR Code',desc:'Codici verificati in PNG o SVG.'},
    {id:'images',icon:ImageIcon,title:'Studio immagini',desc:'Ritaglio, compressione e conversione.'},
    {id:'brand',icon:Palette,title:'Brand Studio',desc:'Logo, palette e tipografia in un kit.'}
  ]}
] as const;
type Tool = typeof catalogData[number]['items'][number];
export type ToolId = Tool['id'];
export const tools = catalogData.flatMap<Tool>(group=>group.items);



function follow(e:MouseEvent<HTMLAnchorElement>, open:()=>void){
  if(e.button!==0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)return;
  e.preventDefault();
  open();
}

type HomeProps = {
  initialCategory?:string;
  onOpen:(id:ToolId,category:string)=>void;
  go:(page:'drafts')=>void;
  heading:RefObject<HTMLHeadingElement|null>;
};
export function ToolShelf({initialCategory,onOpen,go,heading}:HomeProps){
  const [category,setCategory]=useState(initialCategory??'Tutti');
  const [shortcuts,setShortcuts]=useState(readShortcuts);
  const [temporary,setTemporary]=useState(false);
  function update(next:Shortcuts){
    setTemporary(!saveShortcuts(next));
    setShortcuts(next);
  }
  function favorite(id:ToolId){
    const pins=shortcuts.favorites;
    update({...shortcuts,favorites:pins.includes(id)?pins.filter(key=>key!==id):[...pins,id]});
  }
  // Retain full history so unpinning restores the original position.
  const recent=shortcuts.recent.filter(id=>!shortcuts.favorites.includes(id));
  function links(list:ToolId[]){
    return list.map(id=>{
      const tool=tools.find(t=>t.id===id)!;
      return <a href={toolPath(id)} key={id} onClick={e=>follow(e,()=>onOpen(id,category))}>{tool.title}</a>;
    });
  }
  const shelf=useRef<HTMLElement>(null);
  const {paused}=useDecorativeMotion();
  const reveal=useRef<'scroll'|'filter'|'skip'>(initialCategory?'skip':'scroll');
  const fromLine=useRef<DOMRect|null>(null);
  const underline=useRef<HTMLElement>(null);
  function filter(name:string,event:MouseEvent<HTMLButtonElement>){
    if(category===name)return;
    reveal.current=event.detail&&!paused?'filter':'skip';
    fromLine.current=reveal.current==='filter'?underline.current?.getBoundingClientRect()??null:null;
    setCategory(name);
  }
  useLayoutEffect(()=>{
    const root=shelf.current;
    if(paused)reveal.current='skip';
    if(!root||reveal.current==='skip'||!Element.prototype.animate)return;
    const line=underline.current,from=fromLine.current;
    if(line&&from){
      const to=line.getBoundingClientRect();
      if(to.width)line.animate([
        {transform:'translateX('+(from.x-to.x)+'px) scaleX('+from.width/to.width+')'},
        {transform:'none'}
      ],{duration:270,easing:'cubic-bezier(.22,.74,.15,1)'});
      fromLine.current=null;
    }
    const duration=reveal.current==='filter'?290:420;
    const animations=new Set<Animation>();
    const observer=new IntersectionObserver(entries=>{
      let stagger=0;
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        observer.unobserve(entry.target);
        if(entry.target.matches(':focus-within')||entry.boundingClientRect.top<0)continue;
        const motion=entry.target.animate([
          {opacity:.25,transform:'translateY(12px)'},
          {opacity:1,transform:'none'}
        ],{duration,delay:Math.min(3,stagger++)*42,easing:'cubic-bezier(.22,.74,.15,1)',fill:'backwards'});
        animations.add(motion);
        motion.onfinish=()=>animations.delete(motion);
      }
    },{rootMargin:'0px 0px 32px'});
    root.querySelectorAll('.group-copy,li').forEach(el=>observer.observe(el));
    return ()=>{observer.disconnect();animations.forEach(animation=>animation.cancel())};
  },[category,paused]);
  const groups=catalogData.filter(group=>category==='Tutti'||group.name===category);
  const archiveLink=<a className="archive-link" href={routeFor('drafts').path} onClick={e=>follow(e,()=>go('drafts'))}>
    <FolderOpen size={19} strokeWidth={1.7}/> Apri archivio
  </a>;
  function explore(){
    const area=document.getElementById('catalog');
    area?.focus({preventScroll:true});
    area?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return <div className="tools-desk">
    <section className="tools-intro">
      <div className="intro-type"><div className="community-kicker"><span className="eyebrow">EDIZIONE COMMUNITY</span><a className="archive-link" href="https://github.com/epinoiastudio/Epinoia-Tools-Community" target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={17} aria-hidden="true"/></a></div>
        <h1 ref={heading} tabIndex={-1}>Strumenti per <em>chi crea.</em></h1>
        <p>Sette strumenti open source per preventivi, immagini e progetti. Tutto nel browser, senza registrazione.</p>
        <div className="intro-actions">
          <button type="button" className="explore" onClick={explore}>Esplora gli strumenti <ArrowDown size={18}/></button>
          {archiveLink}
        </div>
      </div>
      <ToolsStack/>
    </section>
    <nav className="community-products" aria-label={locale==='en'?'Explore Epinoia':'Scopri Epinoia'}>
      <a href={locale==='en'?'https://tools.epinoiastudio.it/en/apps/epidrop/':'https://tools.epinoiastudio.it/app/epidrop/'} target="_blank" rel="noopener noreferrer">
        <img alt="" src="/epidrop-cometa.svg"/>
        <div><strong>Epidrop</strong><span>{locale==='en'?'Convert files with a gesture on Mac.':'Converti i file con un gesto sul Mac.'}</span></div>
        <ArrowUpRight aria-hidden="true"/>
      </a>
      <a href={toolPath('epimind')} onClick={e=>follow(e,()=>onOpen('epimind','Tutti'))}>
        <img alt="" src="/epimind-crescenti.svg"/>
        <div><strong>Epimind</strong><span>{locale==='en'?'Try shared memory for ChatGPT and Claude.':'Prova la memoria condivisa tra ChatGPT e Claude.'}</span></div>
        <ArrowUpRight aria-hidden="true"/>
      </a>
    </nav>
    <section ref={shelf} id="catalog" className="tool-shelf" tabIndex={-1} aria-labelledby="shelf-title">
      <div className="shelf-head">
        <h2 id="shelf-title">Strumenti</h2>
        <div className="shelf-filters" role="group" aria-label="Categoria strumenti">
          {['Tutti',...catalogData.map(group=>group.name)].map(name=>
            <button type="button" key={name} aria-pressed={category===name} onClick={e=>filter(name,e)}>
              {category===name&&<i ref={underline} aria-hidden="true"/>}
              {name}{name==='Tutti'&&<sup aria-hidden="true">{tools.length}</sup>}
            </button>)}
        </div>
      </div>
      {(shortcuts.favorites.length>0||recent.length>0)&&<nav className="shortcut-strip" aria-label="Accesso rapido">
        {shortcuts.favorites.length>0&&<div><b><Star size={16}/> Preferiti</b>{links(shortcuts.favorites)}</div>}
        {recent.length>0&&<div><b><History size={16}/> Recenti</b>{links(recent)}
          <button type="button" onClick={()=>update({...shortcuts,recent:[]})} aria-label="Svuota recenti" title="Svuota recenti"><X size={15}/></button>
        </div>}
      </nav>}
      {temporary&&<p role="status">Il browser non consente di salvare le preferenze.</p>}
      <span className="sr-only" role="status">{groups.reduce((n,g)=>n+g.items.length,0)} strumenti disponibili</span>
      {groups.map(group=>
        <section className="shelf-group" key={group.name}>
          <div className="group-copy"><h3>{group.name}</h3><p>{group.summary}</p></div>
          <ul className="tool-list">
            {group.items.map(t=><li key={t.id}>
              <a id={'entry-'+t.id} className="tool-entry" href={toolPath(t.id)} onClick={e=>follow(e,()=>onOpen(t.id,category))}>
                <span className="tool-visual"><ToolArt kind={t.id}/></span>
                <span className="entry-copy"><strong>{t.title}</strong><small>{t.desc}</small></span>
                <ArrowUpRight className="entry-arrow" size={23} strokeWidth={1.7} aria-hidden="true"/>
              </a>
              <button type="button" aria-pressed={shortcuts.favorites.includes(t.id)}
                className="favorite-tool" aria-label={'Preferiti · '+t.title}
                title={shortcuts.favorites.includes(t.id)?'Rimuovi dai preferiti':'Aggiungi ai preferiti'} onClick={()=>favorite(t.id)}>
                <Star size={18} strokeWidth={1.7} fill={shortcuts.favorites.includes(t.id)?'currentColor':'none'}/>
              </button>
            </li>)}
          </ul>
        </section>)}
    </section>
    <section className="archive-band">
      <div><h2>I tuoi lavori</h2><p>Ritrova le bozze e i progetti che hai salvato in questo browser.</p></div>
      {archiveLink}
    </section>
  </div>;
}
