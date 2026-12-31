/* Standalone storage: everything stays in this browser on this phone. */
{
const KEY='expenses-data',subs=new Set();
const load=()=>{const t=localStorage.getItem(KEY);return t?JSON.parse(t):{}};
const store=d=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{throw{code:'quota_exceeded'}}fire()};
const fire=()=>subs.forEach(f=>f());
const snap=(d,k)=>({id:k.split('/').pop(),exists:k in d,data:()=>d[k],metadata:{fromCache:false}});
const on=(get,cb,err)=>{const f=()=>{let v;try{v=get(load())}catch(e){err?.(e);return}cb(v)};subs.add(f);setTimeout(f);return()=>subs.delete(f)};
/* every change is stamped, always later than the version it replaces, so phones agree on the newest */
const localStore=window.localStore={load,store,changed(){}};
const doc=k=>({id:k.split('/').pop(),async set(v){const d=load(),b=d[k];d[k]={...v,updated:Math.max(Date.now(),(b?.updated||v.updated||0)+1)};store(d);localStore.changed(k,b,d[k])},async delete(){const d=load(),b=d[k];delete d[k];store(d);localStore.changed(k,b,null)},onSnapshot:(cb,err)=>on(d=>snap(d,k),cb,err)});
const collection=k=>({doc:i=>doc(k+'/'+(i||Date.now().toString(36)+Math.random().toString(36).slice(2,8))),
  where:(f,o,v)=>({onSnapshot:(cb,err)=>on(d=>({docs:Object.keys(d).filter(x=>x.startsWith(k+'/')&&d[x][f]>=v).map(x=>snap(d,x)),metadata:{fromCache:false}}),cb,err)})});
addEventListener('storage',e=>{if(e.key===KEY)fire()});
async function save({filename,data}){
  const file=new File([data],filename,{type:filename.endsWith('.csv')?'text/csv':'application/json'});
  if(navigator.canShare?.({files:[file]})&&matchMedia('(pointer:coarse)').matches)return navigator.share({files:[file]});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
const caps={db:{doc,collection},user:{id:async()=>'me'},downloads:{save}};
window.claude={use:async n=>caps[n]||null};
document.getElementById('backup').onclick=()=>{const d=new Date();save({filename:`expenses-backup-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,data:JSON.stringify({app:'expenses',data:load()})}).catch(()=>{})};
document.getElementById('restore').onclick=()=>document.getElementById('file').click();
document.getElementById('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const b=JSON.parse(await f.text()),ok={};if(b.app!=='expenses')throw 0;
    for(const[k,v]of Object.entries(b.data)){if(k==='data/users/me/settings'&&Array.isArray(v.categories)&&v.categories.length)ok[k]=v;else if(k.startsWith('data/users/me/lists/expenses/')&&Number.isFinite(v.amount)&&/^\d{4}-\d\d-\d\d$/.test(v.date))ok[k]=v}
    const n=Object.keys(ok).filter(k=>k.includes('/expenses/')).length;
    if(confirm(`還原 ${n} 筆紀錄？現有紀錄會保留。\nRestore ${n} expenses? Existing ones are kept.`)){const d=load();for(const[k,v]of Object.entries(ok))if(!(k in d)){const x=d[k]={...v,updated:Date.now()};store(d);localStore.changed(k,null,x)}}
  }catch{alert('無法讀取此備份檔。\nThis backup file could not be read.')}};
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
