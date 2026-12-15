interface Env { DB?: D1Database }
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','X-Robots-Tag':'noindex'}
const reply=(status:number)=>new Response(null,{status,headers})
export const onRequest:PagesFunction<Env>=async({request,env})=>{
 const db=env.DB
 if(!db)return reply(503)
 const url=new URL(request.url)
 try{
  if(request.method==='POST'){
   const metric=request.headers.get('X-Portfolio-Metric')
   if(request.headers.get('Origin')!==url.origin||!metric||!['view','resume'].includes(metric)||request.body)return reply(403)
   const sql="INSERT INTO ma_counts(day,metric,n) VALUES(date('now'),?,1) ON CONFLICT(day,metric) DO UPDATE SET n=n+1"
   const add=()=>db.prepare(sql).bind(metric).run()
   try{await add()}catch(e){
    if(!String(e).includes('no such table'))throw e
    await db.prepare('CREATE TABLE IF NOT EXISTS ma_counts(day TEXT,metric TEXT,n INTEGER,PRIMARY KEY(day,metric))').run()
    await add()
   }
   return reply(204)
  }
  if(request.method!=='GET')return reply(405)
  const id=url.searchParams.get('file')
  if(!id||!/^([a-f0-9-]{36})$/.test(id))return reply(404)
  const row=await db.prepare("SELECT published_content_json FROM public_sections WHERE section_key='ma_studio_v1' AND is_enabled=1 AND publication_status='published'").first<{published_content_json:string}>()
  if(!row)return reply(404)
  const live=JSON.parse(row.published_content_json)
  const target='https://mohdasif.co.in/api/folio?file='+id
  const resume=live.resume===target
  if(!resume&&!live.items?.some((x:{visible:boolean,url:string})=>x.visible===true&&x.url===target))return reply(404)
  const file=await db.prepare('SELECT data FROM ma_files WHERE id=?').bind(id).first<{data:ArrayBuffer}>()
  if(!file)return reply(404)
  return new Response(new Uint8Array(file.data),{headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+(resume?'Mohd-Asif-Resume':'Certificate')+'.pdf"','Content-Security-Policy':"default-src 'none'; sandbox"}})
 }catch{return reply(503)}
}
