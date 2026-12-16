
const $=id=>document.getElementById(id),KEY='cindy-official-v1',fresh=()=>({remaining:1205000,end:null,started:false,logs:[],extra:0});let s={work:fresh(),history:[]},legacy=null;try{if(!localStorage.getItem('cindy-official-start-1')){for(const k of ['cindy-cloud-v1','cindy-cloud-v36','cindy-v3.5','cindy-v3.5.1','cindy-v3.6'])localStorage.removeItem(k);localStorage.setItem('cindy-official-start-1','1')}localStorage.removeItem('cindy-v2');localStorage.removeItem('klickzaehler-v1');const raw=localStorage.getItem(KEY);if(raw)s=JSON.parse(raw);legacy=JSON.parse(localStorage.getItem('klickzaehler-v1')||'null')}catch(e){$('error').textContent='Speicher konnte nicht gelesen werden.'}
const fmt=t=>{t=Math.max(0,Math.floor(t));return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')},remaining=()=>Math.max(0,s.work.end===null?s.work.remaining:s.work.end-Date.now());
function save(next){try{localStorage.setItem(KEY,JSON.stringify(next));s=next;$('error').textContent='';draw();return true}catch(e){$('error').textContent='Speichern fehlgeschlagen.';return false}}
function work(p){return save({...s,work:{...s.work,...p}})}
let draftExtra=0,autoSaving=false;
const expandedHistory=new Set();let lastHistoryRender='';let requestWorkoutDelete=()=>{};
function historyKey(h){return Number.isFinite(h.end)?'end:'+h.end:'date:'+String(h.date||'')}
function deletedKeys(...lists){return [...new Set(lists.flatMap(x=>Array.isArray(x)?x.filter(k=>typeof k==='string'):[]))].sort()}
function withoutDeleted(history,keys){const gone=new Set(keys||[]);return history.filter(h=>!gone.has(historyKey(h)))}
function reviewRecord(){return !s.work.started&&s._review?s.history.find(h=>h.complete&&h.end===s._review.end):null}
function canReviewAdd(h=reviewRecord()){return !!(h&&s._review?.canAdd&&h.logs.length===s._review.baseRounds&&h.extra===0)}
function tick(){const r=remaining(),w=s.work;if(w.started&&w.end!==null&&r===0&&!autoSaving){autoSaving=true;try{if(archive())return}finally{autoSaving=false}}const review=reviewRecord();$('clock').textContent=review?'00:00':fmt(Math.ceil(r/1000));$('phase').textContent=review?'WORKOUT AUTOMATISCH GESPEICHERT':r===0?'WORKOUT BEENDET':w.started&&r>1200000?'VORBEREITUNG':'VERBLEIBENDE ZEIT';$('start').textContent=review?'▶ Neues Workout starten':w.started?'Workout läuft':'▶ Workout starten';$('start').hidden=w.started;$('start').disabled=w.started||r===0;$('timerlock').hidden=!w.started||r===0;$('abortworkout').hidden=!w.started||r===0;$('plus').disabled=w.end===null||r>1200000||r===0;$('partial').hidden=!canReviewAdd(review);$('savednotice').hidden=!review;$('minus').disabled=!w.started||!w.logs.length}
function row(parent,values){const el=document.createElement('div');el.className='entry';for(const v of values){const span=document.createElement('span');span.textContent=v;el.append(span)}parent.append(el)}
function draw(){const w=reviewRecord()||s.work;$('rounds').textContent=w.logs.length;$('reps').textContent=(w.logs.length*30+w.extra)+' Wiederholungen';$('extra').value=w.extra;$('logtitle').textContent='Rundenzeiten ('+w.logs.length+')';$('logs').replaceChildren();row($('logs'),['Runde','Gesamtzeit','Rundenzeit']);w.logs.forEach((t,i)=>row($('logs'),['#'+(i+1),fmt(t),fmt(t-(w.logs[i-1]||0))]));$('histtitle').textContent='Workout-Historie ('+s.history.length+')';
const signature=canonical(s.history);if(signature!==lastHistoryRender){lastHistoryRender=signature;$('hist').replaceChildren();for(const h of s.history){const key=historyKey(h),d=document.createElement('details'),sum=document.createElement('summary');d.open=expandedHistory.has(key);d.addEventListener('toggle',()=>{if(d.open)expandedHistory.add(key);else expandedHistory.delete(key)});sum.textContent=new Date(h.date).toLocaleString('de-DE')+' · '+(h.logs.length*30+h.extra)+' Wdh. · '+h.logs.length+' Runden'+(h.complete?'':' (abgebrochen)');d.append(sum);if(h.extra>0){const p=document.createElement('p');p.className='muted';p.textContent='Angebrochene Runde: '+breakdown(h.extra);d.append(p)}h.logs.forEach((t,i)=>row(d,['#'+(i+1),fmt(t),fmt(t-(h.logs[i-1]||0))]));const b=document.createElement('button');b.className='delete-workout';b.textContent='Workout löschen';b.onclick=()=>requestWorkoutDelete(h);d.append(b);$('hist').append(d)}}$('export').disabled=!s.history.length&&!legacy;tick()}
for(let i=0;i<=30;i++){const o=document.createElement('option');o.value=i;o.textContent=i+' Wdh. ('+Math.min(i,5)+' Pull-ups, '+Math.min(Math.max(i-5,0),10)+' Push-ups, '+Math.max(i-15,0)+' Squats)';$('extra').append(o)}
$('start').onclick=()=>{if(s.work.started)return;draftExtra=0;save({...s,_review:null,work:{...fresh(),started:true,end:Date.now()+1205000}})};
$('plus').onclick=()=>{const r=remaining();if(s.work.end!==null&&r>0&&r<=1200000)work({logs:[...s.work.logs,(1200000-r)/1000]})};$('minus').onclick=()=>{if(s.work.started&&remaining()>0)work({logs:s.work.logs.slice(0,-1)})};$('extra').onchange=()=>{draftExtra=Number($('extra').value);extrasUI()};
function archive(){const w=s.work,r=remaining();if(!w.started)return true;const complete=r===0,record={date:new Date().toISOString(),end:w.end,logs:w.extra===30?[...w.logs,1200]:w.logs,extra:w.extra%30,complete,elapsed:complete?1200:Math.max(0,1200-r/1000)};draftExtra=0;return save({...s,work:fresh(),history:mergeHistory([record],s.history),_review:complete?{end:w.end,canAdd:w.extra===0,baseRounds:record.logs.length}:null})}
$('abortworkout').onclick=()=>{if(s.work.started&&remaining()>0)$('dialog').showModal()};$('cancel').onclick=()=>$('dialog').close();$('confirm').onclick=()=>{if(archive())$('dialog').close()};$('finish').onclick=()=>{const h=reviewRecord();if(!canReviewAdd(h)||draftExtra<=0)return;const extra=draftExtra,updated={...h,logs:extra>=30?[...h.logs,1200]:h.logs,extra:extra%30};draftExtra=0;save({...s,history:mergeHistory([updated],s.history),_review:{end:h.end,canAdd:false}})};
if(legacy){$('legacybox').hidden=false;for(const h of legacy.history||[])row($('legacy'),[new Date(h.date).toLocaleString('de-DE'),h.count]);if(legacy.count)row($('legacy'),['Letzter ungespeicherter Stand',legacy.count])}
$('export').onclick=()=>{let lines=['Datum;Typ;Runden;Zusatz;Gesamtwiederholungen;Runde;Gesamtzeit_s;Rundenzeit_s;Status'];for(const h of s.history){const p=[h.date,'Cindy',h.logs.length,h.extra,h.logs.length*30+h.extra];if(!h.logs.length)lines.push([...p,'','','',h.complete?'fertig':'abgebrochen'].join(';'));h.logs.forEach((t,i)=>lines.push([...p,i+1,t.toFixed(3),(t-(h.logs[i-1]||0)).toFixed(3),h.complete?'fertig':'abgebrochen'].join(';')))}for(const h of legacy?.history||[])lines.push([h.date,'Alter Klickzähler','','',h.count,'','','',''].join(';'));if(legacy?.count)lines.push(['','Alter offener Zähler','','',legacy.count,'','','',''].join(';'));const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='cindy-historie.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
const originalDraw=draw;
function breakdown(e){return 'Pull-ups '+Math.min(e,5)+'/5 · Push-ups '+Math.min(Math.max(e-5,0),10)+'/10 · Squats '+Math.min(Math.max(e-15,0),15)+'/15'}
function best(){return s.history.filter(h=>h.complete).sort((a,b)=>(b.logs.length*30+b.extra)-(a.logs.length*30+a.extra))[0]}
function extrasUI(){const h=reviewRecord(),e=canReviewAdd(h)?draftExtra:0,ex=e===0?'none':e<=5?'pull':e<=15?'push':'squat';$('exercise').value=ex;const base=ex==='pull'?0:ex==='push'?5:15,max=ex==='pull'?5:ex==='push'?10:ex==='squat'?15:0;$('repquestion').hidden=!max;$('repbuttons').replaceChildren();for(let i=1;i<=max;i++){const b=document.createElement('button');b.textContent=i;b.style.padding='10px 0';if(e===base+i)b.className='blue';b.onclick=()=>{draftExtra=base+i;extrasUI()};$('repbuttons').append(b)}$('partialpreview').textContent=e?breakdown(e)+' · '+((h?.logs.length||0)*30+e)+' Wdh. gesamt':'Keine zusätzlichen Wiederholungen ausgewählt.';$('finish').disabled=!canReviewAdd(h)||e===0;$('savednotice').textContent=h?'✓ Automatisch gespeichert · '+(h.logs.length*30+h.extra)+' Wdh.':'';const p=best(),label=p?'🏆 Privater Personal Best: '+(p.logs.length*30+p.extra)+' Wdh. · '+p.logs.length+' Runden'+(p.extra?' + '+p.extra+' Wdh.':''):'Noch kein Personal Best';if($('personalbest').textContent!==label)$('personalbest').textContent=label}
draw=function(){originalDraw();extrasUI()};
$('exercise').onchange=()=>{draftExtra=({none:0,pull:1,push:6,squat:16})[$('exercise').value];extrasUI()};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{for(const t of ['workout','leaderboard','history'])$(t+'view').hidden=t!==b.dataset.tab;document.querySelectorAll('[data-tab]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab===b)))});
if(s.work.started&&s.work.end===null&&s.work.remaining>0)work({end:Date.now()+s.work.remaining});draw();setInterval(tick,150);document.addEventListener('visibilitychange',tick);if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});


function canonical(x){if(x===null||typeof x!=='object')return JSON.stringify(x);if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}'}
function mergeHistory(a,b){const seen=new Map();for(const h of [...a,...b]){const k=Number.isFinite(h.end)?'end:'+h.end:canonical(h),old=seen.get(k);const score=x=>x.logs.length*30+x.extra;if(!old||Number(h.complete)>Number(old.complete)||(h.complete===old.complete&&(score(h)>score(old)||(score(h)===score(old)&&canonical(h)<canonical(old)))))seen.set(k,h)}return [...seen.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date))||canonical(a).localeCompare(canonical(b)))}
function chooseWork(local,remote,base){const same=(a,b)=>canonical(a)===canonical(b);if(same(local,remote))return local;if(base){if(same(local,base))return remote;if(same(remote,base))return local;return null}if(!local.started)return remote;if(!remote.started)return local;return null}
(function setupCloud(){
const API='https://hyfhfovhgagnagpuxzpu.supabase.co',PK='sb_publishable_xtKrMiWB3IARmkYf7k2-lg_9QTPSFgm',CK='cindy-cloud-official-v1';
let cloud=null,busy=false,acting=false,gen=0,queued=null,resolution=null,conflict=null,cloudPB=null,codeTimer=null,sharing='loading';
try{cloud=JSON.parse(localStorage.getItem(CK)||'null')}catch{}
function persistCloud(v){localStorage.setItem(CK,JSON.stringify(v));cloud=v}
function setText(id,t){const e=$(id);if(e.textContent!==t)e.textContent=t}
function status(t){setText('syncstatus',t);setText('welcomestatus',t)}
async function request(path,method='GET',body,token,prefer){const headers={apikey:PK,'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;if(prefer)headers.Prefer=prefer;const res=await fetch(API+path,{method,headers,cache:'no-store',...(body===undefined?{}:{body:JSON.stringify(body)})});const raw=await res.text();let data=null;try{data=raw?JSON.parse(raw):null}catch{}if(!res.ok)throw Error(data?.message||data?.msg||data?.error_description||('HTTP '+res.status));return data}
async function session(){if(!cloud?.session)throw Error('Keine Sitzung');if(cloud.session.expires_at>Date.now()/1000+60)return cloud.session;try{const stored=JSON.parse(localStorage.getItem(CK)||'null');if(stored?.session?.user?.id===cloud.session.user.id&&stored.session.refresh_token!==cloud.session.refresh_token&&stored.session.expires_at>Date.now()/1000+60){cloud=stored;return cloud.session}}catch{}const v=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:cloud.session.refresh_token});if(!v?.access_token||!v?.user)throw Error('Sitzung konnte nicht erneuert werden');persistCloud({...cloud,session:v});return v}
const TURNSTILE_SITE_KEY='0x4AAAAAAGzNqm0ww4IGm5YS'; // Set only the public widget site key after Cloudflare setup.
let turnstileLoader=null;
async function loadTurnstile(){
 if(window.turnstile)return window.turnstile;
 if(!turnstileLoader)turnstileLoader=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;
  const timer=setTimeout(()=>{script.remove();reject(Error('Sicherheitsprüfung konnte nicht geladen werden.'))},20000);
  script.onload=()=>{clearTimeout(timer);window.turnstile?resolve(window.turnstile):reject(Error('Sicherheitsprüfung nicht verfügbar.'))};
  script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('Sicherheitsprüfung konnte nicht geladen werden.'))};
  document.head.append(script);
 }).catch(e=>{turnstileLoader=null;throw e});
 return turnstileLoader
}
async function captchaToken(){
 if(!TURNSTILE_SITE_KEY)return null;
 status('Sicherheitsprüfung für die Anmeldung …');
 const api=await loadTurnstile(),box=document.createElement('div');box.style.margin='12px 0';
 ($('welcome').hidden?$('pairing'):$('welcomeCaptcha')).append(box);
 let widget,timer;
 try{return await new Promise((resolve,reject)=>{
  timer=setTimeout(()=>reject(Error('Sicherheitsprüfung abgelaufen. Bitte erneut versuchen.')),120000);
  try{widget=api.render(box,{sitekey:TURNSTILE_SITE_KEY,theme:'auto',appearance:'interaction-only',action:'signup',callback:resolve,'error-callback':()=>reject(Error('Sicherheitsprüfung fehlgeschlagen. Bitte erneut versuchen.')),'expired-callback':()=>reject(Error('Sicherheitsprüfung abgelaufen.')),'timeout-callback':()=>reject(Error('Sicherheitsprüfung abgelaufen.'))})}catch(e){reject(e)}
 })}finally{clearTimeout(timer);if(widget!==undefined)try{api.remove(widget)}catch{}box.remove()}
}
async function anonymous(){if(cloud?.session)return session();const token=await captchaToken();const body={data:{},...(token?{gotrue_meta_security:{captcha_token:token}}:{})};const v=await request('/auth/v1/signup','POST',body);if(!v?.access_token||!v?.user)throw Error('Keine Sitzung erhalten');persistCloud({name:'',session:v});return v}
const rpc=(name,body,token)=>request('/rest/v1/rpc/'+name,'POST',body,token);
const same=(a,b)=>canonical(a)===canonical(b);
const snap=()=>({work:s.work,history:s.history,deleted:s.deleted||[]});
function cloudUI(){const ready=!!cloud?.name&&!!cloud?.session;$('welcome').hidden=ready;$('appshell').hidden=!ready;$('cloudprofile').hidden=!ready;setText('cloudprofile',ready?'Dein Profil: '+cloud.name:'');$('refreshboard').hidden=!ready;$('createcode').hidden=!ready;$('backupexport').hidden=!s._backups?.length;$('shareprompt').hidden=!ready||sharing!==null;$('sharecontrols').hidden=!ready||sharing===null||sharing==='loading';setText('sharestate',sharing==='public'?'Deine PRs werden geteilt.':'Deine PRs bleiben privat.');setText('sharetoggle',sharing==='public'?'PR-Freigabe widerrufen':'PRs mit anderen teilen');for(const id of ['shareyes','shareno','sharetoggle','join','welcomeconnect'])if($(id).disabled!==acting)$(id).disabled=acting;}
const localDraw=draw;draw=function(){localDraw();$('backupexport').hidden=!s._backups?.length};
const localSave=save;
function queue(){clearTimeout(queued);queued=setTimeout(()=>runSync(),350)}
save=function(next){const ok=localSave({...next,_sync:s._sync,_backups:s._backups});if(ok){gen++;if(cloud?.name)queue()}return ok};
function showConflict(uid,local,remote){conflict={uid,local:canonical(local),remote:canonical(remote)};$('conflictbox').hidden=false;$('conflicttext').textContent='Dieses Gerät: '+(local.started?local.logs.length+' Runden, '+(local.extra||0)+' Zusatz-Wdh.':'kein aktives Workout')+' · Cloud: '+(remote.started?remote.logs.length+' Runden, '+(remote.extra||0)+' Zusatz-Wdh.':'kein aktives Workout');status('Konflikt: Bitte Workout-Stand auswählen. Historie bleibt erhalten.')}
function hideConflict(){conflict=null;$('conflictbox').hidden=true}
function validState(v){return v&&v.work&&typeof v.work.started==='boolean'&&Array.isArray(v.work.logs)&&Array.isArray(v.history)&&typeof v.name==='string'}
async function syncCore(token){
const uid=await rpc('cindy_profile_id',{},token);
if(typeof uid!=='string')throw Error('Profil nicht gefunden');
const path='/rest/v1/workout_state?user_id=eq.'+encodeURIComponent(uid)+'&select=state,revision';
const rows=await request(path,'GET',undefined,token);
let remote=rows[0]||null;if(remote&&(!validState(remote.state)||remote.state.epoch!==1))throw Error('Cloud-Daten haben ein unbekanntes Format. Keine Daten überschrieben.');
const own=await request('/rest/v1/leaderboard?user_id=eq.'+encodeURIComponent(uid),'GET',undefined,token);
cloudPB=own[0]||null;
const name=remote?.state.name||cloudPB?.display_name||cloud.name;
if(!name)throw Error('Bitte zuerst Profil erstellen oder verbinden.');
if(cloud.name!==name)persistCloud({...cloud,name});
for(let attempt=0;attempt<3;attempt++){
const local=snap(),g=gen,base=s._sync?.uid===uid?s._sync.baseWork:null;
const remoteWork=remote?.state.work,remoteHistory=remote?.state.history||[];
let work=remote?chooseWork(local.work,remoteWork,base):local.work;
let backup=null;
if(!work){
if(!resolution||resolution.uid!==uid||resolution.local!==canonical(local.work)||resolution.remote!==canonical(remoteWork)){showConflict(uid,local.work,remoteWork);return null}
work=resolution.choice==='local'?local.work:remoteWork;
backup={date:new Date().toISOString(),local,cloud:remote.state};
}
const deleted=deletedKeys(local.deleted,remote?.state.deleted);const history=withoutDeleted(mergeHistory(local.history,remoteHistory),deleted);if(work.started&&(deleted.includes('end:'+work.end)||history.some(h=>Number.isFinite(h.end)&&h.end===work.end)))work=fresh();const candidate={epoch:1,name,work,history,deleted};
let saved=remote;
if(!remote||!same(candidate,remote.state)){
const result=await rpc('cindy_save_state',{p_revision:remote?.revision||0,p_state:candidate},token);
if(!result?.ok){if(result?.state&&validState(result.state)){remote={state:result.state,revision:result.revision};continue}throw Error('Cloud-Stand wurde geändert. Bitte erneut versuchen.')}
saved={state:result.state,revision:result.revision};
}
const latest=snap(),changed=g!==gen,workChanged=changed&&!same(latest.work,local.work);
const finalDeleted=deletedKeys(latest.deleted,saved.state.deleted);let finalWork=workChanged?latest.work:saved.state.work;if(finalWork.started&&finalDeleted.includes('end:'+finalWork.end))finalWork=fresh();const next={work:finalWork,history:withoutDeleted(mergeHistory(latest.history,saved.state.history),finalDeleted),deleted:finalDeleted,_sync:{uid,baseWork:workChanged&&!same(saved.state.work,local.work)?local.work:saved.state.work},_backups:[...(s._backups||[]),...(backup?[backup]:[])],_review:s._review&&!finalDeleted.includes('end:'+s._review.end)?s._review:null};
if(!same(s,next)&&!localSave(next))throw Error('Lokaler Speicher konnte nicht aktualisiert werden');
resolution=null;hideConflict();cloudUI();if(changed)queue();return uid;
}throw Error('Mehrere gleichzeitige Änderungen. Bitte erneut versuchen.')
}
const expandedRecords=new Set();
let lastRanking='';
function recordCard(v,rank,uid){
 const d=document.createElement('details');d.className='pr-card';d.open=expandedRecords.has(v.user_id);
 d.addEventListener('toggle',()=>{if(d.open)expandedRecords.add(v.user_id);else expandedRecords.delete(v.user_id)});
 const el=(tag,cls,txt,parent=d)=>{const n=document.createElement(tag);n.className=cls;if(txt!==undefined)n.textContent=txt;parent.append(n);return n};
 const summary=el('summary','pr-head');const medal=el('span','pr-medal rank-'+Math.min(rank,4),rank<=3?['','🥇','🥈','🥉'][rank]:'#'+rank,summary);
 const info=el('span','pr-info',undefined,summary);el('strong','pr-name',v.display_name+(v.user_id===uid?' (Du)':''),info);el('small','pr-label',v.rounds+' VOLLE RUNDEN'+(v.extra_reps>0?' + '+v.extra_reps+' WDH.':''),info);
 const score=el('span','pr-score',undefined,summary);el('b','',String(v.total_reps),score);el('small','pr-label','REPS',score);el('span','pr-chevron','⌄',summary);
 const body=el('div','pr-body');const partial=el('div','pr-partial',undefined,body);if(v.extra_reps>0){el('strong','pr-partial-title','Angebrochene Runde '+(v.rounds+1)+' · '+v.extra_reps+'/30 Wdh.',partial);el('p','pr-breakdown',breakdown(v.extra_reps),partial)}else{el('strong','pr-partial-title','Keine angebrochene Runde',partial);el('p','pr-breakdown','Alle '+v.rounds+' Runden vollständig abgeschlossen.',partial)}
 const logs=v.round_times;
 if(!Array.isArray(logs)||logs.length!==v.rounds||!logs.every((t,i)=>typeof t==='number'&&Number.isFinite(t)&&t>=(logs[i-1]||0)&&t<=1200)){el('p','pr-note','Für diesen Rekord sind noch keine Rundenzeiten verfügbar.',body);return d}
 if(!logs.length){el('p','pr-note','Keine vollständige Runde.',body);return d}
 const splits=logs.map((t,i)=>t-(logs[i-1]||0)),fast=Math.min(...splits),slow=Math.max(...splits);
 const stats=el('div','pr-stats',undefined,body);
 for(const [icon,label,val] of [['◷','Ø RUNDE',logs.at(-1)/logs.length],['⚡','SCHNELLSTE',fast],['⌛','LANGSAMSTE',slow]]){const box=el('div','pr-stat',undefined,stats);el('span','pr-icon',icon,box);el('b','',fmt(val),box);el('small','pr-label',label,box)}
 const heading=el('div','pr-split-head',undefined,body);el('span','','RUNDE / SPLIT',heading);el('span','','GESAMT',heading);
 splits.forEach((t,i)=>{const line=el('div','pr-split',undefined,body);el('span','pr-number',String(i+1).padStart(2,'0'),line);const track=el('span','pr-track',undefined,line);const bar=el('span','pr-bar'+(t===fast?' fastest':''),undefined,track);bar.style.width=Math.max(2,t/(slow||1)*100)+'%';el('span','pr-time',fmt(t)+(t<15?' ⚑':''),line);el('span','pr-total',fmt(logs[i]),line)});
 if(splits.some(t=>t<15))el('p','pr-note','⚑ Runde unter 15 Sekunden – auffällig, kein Beweis für Schummeln.',body);
 el('p','pr-note','Letzte volle Runde bei '+fmt(logs.at(-1))+' verstrichener Workout-Zeit.',body);return d
}
async function boardCore(uid,token){
const path='/rest/v1/leaderboard';sharing=await rpc('cindy_share_status',{},token);const published=sharing==='public'?await rpc('cindy_publish_record',{},token):null;
const list=await request(path+'?select=*&order=total_reps.desc,achieved_at.asc','GET',undefined,token);
cloudPB=list.find(v=>v.user_id===uid)||null;
const signature=JSON.stringify([uid,list]);if(signature!==lastRanking){lastRanking=signature;$('ranking').replaceChildren();list.forEach(v=>$('ranking').append(recordCard(v,1+list.findIndex(x=>x.total_reps===v.total_reps),uid)))}
cloudUI();if(published?.status==='limited')$('syncstatus').textContent='Zu viele Anfragen. Synchronisierung folgt.';return list.length
}
async function runSync(){if(busy||acting||!cloud?.session||!cloud.name)return;busy=true;try{const sess=await session(),uid=await syncCore(sess.access_token);if(uid){const n=await boardCore(uid,sess.access_token);status('Cloud aktuell · '+n+' Teilnehmer')}}catch(e){status('Cloud nicht aktuell: '+e.message+' · Lokale Daten bleiben erhalten.')}finally{busy=false;cloudUI()}}
async function operation(fn){if(acting)return;acting=true;cloudUI();try{for(let i=0;busy&&i<100;i++)await new Promise(r=>setTimeout(r,50));if(busy)throw Error('Synchronisierung läuft noch. Bitte erneut versuchen.');busy=true;try{await fn()}finally{busy=false}}catch(e){status('Nicht abgeschlossen: '+e.message+' · Lokale Daten bleiben erhalten.')}finally{acting=false;cloudUI()}}
$('join').onclick=()=>operation(async()=>{const name=$('nickname').value.trim();if(!name||name.length>24)throw Error('Bitte einen Namen eingeben');const sess=await anonymous();persistCloud({...cloud,name});const uid=await syncCore(sess.access_token);if(uid){const n=await boardCore(uid,sess.access_token);status('Cloud aktuell · '+n+' Teilnehmer')}cloudUI()});
async function setSharing(enabled){return operation(async()=>{const sess=await session(),uid=await syncCore(sess.access_token);if(!uid)return;sharing=await rpc('cindy_set_sharing',{p_enabled:enabled},sess.access_token);if(sharing!==(enabled?'public':'private'))throw Error('Freigabe konnte nicht gespeichert werden');cloudPB=null;const n=await boardCore(uid,sess.access_token);draw();status(enabled?'PR-Freigabe aktiv · '+n+' Teilnehmer':'PRs bleiben privat · '+n+' Teilnehmer')})}
$('shareyes').onclick=()=>setSharing(true);$('shareno').onclick=()=>setSharing(false);$('sharetoggle').onclick=()=>setSharing(sharing!=='public');$('nickname').addEventListener('keydown',e=>{if(e.key==='Enter')$('join').click()});$('welcomeconnect').onclick=()=>{$('enterlink').value=$('welcomecode').value;$('redeemcode').click()};
requestWorkoutDelete=h=>{if(!window.confirm('Dieses Workout endgültig löschen? Es wird auch auf deinen verbundenen Geräten entfernt. Falls es dein Rekord war, wird der PR neu berechnet.'))return;return operation(async()=>{const sess=await session(),uid=await syncCore(sess.access_token);if(!uid)throw Error('Bitte zuerst den Synchronisierungskonflikt lösen.');const key=historyKey(h),result=await rpc('cindy_delete_workout',{p_key:key},sess.access_token);if(result?.status!=='ok')throw Error('Workout konnte nicht gelöscht werden. Bitte erneut versuchen.');const keys=deletedKeys(s.deleted,result.state?.deleted,[key]);const backups=(s._backups||[]).map(b=>({...b,local:b.local?{...b.local,history:withoutDeleted(b.local.history||[],keys)}:b.local,cloud:b.cloud?{...b.cloud,history:withoutDeleted(b.cloud.history||[],keys)}:b.cloud}));if(!localSave({...s,deleted:keys,history:withoutDeleted(s.history,keys),_backups:backups,_review:s._review&&'end:'+s._review.end===key?null:s._review}))throw Error('Lokaler Speicher konnte nicht aktualisiert werden');expandedHistory.delete(key);const n=await boardCore(uid,sess.access_token);status('Workout gelöscht · '+n+' Teilnehmer')})};
const APP_VERSION='3.6.7';
let updateChecking=false,updateNoticeTimer=null;
function updateNotice(message){clearTimeout(updateNoticeTimer);const el=$('updatestatus');el.textContent=message;el.hidden=false;updateNoticeTimer=setTimeout(()=>{el.hidden=true},8000)}
async function checkAppUpdate(){
 if(updateChecking)return;
 updateChecking=true;const button=$('appupdate');button.disabled=true;button.setAttribute('aria-busy','true');updateNotice('Suche nach Updates …');
 try{
  const url=new URL('./index.html',location.href);url.searchParams.set('cindy_update_check',String(Date.now()));
  const res=await fetch(url.href,{cache:'no-store'});if(!res.ok)throw Error('Update nicht erreichbar');
  const html=await res.text(),match=html.match(/VERSION\s+(\d+\.\d+\.\d+)\s*·\s*OFFICIAL/);
  if(!match)throw Error('Version nicht ermittelbar');
  const latest=match[1];
  if(latest===APP_VERSION){updateNotice('Du nutzt die aktuelle Version.');return}
  if(s.work.started||draftExtra>0){updateNotice('Update verfügbar. Bitte erst dein Workout abschließen.');return}
  if('serviceWorker'in navigator){
   const reg=await navigator.serviceWorker.getRegistration();
   if(reg){await reg.update();const worker=reg.installing||reg.waiting;if(worker&&worker.state!=='activated'){
    await new Promise((resolve,reject)=>{let timer;const cleanup=()=>{clearTimeout(timer);worker.removeEventListener('statechange',check)};const check=()=>{if(worker.state==='activated'){cleanup();resolve()}else if(worker.state==='redundant'){cleanup();reject(Error('Update konnte nicht installiert werden'))}};timer=setTimeout(()=>{cleanup();reject(Error('Update noch nicht bereit'))},12000);worker.addEventListener('statechange',check);check()});
   }}
  }
  for(let i=0;(busy||acting)&&i<100;i++)await new Promise(r=>setTimeout(r,50));
  if(s.work.started||draftExtra>0||busy||acting){updateNotice('Update verfügbar. Bitte nach deinem Workout erneut antippen.');return}
  updateNotice('Neue Version wird geladen …');location.reload();
 }catch(e){updateNotice('Update-Prüfung nicht möglich. Bitte online erneut versuchen.')}
 finally{updateChecking=false;button.disabled=false;button.removeAttribute('aria-busy')}
}
$('appupdate').onclick=checkAppUpdate;
$('refreshboard').onclick=runSync;document.querySelector('[data-tab="leaderboard"]').addEventListener('click',runSync);
$('createcode').onclick=()=>operation(async()=>{const sess=await session(),uid=await syncCore(sess.access_token);if(!uid)return;const code=await rpc('cindy_create_code',{},sess.access_token);if(typeof code!=='string'||!/^[a-f0-9]{32}$/.test(code))throw Error('Code konnte nicht erstellt werden');$('linkcode').value=code;$('codebox').hidden=false;clearTimeout(codeTimer);codeTimer=setTimeout(()=>{$('linkcode').value='';$('codebox').hidden=true},600000);status('Verbindungscode 10 Minuten gültig.')});
$('copycode').onclick=async()=>{try{await navigator.clipboard.writeText($('linkcode').value);$('copycode').textContent='Kopiert'}catch{$('linkcode').focus();$('linkcode').select();status('Code markieren und kopieren.')}};
$('redeemcode').onclick=()=>operation(async()=>{const code=$('enterlink').value.replace(/\s+/g,'').toLowerCase();if(!/^[a-f0-9]{32}$/.test(code))throw Error('Bitte den vollständigen 32-stelligen Code eingeben');if(!window.confirm('Mit dem anderen Profil verbinden? Beide Trainingshistorien und der höhere Personal Best werden übernommen.'))return;const sess=await anonymous();if(cloud.name&&!(await syncCore(sess.access_token)))return;const uid=await rpc('cindy_redeem_code',{p_code:code},sess.access_token);if(typeof uid!=='string')throw Error('Verknüpfung fehlgeschlagen');$('enterlink').value='';$('linkcode').value='';$('codebox').hidden=true;cloudPB=null;sharing='loading';const linked=await syncCore(sess.access_token);if(linked){const n=await boardCore(linked,sess.access_token);status('Profil verbunden · '+n+' Teilnehmer')}});
for(const choice of ['local','cloud'])$('choose'+choice).onclick=()=>{if(!conflict)return;resolution={...conflict,choice};runSync()};
$('backupexport').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(s._backups||[],null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='cindy-konflikt-sicherung.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
cloudUI();draw();if(cloud?.name)runSync();
setInterval(()=>{if(!document.hidden)runSync()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)runSync()});window.addEventListener('online',runSync);
})();
