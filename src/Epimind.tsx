import {useEffect, useState, type RefObject} from 'react';
import {ArrowLeft, ArrowUpRight, ArrowRightLeft, LockKeyhole, Pause, Play} from 'lucide-react';
import {locale} from './locale';
import {useDecorativeMotion} from './motion';
import './epimind.css';

const en=locale==='en';
const app='https://epimind.silkensage129.chatgpt.site/'+(en?'?lang=en':'');
const examples=en?[
 ['Decision','The podcast launches on Friday.','When should we publish the trailer?','The launch is on Friday. How about a teaser on Wednesday?'],
 ['Progress','The first three interviews are edited.','Where did we leave off?','Three interviews are ready. Let’s start with the fourth.'],
 ['Note','Each episode opens with a question.','Write an opening about travel.','“When was the last time you got lost on purpose?”']
]:[
 ['Decisione','Il podcast debutta venerdì.','Quando pubblichiamo il trailer?','Il debutto è venerdì. Che ne dici di un’anteprima mercoledì?'],
 ['Avanzamento','Ho montato le prime tre interviste.','Da dove ripartiamo?','Le prime tre interviste sono pronte. Iniziamo dalla quarta.'],
 ['Nota','Ogni episodio si apre con una domanda.','Scrivi un’apertura sul viaggio.','«Quando è stata l’ultima volta che ti sei perso di proposito?»']
];

// Hero illustration, separate from the untouched wordmark. The profiles are
// the two path data strings in Epimind_04_Trasparente_per_sfondo_chiaro.svg.
const crescent='M120.909,53.477 A76,76 0 1 0 120.909,202.523 A80,80 0 0 1 120.909,53.477Z'
const spark='M128,92 Q135.2,120.8 164,128 Q135.2,135.2 128,164 Q120.8,135.2 92,128 Q120.8,120.8 128,92Z'
function Sculpture(){
 // Each glass layer follows the original arc. A half turn forms its counterpart.
 const count=26
 const slices=Array.from({length:count},(_,i)=>{
  const t=i/(count-1),d=t-.5
  const x=(30*d-19).toFixed(2),y=(-16*d).toFixed(2),angle=(-12*d).toFixed(2)
  const scale=(1.09-.18*t+.07*Math.sin(t*Math.PI)).toFixed(3)
  return <g key={i} transform={`translate(${x} ${y}) rotate(${angle} 128 128) translate(128 128) scale(${scale}) translate(-128 -128)`}>
   <use className="em-leaf" href="#em-crescent" style={{animationDelay:i*17+'ms'}} fill="url(#em-glass)" fillOpacity={i===0 ? .85 : i===count-1 ? .44 : .17} stroke="url(#em-rim)" strokeWidth={i===count-1 ? .8 : .48}/>
  </g>
 })
 return <svg className="em-sculpture" aria-hidden="true" viewBox="-12 -4 280 264" fill="none">
 <defs>
  <path id="em-crescent" d={crescent}/>
  <path id="em-star" d={spark} strokeLinejoin="round"/>
  <linearGradient id="em-glass" x1="0" x2=".28" y1="0" y2="1">
   <stop stopColor="#f6f1ff"/><stop offset=".13" stopColor="#8663ff"/><stop offset=".29" stopColor="#4217c1"/>
   <stop offset=".5" stopColor="#100536"/><stop offset=".76" stopColor="#6532f3"/><stop offset=".9" stopColor="#ab91ff"/><stop offset="1" stopColor="#311694"/>
  </linearGradient>
  <linearGradient id="em-rim" x1=".3" x2=".72" y1="0" y2="1">
   <stop stopColor="#daceff"/><stop offset=".1" stopColor="#ffffff"/><stop offset=".24" stopColor="#9174ff"/><stop offset=".42" stopColor="#c1b2ff"/>
   <stop offset=".57" stopColor="#532ce7"/><stop offset=".72" stopColor="#bca3ff"/><stop offset=".85" stopColor="white"/><stop offset="1" stopColor="#7143ff"/>
  </linearGradient>
  <linearGradient id="em-pearl" x1=".28" y1="0" x2=".68" y2="1">
   <stop stopColor="#9165ff"/><stop offset=".43" stopColor="#fff"/><stop offset=".58" stopColor="#f8f2ff"/><stop offset="1" stopColor="#986eff"/>
  </linearGradient>
  <radialGradient id="em-light"><stop stopColor="#fffdff"/><stop offset=".22" stopColor="#bba4ff" stopOpacity=".57"/><stop offset=".46" stopColor="#7a43ff" stopOpacity=".43"/><stop offset="1" stopColor="#5a27fc" stopOpacity="0"/></radialGradient>
  <linearGradient id="em-reflection">
   <stop stopColor="#fff" stopOpacity="0"/><stop offset=".48" stopColor="#e4dbff" stopOpacity=".04"/>
   <stop offset=".62" stopColor="white" stopOpacity=".54"/><stop offset=".7" stopColor="#fff" stopOpacity=".12"/><stop offset="1" stopColor="white" stopOpacity="0"/>
  </linearGradient>
  <clipPath id="em-cut"><use href="#em-crescent"/></clipPath>
  <g id="em-wing">{slices}
   <g clipPath="url(#em-cut)"><g transform="rotate(26 72 128)"><rect className="em-shine" x="-80" y="12" width="72" height="232" fill="url(#em-reflection)"/></g></g>
  </g>
 </defs>
 <g className="em-tilt">
  <g className="em-spread"><use href="#em-wing"/></g>
  <g transform="rotate(180 128 128)"><g className="em-spread"><use href="#em-wing"/></g></g>
 </g>
 <g className="em-jewel">
  <circle className="em-glint" cx="128" cy="128" r="66" fill="url(#em-light)"/>
  <use href="#em-star" stroke="url(#em-rim)" strokeWidth="3" fill="url(#em-pearl)"/>
  <path d="M128 92Q125 125 164 128Q135.2 120.8 128 92M128 164Q131 131 92 128Q120.8 135.2 128 164" fill="#7145df" opacity=".28"/>
  <use href="#em-star" transform="translate(128 128) scale(.92) translate(-128 -128)" stroke="white" strokeWidth=".5"/>
 </g></svg>
}

function Example(){
 const [choice,select]=useState(0);
 const [reverse,flip]=useState(false);
 const [type,memory,question,answer]=examples[choice];
 return <section className="em-demo" aria-labelledby="example-title">
  <div>
   <span className="em-label">{en?'Interactive example':'Esempio interattivo'}</span>
   <h2 id="example-title">{en?'One project, two chats.':'Un progetto, due chat.'}</h2>
   <p>{en?'Pick a memory to see how it changes the next conversation. This demo runs locally.':'Scegli un ricordo e guarda come cambia la conversazione successiva. La simulazione resta nel browser.'}</p>
   <div className="em-options" role="group" aria-label={en?'Memory type':'Tipo di ricordo'}>
    {examples.map(([label],i)=><button key={label} aria-pressed={i===choice} onClick={()=>select(i)}>{label}</button>)}
   </div>
  </div>
  <div className="em-sample" aria-live="polite" aria-atomic="true">
   <div className="em-from"><strong>{reverse?'Claude':'ChatGPT'}</strong>
    <button onClick={()=>flip(!reverse)} aria-label={en?'Swap assistants':'Inverti assistenti'} title={en?'Swap assistants':'Inverti assistenti'}><ArrowRightLeft size={18}/></button>
   </div>
   <div key={type+reverse}>
    <p>{memory}</p>
    <div className="em-saved"><img src="/epimind-icon.svg" alt="" width="24" height="24"/>{type} · Epimind</div>
    <strong>{reverse?'ChatGPT':'Claude'}</strong>
    <p>{question}</p><p className="em-answer">{answer}</p>
   </div>
  </div>
 </section>;
}
export default function Epimind({heading,back}:{heading:RefObject<HTMLHeadingElement|null>;back:()=>void}){
 const {paused,reduced,toggle}=useDecorativeMotion();
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[heading]);
 return <div className="em-product">
  <button className="em-back" onClick={back}><ArrowLeft size={17}/>{en?'All tools':'Tutti gli strumenti'}</button>
  <section className="em-hero">
   <div className="em-copy">
    <h1 tabIndex={-1} ref={heading}><img src="/epimind-icon.svg" alt="" width="36" height="36"/>Epimind</h1>
    <div lang="en" className="em-title">One memory.<br/><em>Every AI.</em></div>
    <p>{en?'Save a decision in ChatGPT and pick up in Claude, or the other way around. You choose what to remember.':'Salva una decisione in ChatGPT e riparti da lì in Claude, o viceversa. Scegli tu cosa ricordare.'}</p>
    <div><a className="em-open" href={app} target="_blank" rel="noopener noreferrer">{en?'Open Epimind':'Apri Epimind'}<ArrowUpRight size={20}/></a>
    <small>{en?'Opens in a new tab. Sign in with ChatGPT.':'Si apre in una nuova scheda. Accesso con ChatGPT.'}</small></div>
   </div>
   <div className="em-stage"><Sculpture/>
    {!reduced&&<button className="em-motion" onClick={toggle} aria-label={paused?(en?'Play animation':'Avvia animazione'):(en?'Pause animation':'Pausa animazione')}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>}
   </div>
  </section>
  <Example/>
  <div className="em-boundary"><LockKeyhole size={21}/><p>{en?'Epimind is a separate service. Your local files and drafts stay here. Connected assistants can read your 20 most recent memories.':'Epimind è un servizio separato. I tuoi file e le tue bozze locali restano qui. Gli assistenti collegati possono leggere i 20 ricordi più recenti.'}</p></div>
 </div>;
}
