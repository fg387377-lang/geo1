import {sqlClient,json,method} from './_db.js';
export default async function handler(req,res){
 if(!method(req,res,['POST']))return;
 try{
  const {email,name}=req.body||{};
  if(!email||!name||!/^\S+@\S+\.\S+$/.test(email))return json(res,400,{error:'Indica nombre y correo válido.'});
  const sql=sqlClient();
  const rows=await sql`INSERT INTO admin_requests(email,display_name) VALUES(${String(email).trim().toLowerCase()},${String(name).trim().slice(0,160)}) RETURNING id`;
  return json(res,201,{ok:true,id:rows[0].id,message:'Solicitud enviada. Un administrador deberá revisarla.'});
 }catch(e){console.error(e);return json(res,500,{error:'No se pudo enviar la solicitud.'})}
}
