import bcrypt from 'bcryptjs';
import {sqlClient,json,method} from './_db.js';
import {makeSession,setSession} from './_auth.js';
export default async function handler(req,res){
 if(!method(req,res,['POST']))return;
 try{
  const {email,password}=req.body||{};
  if(!email||!password)return json(res,400,{error:'Completa correo y contraseña.'});
  const sql=sqlClient();
  const rows=await sql`SELECT id,email,display_name,role,status,password_hash FROM users WHERE lower(email)=lower(${String(email).trim()}) LIMIT 1`;
  const u=rows[0];
  if(!u||u.status!=='active'||u.role!=='admin'||!u.password_hash||!(await bcrypt.compare(password,u.password_hash)))return json(res,401,{error:'Credenciales incorrectas o cuenta sin permisos.'});
  setSession(res,makeSession(u));
  return json(res,200,{ok:true,user:{email:u.email,name:u.display_name,role:u.role}});
 }catch(e){console.error(e);return json(res,500,{error:'No se pudo iniciar sesión.'})}
}
