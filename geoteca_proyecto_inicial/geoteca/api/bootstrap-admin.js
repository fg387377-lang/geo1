import bcrypt from 'bcryptjs';
import {sqlClient,json,method} from './_db.js';
export default async function handler(req,res){
 if(!method(req,res,['POST']))return;
 try{
  const {setup_key,email,password,name}=req.body||{};
  if(!process.env.BOOTSTRAP_KEY||setup_key!==process.env.BOOTSTRAP_KEY)return json(res,403,{error:'Clave de configuración incorrecta.'});
  if(!email||!password||String(password).length<12||!name)return json(res,400,{error:'Nombre, correo y contraseña de al menos 12 caracteres requeridos.'});
  const sql=sqlClient();
  const count=await sql`SELECT count(*)::int AS n FROM users WHERE role='admin'`;
  if(count[0].n>0)return json(res,409,{error:'Ya existe un administrador. El alta inicial está cerrada.'});
  const hash=await bcrypt.hash(password,12);
  await sql`INSERT INTO users(email,password_hash,display_name,role,status) VALUES(${String(email).trim().toLowerCase()},${hash},${String(name).trim()},'admin','active')`;
  return json(res,201,{ok:true,message:'Administrador principal creado. Guarda sus credenciales.'});
 }catch(e){console.error(e);return json(res,500,{error:'No se pudo crear el administrador inicial.'})}
}
