import {useEffect,type RefObject} from 'react';
import {ArrowRight,Monitor,Info,ShieldCheck,FolderOpen} from 'lucide-react';

export default function PrivacyPage({heading,system,onArchive,onSystem}:{
 heading:RefObject<HTMLHeadingElement|null>;system:boolean;onArchive:()=>void;onSystem:()=>void;
}){
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[heading]);
 return <section className="simple-page privacy-page">
  <span className="eyebrow">PRIVACY / TRASPARENZA</span><h1 ref={heading} tabIndex={-1}>Privacy e funzionamento<span className="brand-dot">.</span></h1>
  <p>Questa è l’edizione Community, separata dal servizio ospitato originale.</p>
  <div className="info-card"><ShieldCheck size={26}/><div><h3>Elaborazione locale</h3><p>I lavori vengono elaborati nel browser. Non è richiesto un account. Il salvataggio nell’archivio è esplicito; le modifiche non salvate possono andare perse alla chiusura.</p></div></div>
  <div className="info-card"><Info size={26}/><div><h3>Epimind</h3><p>Epimind si apre su un sito separato e richiede l’accesso con ChatGPT per usare la memoria. Nessuna bozza o informazione dell’archivio locale viene trasferita.</p></div></div>
 <div className="info-card"><FolderOpen size={26}/><div><h3>Archivio e file</h3><p>IndexedDB e localStorage conservano lavori, tema e lingua sul dispositivo. I file esportati e la memoria locale non sono cifrati dall’applicazione. Proteggi il profilo del browser e i file; puoi eliminare i lavori o cancellare i dati del sito. Le copie scaricate non vengono eliminate automaticamente. I QR Wi-Fi archiviati non conservano la password; Studio immagini archivia solo le impostazioni.</p><p>I preferiti e gli ultimi tre strumenti sono memorizzati sul dispositivo; i recenti si aggiornano automaticamente durante la navigazione. Puoi rimuovere i preferiti e svuotare i recenti dalla home. Il profilo attività contiene soltanto i dati professionali e il kit grafico che scegli di salvare; non è un account e non contiene i dati dei clienti, i documenti o gli importi. Puoi aggiornare o eliminare il profilo nei relativi controlli.</p></div></div>
  <div className="info-card"><Info size={26}/><div><h3>Hosting indipendente</h3><p>Chi ospita questa edizione è responsabile della propria informativa, dei log tecnici e dei servizi eventualmente aggiunti. Non usare dati reali in demo, issue o test. I preventivi e le pro forma non sono fatture fiscali.</p></div></div>
  <div className="actions"><button className="secondary" onClick={onArchive}>Gestisci archivio locale <ArrowRight size={16}/></button><button className="secondary" aria-pressed={system} onClick={onSystem}><Monitor size={16}/> Segui tema di sistema</button></div>
 </section>;
}
