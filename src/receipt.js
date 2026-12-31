/* Standalone receipt reading: Tesseract runs on the phone, so the photo never leaves it. */
{
const HK=[['Snack','759阿信屋|阿信屋|優品360|零食物語|best mart 360|759 store'],['Groceries','惠康|百佳|一田|吉之島|永旺|華潤萬家|大昌食品|街市通|wellcome|parknshop|yata|aeon|citysuper|city\\s?super|don don donki|donki|hktvmall|7-eleven|circle k|u select'],['Eating out','大家樂|大快活|美心|譚仔三哥|譚仔|太興|翠華|麥當勞|星巴克|肯德基|壽司郎|元氣壽司|爭鮮|吉野家|鴻福堂|天仁茗茶|貢茶|cafe de coral|fairwood|maxim\\W?s|tamjai|tai hing|tsui wah|sushiro|genki sushi|yoshinoya|pacific coffee|gong cha'],['Health','屈臣氏|萬寧|龍豐|華潤堂|watsons?|mannings'],['Home','日本城|實惠|宜家家居|宜家|japan home|pricerite'],['Shopping','豐澤|百老匯電器|莎莎|卓悅|優衣庫|無印良品|誠品|商務印書館|三聯書店|崇光|永安百貨|fortress|sasa|bonjour|muji|eslite|sogo|log-on'],['Transport','港鐵|九巴|城巴|的士|加德士|蜆殼|埃索|中石化|mtr|caltex|sinopec'],['Bills','中華電力|中電|港燈|煤氣|水務署|香港寬頻|數碼通|中國移動|clp|hk electric|towngas|smartone|hkbn|csl'],['Fun','英皇戲院|百老匯院線|嘉禾|mcl|emperor cinemas']];
const NAMES={parknshop:'PARKnSHOP',aeon:'AEON',yata:'YATA',citysuper:"city'super",hktvmall:'HKTVmall',sogo:'SOGO',ikea:'IKEA',muji:'MUJI','7-eleven':'7-Eleven',sasa:'Sa Sa'};
/* a word that can also be part of a shop's own name sets the category but not the name */
const GENERIC=/^(便利店|超級市場|超市|的士)$/;const LAST=[['Groceries','便利店|超級市場|超市']];
const SHOPS=[...HK,['Groceries','tesco|sainsbury|asda|aldi|lidl|morrisons|waitrose|co-?op|iceland|ocado|farmfoods|costco|wing yip|h mart|spar|budgens|londis'],['Eating out','mcdonald|starbucks|costa|pret|greggs|nando|kfc|subway|burger king|pizza hut|pizza express|domino|wagamama|caffe nero|five guys|itsu|wetherspoon'],['Transport','shell|esso|texaco|tfl|trainline|uber|national rail|ncp|gulf'],['Home','ikea|b&q|screwfix|homebase|wickes|toolstation|dunelm'],['Health','boots|superdrug|lloyds pharmacy|holland & barrett|specsavers'],['Shopping','marks & spencer|m&s|primark|next|h&m|zara|uniqlo|john lewis|argos|currys|tk maxx|wilko|poundland|amazon|decathlon|sports direct|waterstones|the works'],['Fun','odeon|vue|cineworld|picturehouse']];
const WORDS=[['Facial','facial|美容|護膚|面部護理|美容院|beauty salon|skin care'],['Snack','零食|薯片|朱古力|糖果|餅乾|crisps|chocolate|biscuits?|sweets|snacks?'],['Eating out','餐廳|茶餐廳|酒家|酒樓|冰室|奶茶|檸茶|咖啡|堂食|外賣|白飯|點心|麵|加一|檯號|枱號|茶芥|菜館|小廚'],['Groceries','鮮奶|牛奶|雞蛋|方包|香米|蔬菜|生果|急凍|街市|凍肉'],['Health','藥房|藥行|診所|醫院|牙科|維他命|診金|配藥|中醫'],['Transport','車資|車費|隧道|泊車|停車場|汽油|柴油|車票'],['Fun','戲院|戲票|門票|博物館|卡拉ok'],['Bills','電費|水費|煤氣費|寬頻|月費|管理費|差餉'],['Travel','酒店|機票|航空|旅行社|住宿'],['Shopping','服裝|時裝|鞋|電器|書局|文具'],['Home','家品|傢俬|五金|家居'],['Transport','unleaded|diesel|petrol|litres?|pump|parking|taxi|train|bus fare'],['Eating out','restaurant|cafe|coffee|latte|cappuccino|pizza|burger|table|covers|server|service charge|takeaway|bistro|kitchen'],['Health','pharmacy|chemist|prescription|dental|dentist|optician|paracetamol|ibuprofen|vitamins?'],['Travel','hotel|booking|airways|airlines?|check-?in|nights?'],['Fun','cinema|theatre|museum|admission|tickets?'],['Groceries','milk|bread|eggs|bananas?|apples?|cheese|chicken|potato(?:es)?|supermarket|grocer(?:y|ies)|butter|rice'],['Bills','invoice|electricity|broadband|water bill|gas bill'],['Home','paint|timber|furniture|hardware|garden'],['Shopping','shirt|dress|shoes|jeans|jacket|socks']];
const has=(t,w)=>(t.match(new RegExp('(?<![a-z])(?:'+w+')(?![a-z])','gi'))||[]).length;
const MONEY=/(?<![\d.,])(-?)\s?(?:HK\$|[£€$])?\s?(\d{1,3}(?:,\d{3})+|\d{1,6})\s?[.,]\s?(\d{2})(?![\d%]|[.,]\d)/g;
const num=(a,b)=>+(a.replace(/,/g,'')+'.'+(b||0));
const amounts=l=>[...l.matchAll(MONEY)].filter(m=>!m[1]).map(m=>num(m[2],m[3])).filter(n=>n>0);
/* Hong Kong receipts often print $52.0 or $587. If two digits follow a gap, a decimal point was lost: read nothing. */
const LOOSE=/(-?)\s?(?:HK\s?\$|HKD|[£€$])\s?(\d{1,3}(?:,\d{3})+|\d{1,6})(?:\.(\d))?(?![\d.,]|\s+\d)/gi;
const loose=l=>[...l.matchAll(LOOSE)].filter(m=>!m[1]).map(m=>num(m[2],m[3])).filter(n=>n>0);
const bare=l=>{const m=l.match(/[^\d.,\s-]\s*:?\s*(\d{1,3}(?:,\d{3})+|\d{1,6})(?:\.(\d))?$/);return m&&/[\u4e00-\u9fff:]\s*:?\s*[\d,.]+$/.test(l)?[num(m[1],m[2])].filter(n=>n>0):[]};
const MON='jan feb mar apr may jun jul aug sep oct nov dec'.split(' '),two=n=>String(n).padStart(2,'0');
function day(y,m,d){y=+y;m=+m;d=+d;if(y<100)y+=2000;if(m>12&&d<=12)[m,d]=[d,m];const x=new Date(y,m-1,d),n=new Date();return x.getMonth()===m-1&&x.getDate()===d&&x<=n&&y>=n.getFullYear()-10?y+'-'+two(m)+'-'+two(d):null}
function findDate(t){let m;
  const M='(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
  for(m of t.matchAll(/(?<!\d)(20\d\d)\s?[-\/.年]\s?(\d{1,2})\s?[-\/.月]\s?(\d{1,2})(?!\d)/g)){const d=day(m[1],m[2],m[3]);if(d)return d}
  for(m of t.matchAll(/(?<!\d)(\d{1,2})\s?[-\/.]\s?(\d{1,2})\s?[-\/.]\s?(20\d\d|\d\d)(?!\d)/g)){const d=day(m[3],m[2],m[1]);if(d)return d}
  for(m of t.matchAll(new RegExp('(?<!\\d)(\\d{1,2})(?:st|nd|rd|th)?[\\s\\-\\/]*'+M+'[\\s\\-\\/,.\']*(20\\d\\d|\\d\\d)(?!\\d)','gi'))){const d=day(m[3],MON.indexOf(m[2].toLowerCase())+1,m[1]);if(d)return d}
  for(m of t.matchAll(new RegExp(M+'\\s*(\\d{1,2})(?:st|nd|rd|th)?[\\s,]+(20\\d\\d)','gi'))){const d=day(m[3],MON.indexOf(m[1].toLowerCase())+1,m[2]);if(d)return d}
  return null}
function findTotal(L){
  const no=/sub\s?-?\s?total|saving|saved|discount|points|\bvat\b|\btax\b|change|items?\b|qty|net total|before|remaining|octopus balance|小計|折扣|優惠|節省|慳|找續|找贖|找回|餘額|結餘|積分|數量|件數|原價|折前|增值|實收|現金/i;
  const tiers=[/amount\s?(due|paid|payable)|total\s?(to pay|due|paid)|to pay|應付|實付|應繳|付款金額|埋單/i,/grand\s?total|total\s?amount|balance\s?due|總計|總額|總數|總金額|合計|合共|共計/i,/\bt[o0]ta[l1i]\b|\bbalance\b/i,/visa|mastercard|contactless|debit|credit|amex|unionpay|octopus|alipay|payme|wechat|\bsale\b|\bcard\b|apple pay|八達通|信用卡|支付寶|微信支付|轉數快|銀聯|扣除/i];
  const cents=L.filter(l=>amounts(l).length).length>2;
  /* if most prices show cents but the total does not, its decimal point was probably misread */
  const read=l=>{const a=amounts(l);if(a.length)return a;const b=loose(l);if(b.length)return cents&&!/\.\d(?!\d)/.test(l)?[]:b;return cents?[]:bare(l)};
  for(const t of tiers){const f=[];L.forEach((l,i)=>{if(!t.test(l)||no.test(l))return;let a=read(l);if(!a.length&&!/\d/.test(l)&&L[i+1]&&!no.test(L[i+1]))a=read(L[i+1]);if(a.length)f.push(a[a.length-1])});if(f.length)return Math.max(...f)}
  return null}
/* body: rows with their prices; top: the same photo read for headings */
function parseReceipt(body,top=''){
  const cut=t=>t.normalize('NFKC').replace(/(?<=[\u3400-\u9fff])[ \t]+(?=[\u3400-\u9fff])/g,'').split('\n').map(l=>l.trim()).filter(Boolean),B=cut(body),L=[...cut(top),...B],all=L.join('\n'),head=[...cut(top).slice(0,8),...B.slice(0,8)].join('\n');let merchant=null,category=null;
  const chinese=L.filter(l=>/[\u3400-\u9fff]{2}/.test(l)).length>3; /* there, one odd Latin word is usually a misread heading */
  for(const[c,w]of[...SHOPS,...LAST]){const m=head.match(new RegExp('(?<![a-z])(?:'+w+')(?:\'?s)?(?![a-z])','i'));if(m){category=c;const k=m[0].toLowerCase();if(!GENERIC.test(m[0]))merchant=NAMES[k]||(m[0].length<4?m[0].toUpperCase():k.replace(/(^|[\s-])[a-z]/g,x=>x.toUpperCase()));break}}
  if(!merchant){const l=L.slice(0,6).find(l=>(l.match(/[a-z]/gi)||[]).length>=4&&(l.match(/[a-z\s&']/gi)||[]).length/l.length>.75&&!/(.)\1\1/i.test(l)&&(!chinese||/[a-z]{2,}\W+[a-z]{2,}/i.test(l))&&!/receipt|welcome|thank|invoice|tel\b|phone|www|vat|road|street|date|time/i.test(l));if(l)merchant=l.replace(/^[^a-z0-9]+|[^a-z0-9)]+$/gi,'')}
  if(!merchant||/^[\x00-\x7f]*$/.test(merchant)&&!category){const zs=[...cut(top).slice(0,9),...B.slice(0,9)].map(l=>l.replace(/^[^\u3400-\u9fff\w]+|[^\u3400-\u9fff\w)]+$/g,'')).filter(l=>/[\u3400-\u9fff]{3}/.test(l)&&/^[\u3400-\u9fff][\u3400-\u9fff\w\s()&'·-]{1,24}$/.test(l)&&!/歡迎|多謝|謝謝|電話|地址|收據|發票|單號|日期|時間|檯|枱|[街道路邨]\s?\d|\d\s?號|號舖|[街道路]$/.test(l)),z=zs.find(l=>/(餐廳|酒家|酒樓|冰室|咖啡|小廚|菜館|茶室|麵家|粥|餅店|超級市場|超市|便利店|藥房|藥行|診所|公司|店|行|屋)$/.test(l))||zs[0];if(z)merchant=z.trim()}
  if(!category){let b=0;for(const[c,w]of WORDS){const n=has(all,w);if(n>b){b=n;category=c}}}
  const cur=/HK\s?\$|HKD/i.test(all)?'HKD':/£/.test(all)?'GBP':/€/.test(all)?'EUR':null;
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
    w=await Tesseract.createWorker(['chi_tra','eng'],1,{workerPath:at('worker.min.js'),corePath:at('').replace(/\/$/,''),langPath:at('').replace(/\/$/,''),workerBlobURL:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')progress(Math.round(half+m.progress*50)+'%')}});
    if(signal.aborted)throw{code:'cancelled'};
    const im=clean(canvas),pass=async m=>{await w.setParameters({tessedit_pageseg_mode:m});const{data}=await w.recognize(im,{rotateAuto:true});if(signal.aborted)throw{code:'cancelled'};return data.text};
    half=0;const top=await pass('3');half=50;const body=await pass('6');return parseReceipt(body,top)
  }finally{w?.terminate()}};
}
