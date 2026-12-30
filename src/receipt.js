/* Standalone receipt reading: Tesseract runs on the phone, so the photo never leaves it. */
{
const SHOPS=[['Groceries','tesco|sainsbury|asda|aldi|lidl|morrisons|waitrose|co-?op|iceland|ocado|farmfoods|costco|wing yip|h mart|spar|budgens|londis'],['Eating out','mcdonald|starbucks|costa|pret|greggs|nando|kfc|subway|burger king|pizza hut|pizza express|domino|wagamama|caffe nero|five guys|itsu|wetherspoon'],['Transport','shell|esso|texaco|tfl|trainline|uber|national rail|ncp|gulf'],['Home','ikea|b&q|screwfix|homebase|wickes|toolstation|dunelm'],['Health','boots|superdrug|lloyds pharmacy|holland & barrett|specsavers'],['Shopping','marks & spencer|m&s|primark|next|h&m|zara|uniqlo|john lewis|argos|currys|tk maxx|wilko|poundland|amazon|decathlon|sports direct|waterstones|the works'],['Fun','odeon|vue|cineworld|picturehouse']];
const WORDS=[['Transport','unleaded|diesel|petrol|litres?|pump|parking|taxi|train|bus fare'],['Eating out','restaurant|cafe|coffee|latte|cappuccino|pizza|burger|table|covers|server|service charge|takeaway|bistro|kitchen'],['Health','pharmacy|chemist|prescription|dental|dentist|optician|paracetamol|ibuprofen|vitamins?'],['Travel','hotel|booking|airways|airlines?|check-?in|nights?'],['Fun','cinema|theatre|museum|admission|tickets?'],['Groceries','milk|bread|eggs|bananas?|apples?|cheese|chicken|potato(?:es)?|supermarket|grocer(?:y|ies)|butter|rice'],['Bills','invoice|electricity|broadband|water bill|gas bill'],['Home','paint|timber|furniture|hardware|garden'],['Shopping','shirt|dress|shoes|jeans|jacket|socks']];
const has=(t,w)=>(t.match(new RegExp('(?<![a-z])(?:'+w+')(?![a-z])','gi'))||[]).length;
const MONEY=/(?<![\d.,])(-?)\s?(?:HK\$|[£€$])?\s?(\d{1,3}(?:,\d{3})+|\d{1,6})\s?[.,]\s?(\d{2})(?![\d%]|[.,]\d)/g;
const amounts=l=>[...l.matchAll(MONEY)].filter(m=>!m[1]).map(m=>+(m[2].replace(/,/g,'')+'.'+m[3])).filter(n=>n>0);
const MON='jan feb mar apr may jun jul aug sep oct nov dec'.split(' '),two=n=>String(n).padStart(2,'0');
function day(y,m,d){y=+y;m=+m;d=+d;if(y<100)y+=2000;if(m>12&&d<=12)[m,d]=[d,m];const x=new Date(y,m-1,d),n=new Date();return x.getMonth()===m-1&&x.getDate()===d&&x<=n&&y>=n.getFullYear()-10?y+'-'+two(m)+'-'+two(d):null}
function findDate(t){let m;
  const M='(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
  for(m of t.matchAll(/(?<!\d)(20\d\d)[-\/.](\d{1,2})[-\/.](\d{1,2})(?!\d)/g)){const d=day(m[1],m[2],m[3]);if(d)return d}
  for(m of t.matchAll(/(?<!\d)(\d{1,2})\s?[-\/.]\s?(\d{1,2})\s?[-\/.]\s?(20\d\d|\d\d)(?!\d)/g)){const d=day(m[3],m[2],m[1]);if(d)return d}
  for(m of t.matchAll(new RegExp('(?<!\\d)(\\d{1,2})(?:st|nd|rd|th)?[\\s\\-\\/]*'+M+'[\\s\\-\\/,.\']*(20\\d\\d|\\d\\d)(?!\\d)','gi'))){const d=day(m[3],MON.indexOf(m[2].toLowerCase())+1,m[1]);if(d)return d}
  for(m of t.matchAll(new RegExp(M+'\\s*(\\d{1,2})(?:st|nd|rd|th)?[\\s,]+(20\\d\\d)','gi'))){const d=day(m[3],MON.indexOf(m[1].toLowerCase())+1,m[2]);if(d)return d}
  return null}
function findTotal(L){
  const no=/sub\s?-?\s?total|saving|saved|discount|points|\bvat\b|\btax\b|change|items?\b|qty|net total|before/i;
  const tiers=[/grand\s?total|total\s?(to pay|due|paid|amount)|amount\s?(due|paid|payable)|balance\s?(due|to pay)|to pay/i,/\bt[o0]ta[l1i]\b|\bbalance\b/i,/visa|mastercard|contactless|debit|credit|amex|\bsale\b|\bcard\b|apple pay/i];
  for(const t of tiers){const f=[];L.forEach((l,i)=>{if(!t.test(l)||no.test(l))return;let a=amounts(l);if(!a.length&&L[i+1]&&!no.test(L[i+1]))a=amounts(L[i+1]);if(a.length)f.push(a[a.length-1])});if(f.length)return Math.max(...f)}
  return null}
/* body: rows with their prices; top: the same photo read for headings */
function parseReceipt(body,top=''){
  const cut=t=>t.split('\n').map(l=>l.trim()).filter(Boolean),B=cut(body),L=[...cut(top),...B],all=L.join('\n'),head=[...cut(top).slice(0,8),...B.slice(0,8)].join('\n');let merchant=null,category=null;
  for(const[c,w]of SHOPS){const m=head.match(new RegExp('(?<![a-z])(?:'+w+')(?:\'?s)?(?![a-z])','i'));if(m){category=c;merchant=m[0].length<4?m[0].toUpperCase():m[0].toLowerCase().replace(/(^|[\s-])[a-z]/g,x=>x.toUpperCase());break}}
  if(!merchant){const l=L.slice(0,6).find(l=>(l.match(/[a-z]/gi)||[]).length>=4&&(l.match(/[a-z\s&']/gi)||[]).length/l.length>.75&&!/receipt|welcome|thank|invoice|tel\b|phone|www|vat|road|street|date|time/i.test(l));if(l)merchant=l.replace(/^[^a-z0-9]+|[^a-z0-9)]+$/gi,'')}
  if(!category){let b=0;for(const[c,w]of WORDS){const n=has(all,w);if(n>b){b=n;category=c}}}
  const cur=/HK\$/.test(all)?'HKD':/£/.test(all)?'GBP':/€/.test(all)?'EUR':null;
  return{total:findTotal(B),date:findDate(all),merchant,category,currency:cur}}
/* even out shadows: divide each pixel by the brightness around it */
function clean(c){const w=c.width,h=c.height,x=c.getContext('2d',{willReadFrequently:true}),s=document.createElement('canvas');s.width=Math.max(8,w>>5);s.height=Math.max(8,h>>5);const q=s.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,s.width,s.height);
  const b=document.createElement('canvas');b.width=w;b.height=h;const y=b.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(s,0,0,w,h);
  const d=x.getImageData(0,0,w,h),e=y.getImageData(0,0,w,h).data,p=d.data;for(let i=0;i<p.length;i+=4){const g=.3*p[i]+.59*p[i+1]+.11*p[i+2],k=.3*e[i]+.59*e[i+1]+.11*e[i+2];p[i]=p[i+1]=p[i+2]=Math.min(255,g/Math.max(k,30)*235)}x.putImageData(d,0,0);return c}
let lib=null;
const loadLib=()=>lib||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='ocr/tesseract.min.js';s.onload=ok;s.onerror=()=>{lib=null;s.remove();no({code:'load'})};document.head.append(s)});
window.parseReceipt=parseReceipt;
window.receiptReader=async(canvas,signal,progress)=>{
  await loadLib();const at=f=>new URL('ocr/'+f,location.href).href;let w,half=0;
  try{
    w=await Tesseract.createWorker('eng',1,{workerPath:at('worker.min.js'),corePath:at('').replace(/\/$/,''),langPath:at('').replace(/\/$/,''),workerBlobURL:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')progress(Math.round(half+m.progress*50)+'%')}});
    if(signal.aborted)throw{code:'cancelled'};
    const im=clean(canvas),pass=async m=>{await w.setParameters({tessedit_pageseg_mode:m});const{data}=await w.recognize(im,{rotateAuto:true});if(signal.aborted)throw{code:'cancelled'};return data.text};
    half=0;const top=await pass('3');half=50;const body=await pass('6');return parseReceipt(body,top)
  }finally{w?.terminate()}};
}
