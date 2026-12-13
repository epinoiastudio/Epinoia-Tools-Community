import {useState, type MouseEvent, type RefObject} from 'react';
import {ArrowRight, ArrowUpRight, Calculator, CalendarDays, FileText,
  FolderOpen, Image as ImageIcon, Palette, QrCode, ReceiptText} from 'lucide-react';
import {ToolsWeave} from './ToolsWeave';
import {toolPath,routeFor} from './routes';

export const catalogData = [
  {name:'Documenti', items:[
    {id:'quote',icon:FileText,title:'Preventivi',desc:'Offerte in PDF con il tuo logo.'},
    {id:'proforma',icon:ReceiptText,title:'Fattura pro forma',desc:'Documento non fiscale in PDF.'}
  ]},
  {name:'Business', items:[
    {id:'price',icon:Calculator,title:'Prezzi e margini',desc:'Costi, ricarichi e guadagno.'},
    {id:'planner',icon:CalendarDays,title:'Project Planner',desc:'Fasi, scadenze e pagamenti.'}
  ]},
  {name:'Design e web', items:[
    {id:'qr',icon:QrCode,title:'Generatore QR Code',desc:'Codici verificati in PNG o SVG.'},
    {id:'images',icon:ImageIcon,title:'Studio immagini',desc:'Ritaglio, compressione e conversione.'},
    {id:'brand',icon:Palette,title:'Brand Studio',desc:'Logo, palette e tipografia in un kit.'}
  ]}
] as const;
type Tool = typeof catalogData[number]['items'][number];
export type ToolId = Tool['id'];
export const tools = catalogData.flatMap<Tool>(group=>group.items);
type OpenTool = (id:ToolId)=>void;

function follow(e:MouseEvent<HTMLAnchorElement>, open:()=>void){
  if(e.button!==0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)return;
  e.preventDefault();
  open();
}

type HomeProps = {
  onOpen:OpenTool;
  onDemo:(kind:'quote'|'proforma')=>void;
  go:(page:'drafts')=>void;
  heading:RefObject<HTMLHeadingElement|null>;
};
export function ToolShelf({onOpen,onDemo,go,heading}:HomeProps){
  const [category,setCategory]=useState('Tutti');
  const selected=catalogData.find(group=>group.name===category);
  const items=selected?.items??tools;
  return <div className="tools-desk">
    <section className="tools-intro">
      <div className="intro-type"><span className="eyebrow">EDIZIONE COMMUNITY</span>
        <h1 ref={heading} tabIndex={-1}>Epinoia <em>Tools.</em></h1>
        <p>Sette strumenti gratuiti per i tuoi progetti.<br/>Tutto nel browser, senza account.</p>
        <a className="open-archive" href={routeFor("drafts").path} onClick={e=>follow(e,()=>go('drafts'))}>
          <FolderOpen size={19} strokeWidth={1.7}/> Apri archivio <ArrowUpRight size={17}/>
        </a>
      </div>
      <ToolsWeave/>
    </section>
    <section id="catalog" className="tool-shelf" aria-labelledby="shelf-title">
      <h2 className="sr-only" id="shelf-title">Strumenti</h2>
      <div className="shelf-filters" role="group" aria-label="Categoria strumenti">
        {['Tutti',...catalogData.map(group=>group.name)].map(name=>
          <button type="button" key={name} aria-pressed={category===name} onClick={()=>setCategory(name)}>
            {name}{name==='Tutti'&&<sup aria-hidden="true">{tools.length}</sup>}
          </button>)}
      </div>
      <span className="sr-only" role="status">{items.length} strumenti</span>
      <ul className="tool-list" key={category}>
        {items.map(t=>
          <li className="tool-line" key={t.id}>
            <a href={toolPath(t.id)} onClick={e=>follow(e,()=>onOpen(t.id))}>
              <t.icon className="line-icon" size={27} strokeWidth={1.6} aria-hidden="true"/>
              <span><strong>{t.title}</strong><small>{t.desc}</small></span>
              <ArrowRight className="line-arrow" size={22} strokeWidth={1.6} aria-hidden="true"/>
            </a>
            {(t.id==='quote'||t.id==='proforma')&&
              <button type="button" className="line-demo" onClick={()=>onDemo(t.id==='quote'?'quote':'proforma')} aria-label={'Prova la demo di '+t.title}>Demo</button>}
          </li>)}
      </ul>
    </section>
  </div>;
}
