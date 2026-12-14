import {useId,type CSSProperties} from 'react';
import type {ToolId} from './ToolShelf';

// Shared artwork for the catalogue and tool headings. Each instance needs its
// own paint servers because the workspaces stay mounted when navigating.
export function ToolArt({kind}:{kind:ToolId}){
  const id=useId().replace(/:/g,'');
  const fill=(name:string)=>'url(#'+id+name+')';
  const rim=fill('rim'), face=fill('face'), ink=fill('ink'), dark='var(--glass-end)';
  const sheet={fill:face,stroke:rim,strokeWidth:1.6};
  const spark='M0-29Q4-4 29 0Q4 4 0 29Q-4 4-29 0Q-4-4 0-29';
  const doc=kind==='quote'||kind==='proforma';
  return <svg className={'tool-art art-'+kind} viewBox="0 0 340 200" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id={id+'rim'} x1=".15" y1="0" x2=".8" y2="1">
        <stop stopColor="#b29aff"/><stop offset=".25" stopColor="#f4eeff"/><stop offset=".6" stopColor="#9767fa"/><stop offset="1" stopColor="#4c32b3"/>
      </linearGradient>
      <linearGradient id={id+'face'} x1=".2" y1="0" x2=".8" y2="1">
        <stop stopColor="var(--glass-start)"/><stop offset=".36" stopColor="var(--glass-middle)"/><stop offset=".92" stopColor={dark}/>
      </linearGradient>
      <linearGradient id={id+'ink'} x1=".15" y1="0" x2=".75" y2="1">
        <stop stopColor="#faf8ff"/><stop offset=".34" stopColor="#c0acff"/><stop offset=".74" stopColor="#8861ff"/><stop offset="1" stopColor="#5c34ef"/>
      </linearGradient>
    </defs>
    {doc&&<g transform={kind==='quote'?'rotate(-9 170 100)':'rotate(8 170 100)'}>
      <g className="back-sheet"><rect x="106" y="36" width="104" height="132" rx="9" {...sheet} transform="rotate(-9 160 100)"/></g>
      <g className="art-move">
        <rect x="121" y="28" width="104" height="137" rx="9" {...sheet}/>
        <path d="M136 50h37" stroke={ink} strokeWidth="8" strokeLinecap="round"/>
        <path d="M136 76h72M136 89h72M136 102h39M136 130h25" stroke="var(--wire)" strokeWidth="4" strokeLinecap="round"/>
        <g className="doc-stamp">
          <circle cx="208" cy="134" r="28" fill={ink} stroke={rim} strokeWidth="2"/>
          {kind==='quote'?<path d="m197 134 8 8 14-17" stroke="#291552" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>:
           <path d="M218 122a14 14 0 1 0 0 24M192 131h19m-19 6h17" stroke="#291552" strokeWidth="3.3" strokeLinecap="round"/>}
        </g>
      </g>
    </g>}
    {kind==='price'&&<g>
      {[42,74,108,136].map((h,i)=><g key={h} transform={'translate('+(79+i*48)+' '+(168-h)+')'}>
        <g className="column" style={{'--order':i} as CSSProperties}>
          <path d={'M0 0l17-9 17 9v'+(h-10)+'l-17 9-17-9Z'} {...sheet}/>
          <path d={'M17 9 34 0v'+(h-10)+'l-17 9Z'} fill={ink} opacity=".53"/>
          <path d="M0 0l17-9 17 9-17 9Z" fill={ink}/>
        </g>
      </g>)}
      <path className="art-move" d="M73 109 132 64l25 3 55-42m-23-1 24 0-5 23" stroke={rim} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
    </g>}
    {kind==='planner'&&<g transform="rotate(-6 170 100)">
      <rect x="65" y="39" width="210" height="120" rx="13" {...sheet}/>
      <path d="M65 66h210M108 66v93m42-93v93m42-93v93m42-93v93" stroke="var(--wire)" strokeOpacity=".6"/>
      {[82,94,106].map(x=><circle key={x} cx={x} cy="53" r="3" fill="var(--wire)"/>)}
      {[0,1,2].map(n=><rect className="task-slot" style={{'--order':n} as CSSProperties} key={n} x={82+n*43} y={80+n*25} width={81} height="13" rx="6.5" fill={ink}/>)}
      <g className="art-move"><path d="M210 27v145" stroke="var(--action)" strokeWidth="2"/><circle cx="210" cy="27" r="5" fill="var(--action)"/></g>
    </g>}
    {kind==='brand'&&<g transform="translate(145 160)">
      {['#5130bd','#724bfb','#a28afc','#dacfff'].map((c,n)=><g key={c} transform={'rotate('+(61-n*29)+')'}><g className="swatch" style={{'--fold':(n-1.5)*12+'deg'} as CSSProperties}>
        <rect x="-25" y="-130" width="50" height="149" rx="9" {...sheet}/>
        <rect x="-21" y="-126" width="42" height="92" rx="6" fill={c}/>
        <path d="M-19-65h38m-38-31h38" stroke={dark} strokeOpacity=".43"/>
        <path d="M-21-66v-54q0-6 6-6h30q6 0 6 6v54Z" fill={ink} opacity=".35"/>
      </g></g>)}
      <circle r="7" stroke={rim} strokeWidth="2" fill={dark}/>
      <g transform="translate(103 -116) scale(.66)"><path className="art-move" d={spark} fill={ink}/></g>
    </g>}
    {kind==='images'&&<g>
      <g className="back-sheet"><rect x="76" y="38" width="169" height="114" rx="13" {...sheet} transform="rotate(-10 160 95)"/></g>
      <g className="art-move"><g transform="rotate(7 180 104)">
        <rect x="99" y="48" width="164" height="112" rx="12" {...sheet}/>
        <circle className="sun" cx="218" cy="81" r="14" fill={ink}/>
        <path d="M110 140 151 85l36 40 22-18 44 38v4H110Z" fill={ink}/>
        <path d="M110 144 151 85l24 59Z" fill="#eee7ff" opacity=".42"/>
      </g></g>
    </g>}
    {kind==='ai'&&<g>
      <path d="M66 100h208" stroke="var(--wire)" strokeWidth="1.5" strokeDasharray="4 5"/>
      <g transform="translate(48 77)"><rect width="47" height="46" rx="12" {...sheet}/><path d="M11 13h25v16H22l-7 6v-6h-4z" stroke={rim} strokeWidth="2" strokeLinejoin="round"/><path d="M17 19h13m-13 5h8" stroke={rim} strokeWidth="2" strokeLinecap="round"/></g>
      <g transform="translate(245 77)"><rect width="47" height="46" rx="12" {...sheet}/><path d="M23.5 9v28M9.5 23h28m-24-10 20 20m0-20-20 20" stroke={rim} strokeWidth="2" strokeLinecap="round"/></g>
      <g className="back-sheet"><rect x="112" y="46" width="116" height="112" rx="15" {...sheet} transform="rotate(-12 170 100)"/></g>
      <g className="art-move"><rect x="112" y="40" width="116" height="120" rx="15" {...sheet}/><path d="M112 70h116" stroke={rim} opacity=".7"/>
        {[128,138,148].map(x=><circle key={x} cx={x} cy="55" r="2.6" fill={rim}/>)}
        {[0,1,2,3].map(n=><g key={n}><rect x="125" y={80+n*16} width="12" height="8" rx="3" fill={ink}/><rect x="144" y={80+n*16} width={n===2?54:69} height="8" rx="4" fill={ink} opacity={.88-n*.12}/></g>)}
      </g>
      <g className="doc-stamp"><circle cx="221" cy="147" r="16" {...sheet}/><path d="m214 147 5 5 10-11" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></g>
    </g>}
    {kind==='qr'&&<g>
      <rect x="106" y="36" width="128" height="128" rx="12" {...sheet}/>
      <g stroke="var(--action)" strokeWidth="6">
        {[0,1,2].map(n=><g key={n} transform={'translate('+(n===1?184:123)+' '+(n===2?114:53)+')'}><rect width="33" height="33" rx="3"/><rect x="13" y="13" width="7" height="7"/></g>)}
        <path d="M171 50v20m0 9v14m-51 7h15m9 0h31v13h14v19h-18v18m44-36v21h-12v12h17m-28 0h-9"/>
      </g>
      <g className="art-move"><path d="M84 100h172" stroke="#845aff" strokeWidth="9" opacity=".36"/><path d="M84 100h172" stroke={rim} strokeWidth="3" strokeLinecap="round"/></g>
    </g>}
  </svg>
}
