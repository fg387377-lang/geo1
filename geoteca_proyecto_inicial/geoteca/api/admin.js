import {sqlClient,json,method} from './_db.js';
import {requireAdmin} from './_auth.js';
export default async function handler(req,res){
 if(!method(req,res,['GET','POST','PATCH']))return;
 try{
  const admin=await requireAdmin(req,res); if(!admin)return;
  const sql=sqlClient();
  if(req.method==='GET'){
   const pending=await sql`SELECT * FROM resources WHERE status='pending' ORDER BY created_at ASC`;
   const requests=await sql`SELECT id,email,display_name,status,requested_at FROM admin_requests WHERE status='pending' ORDER BY requested_at ASC`;
   const admins=await sql`SELECT id,email,display_name,created_at FROM users WHERE role='admin' AND status='active' ORDER BY created_at`;
   return json(res,200,{pending,requests,admins});
  }
  const {action,id}=req.body||{};
  if(action==='review-resource' && id && ['published','rejected'].includes(req.body.status)){
   await sql`UPDATE resources SET status=${req.body.status}, reviewed_by=${admin.id}, reviewed_at=now() WHERE id=${id} AND status='pending'`;
   await sql`INSERT INTO audit_logs(actor_id,action,target_id,details) VALUES(${admin.id},${'resource_'+req.body.status},${id},'{}'::jsonb)`;
   return json(res,200,{ok:true});
  }
  if(action==='review-admin' && id && ['approved','rejected'].includes(req.body.status)){
   const rows=await sql`SELECT * FROM admin_requests WHERE id=${id} AND status='pending'`;
   if(!rows.length)return json(res,404,{error:'Solicitud no encontrada.'});
   if(req.body.status==='approved'){
    const exists=await sql`SELECT id FROM users WHERE lower(email)=lower(${rows[0].email})`;
    if(!exists.length) await sql`INSERT INTO users(email,display_name,role,status) VALUES(${rows[0].email},${rows[0].display_name},'admin','pending')`;
   }
   await sql`UPDATE admin_requests SET status=${req.body.status},reviewed_by=${admin.id},reviewed_at=now() WHERE id=${id}`;
   await sql`INSERT INTO audit_logs(actor_id,action,target_id,details) VALUES(${admin.id},${'admin_request_'+req.body.status},${id},'{}'::jsonb)`;
   return json(res,200,{ok:true,message:req.body.status==='approved'?'Solicitud aceptada. Falta que la persona configure su contraseña inicial.':'Solicitud rechazada.'});
  }
  return json(res,400,{error:'Acción no reconocida.'});
 }catch(e){console.error(e);return json(res,500,{error:'No se pudo completar la acción.'})}
}
