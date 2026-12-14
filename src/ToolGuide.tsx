import toolGuides from './toolGuides.json';
import englishGuides from './toolGuides.en.json';
import {locale} from './locale';
import {tools as allTools,type ToolId} from './ToolShelf';
import {toolPath,routeFor} from './routes';
type Guide = {heading:string;intro:string;steps:string[];tip:string;related:string[]};
export default function ToolGuide({routeId,onOpen}:{routeId:string;onOpen:(id:ToolId)=>void}){
 const guide=((locale==='en'?englishGuides:toolGuides) as Record<string,Guide>)[routeId];if(!guide)return null;
 return <section className="tool-guide" aria-labelledby="tool-guide-title"><span className="eyebrow">GUIDA RAPIDA</span><h2 id="tool-guide-title">{guide.heading}</h2><p>{guide.intro}</p><ol>{guide.steps.map(step=><li key={step}>{step}</li>)}</ol><p className="tool-guide-tip"><strong>Consiglio pratico.</strong> {guide.tip}</p><nav aria-label="Strumenti correlati" className="tool-guide-related"><strong>Continua con</strong>{guide.related.map(id=>{const tool=allTools.find(t=>t.id===id);return tool?<a key={id} href={toolPath(tool.id)} onClick={e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();onOpen(tool.id)}}>{routeFor(tool.id==='quote'||tool.id==='proforma'?'editor':tool.id,tool.id==='proforma'?'proforma':'quote').title.split(' | ')[0]} <span aria-hidden="true">↗</span></a>:null})}</nav></section>;
}
