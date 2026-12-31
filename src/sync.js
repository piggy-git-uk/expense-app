/* Sharing between phones, through a Google Sheet the family owns. The phone's own copy always
   works offline; changes wait in "dirty" until they are sent, and the newest edit wins. */
{
const SKEY='expenses-sync',P='data/users/me/lists/expenses/',SET='data/users/me/settings',S=window.localStore,$=i=>document.getElementById(i);
const W={en:{h:'Share between phones',intro:'Paste the Google web app address, or the invite code from the other phone.',go:'Connect',inv:'Copy invite code',off:'Stop sharing',copied:'Copied. Send it privately: anyone with it can see and change your expenses.',bad:'That is not a web app address ending in /exec, or an invite code.',key:'This list is already shared. Use the invite code from the other phone.',reach:"Couldn't reach the Google Sheet. Check the internet, and that the web app's access is set to Anyone.",cur:(n,a,b)=>`This phone has ${n} expenses in ${a}, but the shared list uses ${b}. They will be added without converting the amounts. Continue?`,busy:'Connecting…',ok:t=>'Shared. Updated '+t,wait:n=>`Not sent yet: ${n}. Will try again when online.`,fail:"Shared, but couldn't update just now.",stop:'Stop sharing on this phone? Its expenses stay here.',lost:'This phone no longer has access. Ask for a new invite code.'},
zh:{h:'與其他手機共用',intro:'貼上 Google 網頁應用程式網址，或另一部手機的邀請碼。',go:'連接',inv:'複製邀請碼',off:'停止共用',copied:'已複製。請私下傳送：任何人取得此碼都能查看和更改你們的支出。',bad:'這不是以 /exec 結尾的網址，也不是邀請碼。',key:'此紀錄已在共用，請使用另一部手機的邀請碼。',reach:'未能連接 Google 試算表。請檢查網絡，並確認網頁應用程式的存取權為「所有人」。',cur:(n,a,b)=>`此手機有 ${n} 筆 ${a} 支出，但共用紀錄使用 ${b}。金額會直接加入，不會換算。要繼續嗎？`,busy:'正在連接…',ok:t=>'共用中，'+t+' 已更新',wait:n=>`尚有 ${n} 項未傳送，連線後會再試。`,fail:'共用中，但暫時未能更新。',stop:'在此手機停止共用？此手機的紀錄會保留。',lost:'此手機已失去存取權，請索取新的邀請碼。'}};
const w=(k,...a)=>{const v=W[document.documentElement.lang==='en'?'en':'zh'][k];return typeof v==='function'?v(...a):v};
let mem=null;try{mem=JSON.parse(localStorage.getItem(SKEY))}catch{}
const keep=()=>localStorage.setItem(SKEY,JSON.stringify(mem));
let state='',last=0,busy=false,again=false,timer=0;
const pathOf=id=>id==='settings'?SET:P+id,idOf=k=>k===SET?'settings':k.startsWith(P)?k.slice(P.length):null;
const shared=({currency,budget,categories,cats,labels})=>({currency,budget,categories,cats,labels});
const good=d=>d.id==='settings'?/^[A-Z]{3}$/.test(d.currency)&&Array.isArray(d.categories)&&d.categories.length&&d.categories.every(c=>typeof c==='string')&&d.budget>=0:Number.isFinite(d.amount)&&d.amount>0&&/^\d{4}-\d\d-\d\d$/.test(d.date);
/* local.js calls this for every change made on this phone */
S.changed=(k,before,after)=>{const id=idOf(k);if(!id)return;
  if(id==='settings'&&before&&JSON.stringify(shared(before))===JSON.stringify(shared(after)))return;
  if(!mem)return;mem.dirty[id]=after?after.updated:Math.max(Date.now(),(before?.updated||0)+1);if(!after)mem.gone[id]=mem.dirty[id];else delete mem.gone[id];
  keep();clearTimeout(timer);timer=setTimeout(sync,700);paint()};
async function call(m,body){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);
  try{const r=await fetch(m.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({key:m.key,...body}),signal:c.signal,credentials:'omit'}),j=await r.json();if(j.error)throw{code:j.error};if(!j.ok||!Array.isArray(j.changes))throw{code:'reach'};return j}finally{clearTimeout(t)}}
function apply(list){
  const d=S.load();let n=0;
  for(const x of list){if(!x||typeof x.id!=='string'||!/^[\w-]{1,60}$/.test(x.id))continue;if(mem.dirty[x.id]>=x.updated)continue;
    const k=pathOf(x.id);if(!x.deleted&&!good(x))continue;
    if(x.deleted){if(k in d){delete d[k];n++}}
    else if(d[k]?.updated!==x.updated){const{id,...v}=x;d[k]=id==='settings'?{...d[k],...shared(v),updated:v.updated}:v;n++}
    delete mem.dirty[x.id];delete mem.gone[x.id]}
  if(n)S.store(d)}
const cur=d=>d[SET]?.currency||'HKD';
function outgoing(){const d=S.load();return Object.entries(mem.dirty).slice(0,200).map(([id,updated])=>{const v=d[pathOf(id)];
  if(!v)return{id,updated,deleted:true};return id==='settings'?{id,...shared(v),updated}:{...v,id,updated,currency:cur(d)}})}
async function sync(){
  if(!mem||busy){again=busy;return}busy=true;
  try{do{again=false;const me=mem,out=outgoing(),j=await call(me,{since:me.rev,changes:out});if(mem!==me)return;
      /* an item changed again while this was on its way stays waiting */
      for(const o of out)if(mem.dirty[o.id]===o.updated){delete mem.dirty[o.id];delete mem.gone[o.id]}
      apply(j.changes);mem.rev=j.rev;keep();if(Object.keys(mem.dirty).length)again=true;
    }while(again);state='ok';last=Date.now()}
  catch(e){state=e?.code==='key'?'lost':'fail'}finally{busy=false;paint()}}
function paint(){
  const n=mem?Object.keys(mem.dirty).length:0,clock=new Date(last).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  const t=!mem?'':state==='lost'?w('lost'):state==='fail'?(n?w('wait',n):w('fail')):last?w('ok',clock):w('busy');
  $('syncline').textContent=t;$('syncline').hidden=!mem;$('sh').textContent=w('h');$('sintro').textContent=w('intro');$('sgo').textContent=w('go');$('sinv').textContent=w('inv');$('soff').textContent=w('off');$('scode').ariaLabel=w('h');
  $('sjoin').hidden=!!mem;$('son').hidden=!mem}
const say=t=>$('smsg').textContent=t;
$('sjoin').onsubmit=async e=>{e.preventDefault();
  const v=$('scode').value.replace(/\s/g,''),URLOK=/^https:\/\/script\.google\.com\/(a\/)?(macros\/)?[\w.\/-]+\/exec$/;let m=null,claim=false;
  if(v.startsWith('EXP1.')){try{const[u,k]=JSON.parse(atob(v.slice(5).replace(/-/g,'+').replace(/_/g,'/')));m={url:u,key:k}}catch{}}
  else if(URLOK.test(v)){claim=true;m={url:v,key:btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')}}
  if(!m||!URLOK.test(m.url)){say(w('bad'));return}
  say(w('busy'));$('sgo').disabled=true;
  try{const j=await call(m,{since:0,changes:[],claim}),d=S.load(),mine=Object.keys(d).filter(k=>k.startsWith(P)),theirs=j.changes.find(x=>x.id==='settings'&&good(x))?.currency||(j.changes.length?'HKD':cur(d));
    if(mine.length&&theirs!==cur(d)&&!confirm(w('cur',mine.length,cur(d),theirs))){say('');return}
    mem={...m,rev:0,dirty:{},gone:{}};const have=new Map(j.changes.map(x=>[x.id,x.updated]));
    for(const k of mine){const u=d[k].updated||=d[k].created||1;if(!have.has(idOf(k))||have.get(idOf(k))<u)mem.dirty[idOf(k)]=u}
    if(!d[SET]&&!have.has('settings'))d[SET]={...S.defaults};
    if(d[SET]&&!have.has('settings')){d[SET].updated||=Date.now();mem.dirty.settings=d[SET].updated}
    else if(d[SET])d[SET].updated=0;
    S.store(d);keep();$('scode').value='';say('');paint();await sync()}
  catch(x){say(w(x?.code==='key'?'key':'reach'))}finally{$('sgo').disabled=false}};
$('sinv').onclick=()=>{const code='EXP1.'+btoa(JSON.stringify([mem.url,mem.key])).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');navigator.clipboard.writeText(code).then(()=>say(w('copied')),()=>say(code))};
$('soff').onclick=()=>{if(confirm(w('stop'))){mem=null;localStorage.removeItem(SKEY);last=0;state='';say('');paint()}};
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});addEventListener('online',sync);
setInterval(()=>{if(!document.hidden)sync()},60000);paint();sync();
}
