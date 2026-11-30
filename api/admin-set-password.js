import bcrypt from 'bcryptjs';
import {sqlClient,json,method} from './_db.js';
export default async function handler(req,res){
 if(!method(req,res,['POST']))return;
 try{
  const {setup_key,email,password}=req.body||{};
  if(!process.env.BOOTSTRAP_KEY||setup_key!==process.env.BOOTSTRAP_KEY)return json(res,403,{error:'Clave de configuración incorrecta.'});
  if(!email||!password||String(password).length<12)return json(res,400,{error:'Correo y contraseña de al menos 12 caracteres requeridos.'});
  const sql=sqlClient(),hash=await bcrypt.hash(password,12);
  const rows=await sql`UPDATE users SET password_hash=${hash},status='active' WHERE lower(email)=lower(${String(email).trim()}) AND role='admin' RETURNING id`;
  if(!rows.length)return json(res,404,{error:'No se encontró una cuenta administrativa pendiente.'});
  return json(res,200,{ok:true,message:'Contraseña configurada. Ya puede iniciar sesión.'});
 }catch(e){console.error(e);return json(res,500,{error:'No se pudo configurar la contraseña.'})}
}
