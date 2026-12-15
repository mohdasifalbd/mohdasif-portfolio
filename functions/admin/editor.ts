import { verifyCloudflareAccess, type AccessEnv } from '../api/admin/_accessAuth'
interface Env extends AccessEnv { DB?: D1Database }
const KEY='ma_studio_v1'
const headers={
 'X-Frame-Options':'DENY',
 'X-Robots-Tag':'noindex, nofollow, noarchive',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
 'Cross-Origin-Resource-Policy':'same-origin',
 'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
const json=(value:unknown,status=200)=>Response.json(value,{status,headers})
function clean(input:any){
 const str=(v:unknown,max:number)=>{if(typeof v!=='string'||v.length>max)throw Error();return v.trim()}
 if(!Array.isArray(input.items)||input.items.length>60)throw Error()
 const items=input.items.map((i:any)=>{
  if(!['Projects','Skills','Experience','Certifications','Updates'].includes(i.type)||typeof i.visible!=='boolean')throw Error()
  const title=str(i.title,100),body=str(i.body,1200),url=str(i.url,350)
  if(!title||!body)throw Error()
  if(url){const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)throw Error()}
  return {type:i.type,title,body,url,visible:i.visible,subtitle:str(i.subtitle,100)}
 })
 const resume=str(input.resume||'',150)
 if(resume&&!/^https:\/\/mohdasif\.co\.in\/api\/folio\?file=[a-f0-9-]{36}$/.test(resume))throw Error()
 return {resume,seoTitle:str(input.seoTitle||'',75),seoText:str(input.seoText||'',160),headline:str(input.headline,90),bio:str(input.bio,600),availability:str(input.availability,90),items}
}
const parse=(s:string)=>JSON.parse(s||'{}')
export const onRequest:PagesFunction<Env>=async ({request,env})=>{
 const auth=await verifyCloudflareAccess(request,env)
 if(!auth.authorized||auth.role!=='Super Administrator')return json({error:'Sign in with your administrator email via Cloudflare Access.'},auth.status===401?401:403)
 if(!env.DB)return json({error:'D1 binding unavailable.'},503)
 if(request.method==='GET'){
  let notice='Editor access history unavailable'
  try{
   await env.DB.prepare('CREATE TABLE IF NOT EXISTS ma_access(id INTEGER PRIMARY KEY,at TEXT)').run()
   const previous=await env.DB.prepare('SELECT at FROM ma_access ORDER BY id DESC LIMIT 1').first<{at:string}>()
   await env.DB.prepare('INSERT INTO ma_access(at) VALUES(?)').bind(new Date().toISOString()).run()
   await env.DB.prepare('DELETE FROM ma_access WHERE id<=(SELECT MAX(id)-30 FROM ma_access)').run()
   notice=previous?'Previous authenticated editor visit · '+new Date(previous.at).toUTCString():'First recorded editor visit'
  }catch{ /* Keep editing available when history is unavailable. */ }
  const nonce=crypto.randomUUID().replaceAll('-','')
  const policy=`default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; frame-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'`
  const html=page.replace('ACCESS_NOTICE',notice).replace('<script>',`<script nonce="${nonce}">`).replace('<style>',`<style nonce="${nonce}">`)
  return new Response(html,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':policy}})
 }
 if(request.method==='POST'&&request.headers.get('Origin')===new URL(request.url).origin&&request.headers.get('X-Portfolio-Editor')==='1'&&request.headers.get('Content-Type')==='application/pdf'){
  const size=Number(request.headers.get('Content-Length'))
  if(!size||size<10||size>1500000)return json({error:'Choose a PDF under 1.5 MB.'},413)
  const data=await request.arrayBuffer()
  if(data.byteLength!==size||new TextDecoder().decode(data.slice(0,5))!=='%PDF-')return json({error:'Invalid PDF.'},400)
  const id=crypto.randomUUID()
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS ma_files(id TEXT PRIMARY KEY,data BLOB)').run()
  await env.DB.prepare('INSERT INTO ma_files(id,data) VALUES(?,?)').bind(id,data).run()
  return json({url:'https://mohdasif.co.in/api/folio?file='+id})
 }
 const mime=request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
 if(request.method!=='POST'||request.headers.get('Origin')!==new URL(request.url).origin||request.headers.get('X-Portfolio-Editor')!=='1'||mime!=='application/json')return json({error:'Request rejected'},403)
 const limit=360000
 const tooLarge=()=>json({error:'Reduce the number or length of entries.'},413)
 if(Number(request.headers.get('Content-Length'))>limit)return tooLarge()
 if(!request.body)return json({error:'Missing body'},400)
 let body
 try{
  const reader=request.body.getReader()
  const decoder=new TextDecoder('utf-8',{fatal:true})
  let raw='',bytes=0
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   bytes+=value.byteLength
   if(bytes>limit){void reader.cancel().catch(()=>{});return tooLarge()}
   raw+=decoder.decode(value,{stream:true})
  }
  raw+=decoder.decode()
  if(raw.length>120000)return tooLarge()
  body=JSON.parse(raw)
  if(!body||typeof body!=='object'||Array.isArray(body))throw Error()
 }catch{return json({error:'Invalid JSON request'},400)}
 try{
 const db=env.DB
 const row=await db.prepare('SELECT id, content_json, published_content_json, updated_at FROM public_sections WHERE section_key=?').bind(KEY).first<{id:string,content_json:string,published_content_json:string,updated_at:string}>()
 const work=row?parse(row.content_json):{}
 const current=row?parse(row.published_content_json):{}
 if(row&&row.id!==KEY)return json({error:'Section key already in use.'},409)
 const metrics:Record<string,number>={}
 try{
  const {results}=await db.prepare("SELECT metric,SUM(n) AS n FROM ma_counts WHERE day>=date('now','-29 days') GROUP BY metric").all<{metric:string,n:number}>()
  for(const item of results)metrics[item.metric]=item.n
 }catch{ /* analytics begin on first view */ }
 const now=new Date().toISOString()
 const events=work.events||[]
 const history=work.history||[]
 if(body.action==='read')return json({metrics,history,events,version:work.version||'',draft:work.draft||current,live:current,previous:work.previous||null,updated:row?.updated_at})
 if(!['save','publish'].includes(body.action))return json({error:'Invalid operation'},400)
 if(body.version!==(work.version||''))return json({error:'Another tab saved changes. Copy your edits and reload before saving.'},409)
 let draft
 try{draft=clean(body.draft)}catch{return json({error:'Check entry titles, descriptions and HTTPS links.'},400)}
 const publishing=body.action==='publish'
 const version=crypto.randomUUID()
 events.unshift({at:now,action:body.action})
 events.splice(30)
 if(work.draft)history.unshift({at:work.savedAt||now,data:work.draft})
 history.splice(5)
 while(JSON.stringify(history).length>190000)history.pop()
 const state=JSON.stringify({version,draft,history,events,savedAt:now,previous:publishing?current:work.previous||null})
 const visible=publishing?{...draft,items:draft.items.filter((i:any)=>i.visible)}:current
 const pub=JSON.stringify(visible)
 const who=auth.user||'Administrator'
 const result=!row?await db.prepare("INSERT INTO public_sections (id,section_key,title,description,category,display_order,is_enabled,publication_status,content_json,draft_content_json,published_content_json,created_by,updated_by) VALUES (?,?,'Homepage studio','Managed by the mobile editor','Custom',950,?,?,?,?,?,?,?)").bind(KEY,KEY,publishing?1:0,publishing?'published':'draft',state,pub,pub,who,who).run():
 publishing?await db.prepare("UPDATE public_sections SET content_json=?,draft_content_json=?,published_content_json=?,publication_status='published',is_enabled=1,updated_at=CURRENT_TIMESTAMP,updated_by=? WHERE id=? AND content_json=?").bind(state,pub,pub,who,KEY,row.content_json).run():
 await db.prepare("UPDATE public_sections SET content_json=?,updated_at=CURRENT_TIMESTAMP,updated_by=? WHERE id=? AND content_json=?").bind(state,who,KEY,row.content_json).run()
 if(!result.success||result.meta.changes!==1)return json({error:'Concurrent edit. Reload and try again.'},409)
 return json({metrics,events,history,version,draft,live:visible,previous:publishing?current:work.previous||null})
 }catch{return json({error:'Could not save or load content. Check D1 and reload.'},500)}
}
const page = "<!doctype html><html lang=\"en\"><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1\"><meta name=robots content=\"noindex,nofollow\"><title>Homepage studio | Mohd Asif</title>\n<style>\n*{box-sizing:border-box}body{background:#07111e;color:#eaf5ff;margin:0;font:16px/1.55 system-ui}main,nav,footer>div{width:min(92%,820px);margin:auto}nav,footer>div,.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}nav{padding:20px 0;border-bottom:1px solid #25435a}nav b{color:#7aefd5;margin-right:auto}a{color:#85e6d5;text-decoration:none;font-size:14px}h1{letter-spacing:-.05em;font-size:clamp(32px,6vw,46px);margin:25px 0 0}p{color:#b1c4d7;margin:8px 0 20px}h2{font-size:20px}section,details,dialog{background:#0e2032;border:1px solid #2b455f;border-radius:16px;padding:20px;margin:16px 0}summary{cursor:pointer;overflow-wrap:anywhere;font-weight:650}button,input,textarea,select{font:inherit;background:#081726;border:1px solid #35516a;border-radius:10px;color:inherit;padding:11px;max-width:100%}button{cursor:pointer;font-weight:600;font-size:14px}button:hover,button:focus-visible{border-color:#77e6cd}button:disabled{opacity:.5;cursor:default}.primary{color:#081826;background:#76e4ce}input,textarea,select{display:block;width:100%;margin-top:5px}label{display:block;margin:14px 0;font-size:14px;color:#c0d2e1}input,textarea,select{font-size:16px;color:white}input[type=checkbox]{display:inline;width:20px;height:20px;vertical-align:middle}footer{position:sticky;bottom:0;background:#07111ef7;padding:12px 0 18px;border-top:1px solid #35516a}footer button{flex:1}#status{width:100%;font-size:14px;color:#81edd1}#status.err{color:#ffb5a9}dialog{position:fixed;inset:0;width:min(96%,980px);margin:auto;color:white;padding:14px}dialog::backdrop{background:#000b}iframe{height:70dvh;width:100%;border:none;border-radius:10px;background:white}main{padding-bottom:26px}small{color:#8bb4c8}fieldset{border:0;padding:0;margin:0;min-width:0}.remove{color:#ffb5ac}.row strong{margin-right:auto}#items details{padding:14px}\n@media(max-width:480px){section{padding:14px}footer>div{gap:5px}footer button{padding:10px 6px;font-size:13px}nav{gap:12px}nav b{width:100%}}\n</style>\n<nav><b>MA / Homepage studio</b><a href=\"/\" target=\"_blank\" rel=noopener>View site ↗</a><a href=\"/admin\">Dashboard</a><a href=\"/cdn-cgi/access/logout\">Sign out</a></nav>\n<main><h1>Edit your portfolio</h1><small>ACCESS_NOTICE</small><p>Update the introduction or add entries below. Changes stay private until you publish. Never add passwords, internal addresses or private phone numbers.</p>\n<fieldset disabled id=fields><section><h2>Traffic &amp; activity</h2><p id=traffic>Loading aggregate totals…</p><small>Last 30 UTC days · page loads and resume clicks, including repeats. No visitor IDs.</small><details><summary>Recent editor activity</summary><div id=events></div></details></section>\n<section><h2>Search &amp; documents</h2><label>Page title<input id=seoTitle maxlength=75></label><label>Page description<textarea id=seoText maxlength=160></textarea></label>\n<p>Upload only redacted PDFs under 1.5 MB. Files are stored privately. Save your draft, then publish to share. Removing a link and publishing revokes access, but the stored PDF remains in D1.</p>\n<label>Resume PDF<input type=file id=cv accept=\"application/pdf\"></label><label>Resume URL · clear for original<input readonly id=resume></label><button id=original>Use original resume</button>\n<label>Certificate PDF<input type=file id=cert accept=\"application/pdf\"></label><small>Upload adds a hidden certification. Enter a title and description, then tick Visible to share it.</small></section>\n<section><h2>Automatic draft history</h2><p>Up to five recent copies before successful edits. Review a copy before publishing.</p><div class=row id=copies></div><button id=exportCopy>Download draft JSON</button></section>\n<section><h2>Introduction</h2><small>Leave a field blank to keep the original text.</small>\n<label>Professional title<input id=headline maxlength=90 placeholder=\"IT Infrastructure & L2 Support\"></label>\n<label>Short introduction<textarea id=bio rows=4 maxlength=600 placeholder=\"Describe your current work and achievements\"></textarea></label>\n<label>Availability<input id=availability maxlength=90 placeholder=\"Open to infrastructure roles\"></label></section>\n<section><h2>Portfolio entries</h2><p>New entries appear alongside the original portfolio. Use Hide to keep an entry in your draft only.</p>\n<div class=row><select id=kind aria-label=\"Entry type\"><option>Projects</option><option>Skills</option><option>Experience</option><option>Certifications</option><option>Updates</option></select><button id=add class=primary>+ Add entry</button></div>\n<div id=items></div></section>\n<section><h2>Restore a copy</h2><p>Load a copy into the editor, review it and publish when ready.</p><div class=row><button id=current>Load live copy</button><button id=previous>Load previous version</button></div></section>\n</fieldset></main>\n<footer><div><div id=status role=status>Checking your session…</div><button id=save disabled>Save draft</button><button id=preview disabled>Preview</button><button id=publish disabled class=primary>Publish live</button></div></footer>\n<dialog id=modal><div class=row><strong>Draft preview</strong><button id=close>Close</button></div><iframe title=\"Preview homepage\"></iframe></dialog>\n<script>\nconst el=id=>document.getElementById(id),byName=['seoTitle','seoText','resume','headline','bio','availability'],frame=document.querySelector('iframe')\nlet state,dirty=false,busy=false,entries=[]\nconst message=(text,error=false)=>{el('status').textContent=text;el('status').className=error?'err':''}\nfunction change(){dirty=true;message('Unsaved changes')}\nel('fields').oninput=change\nwindow.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}\nfunction render(active=-1){\n el('items').replaceChildren()\n entries.forEach((item,index)=>{\n const details=document.createElement('details');details.open=index===active\n details.innerHTML='<summary></summary><label>Title<input required maxlength=\"100\"></label><label>Subtitle or dates<input maxlength=\"100\"></label><label>Description<textarea rows=\"4\" required maxlength=\"1200\"></textarea></label><label>Optional HTTPS link<input type=\"url\" maxlength=\"350\" placeholder=\"https://\"></label><label><input type=\"checkbox\"> Visible when published</label><div class=row><button>Up ↑</button><button>Down ↓</button><button class=remove>Remove</button></div>'\n const summary=details.querySelector('summary')\n const label=()=>summary.textContent=(item.visible?'':'Hidden · ')+item.type+' / '+(item.title||'New entry')\n label()\n details.querySelectorAll('input,textarea').forEach((field,j)=>{\n const key=['title','subtitle','body','url','visible'][j],prop=j===4?'checked':'value'\n field[prop]=item[key]||'';field.oninput=()=>{item[key]=field[prop];label()}\n })\n details.querySelectorAll('button').forEach((button,j)=>{\n button.disabled=(j===0&&index===0)||(j===1&&index===entries.length-1)\n button.onclick=()=>{if(j===2&&!confirm('Remove this entry from the draft?'))return\n entries.splice(index,1);const to=index+(j===0?-1:1);if(j!==2)entries.splice(to,0,item);render(j===2?-1:to);change()}\n })\n el('items').append(details)\n })\n}\nfunction load(data){byName.forEach(k=>el(k).value=data[k]||'');entries=structuredClone(data.items||[]);render()}\nfunction snapshot(){return {...Object.fromEntries(byName.map(k=>[k,el(k).value.trim()])),items:entries}}\nfunction valid(){\n for(const n of document.querySelectorAll('#fields input,#fields textarea')){\n n.setCustomValidity(n.required&&!n.value.trim()?'Fill in this field':n.type==='url'&&n.value&&!/^https:\\/\\//i.test(n.value)?'Use https://':'')\n if(!n.checkValidity()){if(n.closest('details'))n.closest('details').open=true;n.reportValidity();return false}\n }return true\n}\nfunction lock(flag){busy=flag;for(const id of ['fields','save','publish','preview'])el(id).disabled=flag||!state;el('previous').disabled=!state?.previous}\nasync function send(action){\n if(busy||action!=='read'&&!valid())return\n if(action==='publish'&&!confirm('Publish the introduction and all visible entries on mohdasif.co.in?'))return\n lock(true);message('Working…')\n try{\n const r=await fetch('/admin/editor',{method:'POST',headers:{'Content-Type':'application/json','X-Portfolio-Editor':'1'},body:JSON.stringify({action,version:state?.version,draft:snapshot()}),cache:'no-store',redirect:'error'})\n if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Session expired. Sign in again.')\n const data=await r.json();if(!r.ok||!data.draft)throw Error(data.error||'Unable to load D1 data.')\n state=data;dashboard();load(data.draft);dirty=false\n message(action==='publish'?'Published. Refresh your public portfolio to review.':action==='save'?'Draft saved. Live page unchanged.':'Ready · '+entries.length+' custom entries')\n }catch(e){message(e.message+' Check your sign-in and connection.',true)}finally{lock(false)}\n}\nel('add').onclick=()=>{if(entries.length>=60)return message('Maximum 60 entries.',true);entries.unshift({type:el('kind').value,title:'',subtitle:'',body:'',url:'',visible:true});render(0);change();el('items').querySelector('input').focus()}\nfor(const [id,k] of [['previous','previous'],['current','live']])el(id).onclick=()=>{if(confirm('Replace the current editor contents?')){load(state[k]);change()}}\nel('save').onclick=()=>send('save');el('publish').onclick=()=>send('publish')\nel('preview').onclick=()=>{if(!valid())return;el('modal').showModal();frame.src='/portfolio-v5?studio=preview'}\nwindow.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data==='ma-studio-ready'&&el('modal').open&&['/portfolio-v5','/portfolio-v5/'].includes(frame.contentWindow.location.pathname)&&frame.contentWindow.location.search==='?studio=preview')frame.contentWindow.postMessage({type:'ma-preview',data:snapshot()},location.origin)})\nel('close').onclick=()=>el('modal').close();el('modal').onclose=()=>frame.src='about:blank'\nfunction dashboard(){\n const totals=state.metrics\n el('traffic').textContent=totals?((totals.view||0)+' views · '+(totals.resume||0)+' resume clicks'):'No analytics yet'\n el('events').replaceChildren();el('copies').replaceChildren()\n for(const {at,action} of state.events||[]){\n const p=document.createElement('p');p.textContent=new Date(at).toLocaleString()+' · '+action;el('events').append(p)}\n for(const copy of state.history||[]){\n const button=document.createElement('button');button.textContent='Restore · '+new Date(copy.at).toLocaleString()\n button.onclick=()=>{if(confirm('Load this copy over the current draft?')){load(copy.data);change()}}\n el('copies').append(button)}\n}\nel('original').onclick=()=>{el('resume').value='';change()}\nel('exportCopy').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}));a.download='private-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}\nfor(const id of ['cv','cert'])el(id).onchange=async e=>{\n const file=e.target.files[0];e.target.value=''\n if(!file||busy)return\n if(file.size>1500000||file.type!=='application/pdf'||(id==='cert'&&entries.length>=60))return message('Use a PDF under 1.5 MB and keep under 60 entries.',true)\n lock(true);message('Uploading privately…')\n try{\n const r=await fetch('/admin/editor',{method:'POST',headers:{'Content-Type':'application/pdf','X-Portfolio-Editor':'1'},body:file,redirect:'error'})\n const result=await r.json();if(!r.ok||!result.url)throw Error(result.error||'Upload failed')\n if(id==='cv')el('resume').value=result.url\n else{entries.unshift({type:'Certifications',title:'',subtitle:'',body:'',url:result.url,visible:false});render(0)}\n change();message('Private upload ready. Save the draft.')\n }catch(e){message(e.message,true)}finally{lock(false)}\n}\nsend('read')\n</script></html>\n"
