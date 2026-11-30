import { sqlClient, json, method } from './_db.js';
export default async function handler(req,res){
  if(!method(req,res,['GET','POST'])) return;
  try{
    const sql=sqlClient();
    if(req.method==='GET'){
      const rows=await sql`SELECT id,title,collection,author,publication_year,category,resource_type,description,url,file_url,file_name,created_at FROM resources WHERE status='published' ORDER BY created_at DESC`;
      return json(res,200,{resources:rows});
    }
    const b=req.body||{};
    const title=String(b.title||'').trim(), collection=String(b.collection||'').trim();
    const url=String(b.url||'').trim(), fileUrl=String(b.file_url||'').trim();
    if(!title||!collection||(!url&&!fileUrl)) return json(res,400,{error:'Indica título, colección y un enlace o archivo.'});
    if(title.length>240||String(b.description||'').length>3000) return json(res,400,{error:'El contenido supera la longitud permitida.'});
    const rows=await sql`INSERT INTO resources(title,collection,author,publication_year,category,resource_type,description,url,file_url,file_name,submitted_by,status)
      VALUES(${title},${collection},${String(b.author||'').slice(0,180)},${String(b.year||'').slice(0,12)},${String(b.category||'').slice(0,180)},${String(b.type||'').slice(0,80)},${String(b.description||'').slice(0,3000)},${url||null},${fileUrl||null},${String(b.file_name||'').slice(0,255)},${String(b.submitted_by||'').slice(0,180)},'pending') RETURNING id`;
    return json(res,201,{ok:true,id:rows[0].id,message:'Recurso enviado para revisión.'});
  }catch(e){console.error(e);return json(res,500,{error:'No se pudo guardar el envío.'})}
}
