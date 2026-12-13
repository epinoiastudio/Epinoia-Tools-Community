import {locale,localDecimal} from './locale';
import {Document,Page,Text,View,Image,StyleSheet,pdf} from '@react-pdf/renderer';
import {calculate,money,formatDate,partyLines,ink,decimal,documentName,documentDisclaimer,type Quote} from './model';
import {normalizeDesign,fonts,corner,rowPadding,logoDimensions,tint} from './design';
export function QuoteDocument({q}:{q:Quote}){
 const d=normalizeDesign(q.design),f=fonts[d.font],r=corner(d),row=rowPadding(d),logo=logoDimensions(d),accent=q.accent,soft=tint(accent),dark='#211B2B',muted='#625B70',line='#DED9E7';
 const executive=d.template==='executive',minimal=d.template==='minimal',studio=d.template==='studio',editorial=d.template==='editorial',plain=minimal||editorial;
 const gap=d.density==='compact'?15:d.density==='airy'?29:22, bold=f.bold;
 const s=StyleSheet.create({page:{fontFamily:f.pdf,fontSize:10,color:dark,padding:40,paddingBottom:54,lineHeight:1.45},
 top:{flexDirection:d.logoPosition==='left'?'row-reverse':'row',alignItems:editorial?'center':'flex-start',justifyContent:'space-between',gap:16,marginBottom:gap,padding:executive?15:studio?12:0,paddingBottom:plain?12:executive?15:studio?12:0,borderBottomWidth:plain?1:0,borderBottomColor:accent,borderLeftWidth:studio?4:0,borderLeftColor:accent,borderTopWidth:editorial?1:0,borderTopColor:accent,backgroundColor:executive||studio?soft:'#FFFFFF',borderRadius:executive?r:0},
 headCopy:{flex:1,minWidth:0,textAlign:editorial?'center':'left'},label:{fontSize:8,color:muted,letterSpacing:.9,marginBottom:5},headline:{fontSize:editorial?34:executive?26:studio?32:30,fontFamily:bold,lineHeight:1.08,marginBottom:8},
 logo:{width:logo.width,height:logo.height,objectFit:d.logoShape==='round'?'cover':'contain',borderRadius:logo.radius},logoFrame:{width:logo.width,height:logo.height,borderRadius:logo.radius,overflow:'hidden'},
 parties:{flexDirection:'row',gap:studio?13:24,marginBottom:gap},party:{flex:1,minWidth:0,padding:executive||studio?10:0,borderWidth:executive?1:0,borderColor:line,borderRadius:r,backgroundColor:studio?soft:'#FFFFFF'},
 name:{fontSize:12,fontFamily:bold,marginBottom:4},title:{fontSize:15,fontFamily:bold,marginBottom:7,textAlign:editorial?'center':'left'},description:{color:'#514B5D',marginBottom:gap},
 row:{flexDirection:'row',alignItems:'flex-start',paddingVertical:row,paddingHorizontal:5,borderBottomWidth:.6,borderBottomColor:line},
 head:{flexDirection:'row',paddingVertical:8,paddingHorizontal:5,borderRadius:r,fontSize:8,fontFamily:bold,borderBottomWidth:plain?1:0,borderBottomColor:accent,backgroundColor:plain?'#FFFFFF':executive?soft:accent,color:plain||executive?dark:ink(accent)},
 col1:{width:'43%',paddingRight:8},qty:{width:'13%',textAlign:'right',paddingRight:5},price:{width:'22%',textAlign:'right',paddingRight:5},total:{width:'22%',textAlign:'right'},
 itemTitle:{fontFamily:bold,marginBottom:3},itemDesc:{fontSize:9,color:muted},
 totals:{width:studio?'100%':'58%',alignSelf:'flex-end',marginTop:gap,marginBottom:gap},totalRow:{flexDirection:'row',justifyContent:'space-between',gap:8,paddingVertical:4},
 grand:{flexDirection:'row',justifyContent:'space-between',gap:8,padding:10,borderRadius:r,marginTop:7,fontSize:12,fontFamily:bold,backgroundColor:plain||executive?soft:accent,color:plain||executive?dark:ink(accent),borderTopWidth:editorial?1:0,borderTopColor:accent},
 note:{marginTop:d.density==='compact'?9:14},foot:{position:'absolute',bottom:24,left:40,right:40,borderTopWidth:.6,borderTopColor:line,paddingTop:8,fontSize:8,color:muted,flexDirection:'row',justifyContent:'space-between'}});
 const t=calculate(q),rows=[['Subtotale',money(t.subtotal)],...(q.discountType!=='none'?[['Sconto','- '+money(t.discount)]]:[]),...(q.taxEnabled?[['Imponibile',money(t.base)],['Imposta '+q.taxRate+'%',money(t.tax)]]:[])];
 const qty=(v:string)=>localDecimal(v.trim());
 return <Document title={documentName(q)+' '+q.number} author={q.issuer.name} language={locale}><Page size="A4" style={s.page} wrap>
 <View style={s.top} wrap={false}><View style={s.headCopy}><Text style={s.label}>{q.kind==='proforma'?'DOCUMENTO NON FISCALE':'OFFERTA COMMERCIALE'}</Text><Text style={s.headline}>{documentName(q)}</Text><Text>Rif. {q.number} · {formatDate(q.date)}</Text>{q.expiry&&<Text>{q.kind==='proforma'?'Pagamento entro':'Valido fino al'} {formatDate(q.expiry)}</Text>}</View>{q.logo?<View style={s.logoFrame}><Image src={q.logo} style={s.logo}/></View>:null}</View>
 <View style={s.parties}>{[[q.issuer,'DA'],[q.client,'PER']].map(([p,label],i)=>{const party=p as Quote['issuer'];return <View key={i} style={s.party}><Text style={s.label}>{label as string}</Text><Text style={s.name}>{party.name}</Text>{partyLines(party).map((text,j)=><Text key={j}>{text}</Text>)}</View>})}</View>
 {q.kind==='proforma'&&<Text style={{fontSize:9,color:muted,marginBottom:12}}>Documento informativo privo di validità fiscale. Non sostituisce una fattura.</Text>}{q.title&&<Text style={s.title} minPresenceAhead={18}>{q.title}</Text>}{q.description&&<Text style={s.description}>{q.description}</Text>}
 <View style={s.head} minPresenceAhead={28}><Text style={s.col1}>DESCRIZIONE</Text><Text style={s.qty}>QTÀ</Text><Text style={s.price}>UNITARIO</Text><Text style={s.total}>IMPORTO</Text></View>
 {q.items.map((item,i)=><View key={item.id} style={[s.row,executive&&i%2===1?{backgroundColor:'#F7F7FA'}:{}]}><View style={s.col1}><Text style={s.itemTitle}>{item.title}</Text>{item.description&&<Text style={s.itemDesc}>{item.description}</Text>}</View><Text style={s.qty}>{qty(item.quantity)}</Text><Text style={s.price}>{money(decimal(item.price)!)}</Text><Text style={s.total}>{money(t.lines[i])}</Text></View>)}
 <View style={s.totals} wrap={false}>{rows.map(([k,v])=><View key={k} style={s.totalRow}><Text>{k}</Text><Text>{v}</Text></View>)}<View style={s.grand}><Text>Totale</Text><Text>{money(t.total)}</Text></View></View>
 {[[q.payment,'PAGAMENTO'],[q.delivery,'TEMPI E CONSEGNA'],[q.notes,'NOTE']].filter(([v])=>v).map(([v,k])=><View key={k} style={s.note}><Text style={s.label} minPresenceAhead={15}>{k}</Text><Text>{v}</Text></View>)}
 <View fixed style={s.foot}><Text>{documentDisclaimer(q)}</Text><Text render={({pageNumber,totalPages})=>pageNumber+' / '+totalPages}/></View></Page></Document>
}
export const generatePDF=(q:Quote)=>pdf(<QuoteDocument q={q}/>).toBlob();
