const $=id=>document.getElementById(id),mapEl=$('map'),panelEl=$('panel'),dialogEl=$('modal')
const palette=['#e24462','#ed8323','#dda817','#099879','#3475e2','#9051d1','#233846'], hues=['Rose','Orange','Gold','Green','Blue','Purple','Slate'],types=['Pen','Highlighter','Spray']
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let prefs=JSON.parse(localStorage.getItem('tracePrefs')||'null')||types.map((name,i)=>({name,c:palette[[0,1,4][i]]})),b=0,h=false,e={m:[],note:''},active,db,rows=[],failed=false
const time=t=>new Date(t).toLocaleTimeString(),day=t=>new Date(t).toLocaleDateString(undefined,{weekday:'short',year:'numeric',month:'short',day:'numeric'})
function msg(t){$('status').textContent=t}
function fail(){failed=true;msg('Save failed. Check browser storage before closing.')}
let req=indexedDB.open('TraceJournal',1)
req.onupgradeneeded=()=>req.result.createObjectStore('entries',{keyPath:'id'})
req.onsuccess=()=>{db=req.result;if(e.id)save()}
req.onerror=fail
function save(){
 if(!e.id){if(!e.m.length&&!e.note)return;e.id=crypto.randomUUID();e.t=e.m[0]?.t||Date.now()}
 let item=e,remove=!e.m.length&&!e.note
 if(!db){msg('Waiting for storage…');return}
 try{
 let tx=db.transaction('entries','readwrite'),os=tx.objectStore('entries')
 if(remove)os.delete(e.id);else os.put(e)
 tx.onabort=fail
 tx.oncomplete=()=>{if(item===e&&!failed)msg(remove?'Tap or draw to log a symptom':'Saved on this device · '+time(item.t))}
 if(remove){delete e.id;delete e.t}
 }catch{fail()}
}
function render(){
 $('bodyBtn').className=h?'':'on';$('headBtn').className=h?'on':''
 mapEl.innerHTML=anatomy(h)+e.m.filter(s=>s.h===h).map(ink).join('')
 $('undo').disabled=!e.m.length
 $('labels').style.width=Math.min(mapEl.clientWidth,mapEl.clientHeight*364/370)+'px'
}
function toolsUI(){
 $('brushes').innerHTML=prefs.map((v,i)=>'<button aria-pressed="'+(b===i)+'" class="'+(b===i?'on':'')+'" title="'+types[i]+'"><svg viewBox="0 0 90 36">'+ink({b:i,c:v.c,p:[[14,24],[22,18],[30,14],[36,12],[41,13],[42,16],[40,21],[41,24],[46,25],[54,22],[62,18],[70,15],[76,15]]})+'</svg><span>'+esc(v.name)+'</span></button>').join('')
 $('colors').innerHTML=palette.map((c,i)=>'<button aria-label="'+hues[i]+'" aria-pressed="'+(prefs[b].c===c)+'" class="'+(prefs[b].c===c?'on':'')+'"><i style="--c:'+c+'"></i></button>').join('')
 Array.from($('brushes').children).forEach((x,i)=>x.onclick=()=>{b=i;toolsUI()})
 Array.from($('colors').children).forEach((x,i)=>x.onclick=()=>{prefs[b].c=palette[i];remember()})
}
function remember(){toolsUI();localStorage.setItem('tracePrefs',JSON.stringify(prefs))}
function reset(){if(failed)return;active=null;e={m:[],note:''};h=false;render();msg('Tap or draw to log a symptom');$('note').lastChild.textContent=' Add note'}
$('fresh').onclick=reset
$('headBtn').onclick=()=>{h=true;render()}
$('bodyBtn').onclick=()=>{h=false;render()}
$('undo').onclick=()=>{h=e.m.pop().h;render();save()}
function point(ev){let p=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(mapEl.getScreenCTM().inverse());return [Math.round(p.x),Math.round(p.y)]}
mapEl.onpointerdown=ev=>{
 if(active||ev.button!==0)return
 let p=point(ev);if(p[0]<0||p[0]>364||p[1]<0||p[1]>370)return
 mapEl.setPointerCapture(ev.pointerId)
 active={id:ev.pointerId,s:{...prefs[b],b,h,t:Date.now(),p:[p]}}
 e.m.push(active.s);render();save()
}
mapEl.onpointermove=ev=>{
 if(active?.id!==ev.pointerId)return
 let p=point(ev),a=active.s.p,l=a.at(-1)
 if(Math.hypot(p[0]-l[0],p[1]-l[1])<1.5)return
 a.push(p);mapEl.lastElementChild.outerHTML=ink(active.s)
}
mapEl.onlostpointercapture=mapEl.onpointerup=mapEl.onpointercancel=ev=>{if(active?.id===ev.pointerId){active=null;save()}}
function leave(){if(active){save();active=null}if(db&&!failed){if(dialogEl.open)dialogEl.close();reset()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
window.addEventListener('pagehide',leave)
window.addEventListener('resize',render)
function show(title,html){$('title').textContent=title;panelEl.innerHTML=html;if(!dialogEl.open)dialogEl.showModal();dialogEl.scrollTop=0}
$('closeBtn').onclick=()=>dialogEl.close()
$('note').onclick=()=>{
 show('Entry note','<p>Optional · Saves as you type</p><textarea id=field rows=5 placeholder="What did you feel?">'+esc(e.note)+'</textarea><button class=primary id=done>Done</button>')
 $('field').oninput=ev=>{e.note=ev.target.value;$('note').lastChild.textContent=e.note?' Edit note':' Add note';save()}
 $('field').focus();$('done').onclick=()=>dialogEl.close()
}
$('settings').onclick=()=>{
 show('My brushes','<p>Give each brush a symptom name. Pick its color on the map. Past entries keep their original labels.</p>'+prefs.map((v,i)=>'<label>'+types[i]+'<input maxlength=22 value="'+esc(v.name)+'"></label>').join('')+'<button class=primary id=done>Save labels</button><h3>Quick logging</h3><p>Tap or draw to save. Switch between Body and Head for the same entry. New entry clears the map and keeps your log. Leaving the map for another app starts a fresh entry when you return.</p><p>Use the same browser or Home Screen app each time. Entries stay in this browser only. Private browsing or clearing site data can erase them. Save PDFs regularly from History.</p>')
 $('done').onclick=()=>{panelEl.querySelectorAll('input').forEach((x,i)=>prefs[i].name=x.value.trim()||types[i]);remember();dialogEl.close()}
}
const views=r=>[false,true].filter(v=>r.m.some(s=>s.h===v))
const key=r=>[...new Set(r.m.map(s=>s.name+' ('+hues[palette.indexOf(s.c)]+' '+types[s.b].toLowerCase()+')'))].join(' · ')
function listing(list,controls=true){
 let last=''
 return list.map(r=>{
 let date=day(r.t),heading=date===last?'':'<h3>'+date+'</h3>';last=date
 return heading+'<article><div class=row><strong>'+time(r.t)+'</strong>'+(controls?'<button class=danger data-id="'+r.id+'">Delete</button>':'')+'</div><div class=views>'+views(r).map(v=>'<div>'+drawing(r,v)+'<small>Front　 /　 Back</small></div>').join('')+'</div><p>'+esc(key(r))+'</p><p>'+esc(r.note)+'</p></article>'
 }).join('')
}
$('log').onclick=()=>{
 if(!db)return fail()
 let q=db.transaction('entries').objectStore('entries').getAll()
 q.onsuccess=()=>{
 rows=q.result.sort((a,b)=>b.t-a.t)
 show('History',rows.length?'<p>'+rows.length+' saved on this device · Export regularly to keep a copy.</p><div class=row><button class=primary id=pdf>Save PDF</button><button id=print>Print</button></div><div id=items>'+listing(rows)+'</div>':'<p>Your log is empty. Tap or draw on the map to save your first entry.</p>')
 if(!rows.length)return
 $('items').onclick=ev=>{
 let id=ev.target.dataset.id;if(!id||!confirm('Delete this entry permanently?'))return
 let tx=db.transaction('entries','readwrite');tx.objectStore('entries').delete(id);tx.oncomplete=()=>{if(id===e.id)reset();$('log').click()}
 }
 $('print').onclick=()=>{$('printout').innerHTML='<h2>Trace · Symptom journal</h2>'+listing(rows,false);window.print();$('printout').innerHTML=''}
 $('pdf').onclick=makePDF
 }
}
render();toolsUI()
async function makePDF(){
 const btn=$('pdf');btn.disabled=true;btn.textContent='Preparing…'
 try{
 const doc=new window.jspdf.jsPDF({unit:'pt',format:'letter',compress:true}),can=document.createElement('canvas')
 can.width=1224;can.height=1584
 const ctx=can.getContext('2d')
 let y=0,page=0
 function flush(){if(page>1)doc.addPage();doc.addImage(can.toDataURL('image/jpeg',.92),'JPEG',0,0,612,792)}
 function start(){if(page)flush();page++;ctx.fillStyle='white';ctx.fillRect(0,0,1224,1584);ctx.fillStyle='#12675f';ctx.font='bold 36px Arial';ctx.fillText('Trace · Symptom journal',60,76);ctx.font='24px Arial';ctx.fillText('Page '+page,1060,76);y=115}
 start()
 for(let r of rows){
 let vv=views(r),height=vv.length?410:0
 if(y+height+155>1530)start()
 function stamp(){ctx.fillStyle='#d5e6e3';ctx.fillRect(60,y,1100,2);ctx.fillStyle='#193e3b';ctx.font='bold 28px Arial';ctx.fillText(day(r.t)+'    '+time(r.t),60,y+42);y+=62;ctx.font='26px Arial'}
 stamp()
 for(let [i,v] of vv.entries()){
 let img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(drawing(r,v));await img.decode()
 let x=90+i*540
 ctx.drawImage(img,x,y,354,360);ctx.fillText('Front',x+56,y+386);ctx.fillText('Back',x+235,y+386)
 }
 y+=height
 for(let para of [key(r),r.note].filter(Boolean).join('\n').split('\n')){
 let line=''
 for(let ch of para){if(ctx.measureText(line+ch).width>1090){ctx.fillText(line,60,y+26);line='';y+=34;if(y>1480){start();stamp()}}line+=ch}
 if(y>1480){start();stamp()}ctx.fillText(line,60,y+26);y+=34
 }
 y+=28
 }
 flush();doc.save('Trace-journal.pdf')
 }catch(err){console.error(err);alert('PDF could not be saved. Try Print instead.')}finally{btn.disabled=false;btn.textContent='Save PDF'}
}
let zooming=false
function full(){zooming=false;mapEl.setAttribute('viewBox','0 0 364 370');$('zoom').textContent='Zoom';$('labels').style.visibility=''}
$('zoom').onclick=()=>{
 if(zooming||mapEl.viewBox.baseVal.width!==364){full();msg('Tap or draw to log a symptom');return}
 zooming=true;$('zoom').textContent='Cancel';msg('Tap where you want to zoom in')
}
mapEl.addEventListener('pointerdown',ev=>{
 if(!zooming)return
 ev.stopImmediatePropagation()
 let [x,y]=point(ev);zooming=false
 mapEl.setAttribute('viewBox',[Math.max(0,Math.min(224,x-70)),Math.max(0,Math.min(228,y-71)),140,142].join(' '))
 $('zoom').textContent='Fit';$('labels').style.visibility='hidden';msg('Draw here or tap Fit for the full map')
},true)
for(let id of ['bodyBtn','headBtn','fresh','undo'])$(id).addEventListener('click',full,true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)full()})
