import crypto from 'node:crypto';
import { sqlClient, json } from './_db.js';
const COOKIE='geoteca_session';
function secret(){ if(!process.env.SESSION_SECRET) throw new Error('Falta SESSION_SECRET.'); return process.env.SESSION_SECRET; }
function sign(value){ return crypto.createHmac('sha256',secret()).update(value).digest('base64url'); }
export function makeSession(user){
  const payload=Buffer.from(JSON.stringify({id:user.id,email:user.email,role:user.role,exp:Date.now()+7*86400000})).toString('base64url');
  return payload+'.'+sign(payload);
}
export function setSession(res,token){
  res.setHeader('Set-Cookie',`${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`);
}
export function clearSession(res){
  res.setHeader('Set-Cookie',`${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`);
}
export async function getUser(req){
  const raw=req.headers.cookie||'';
  const token=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
  if(!token) return null;
  const [payload,sig]=token.split('.');
  if(!payload||!sig) return null; const a=Buffer.from(sig), b=Buffer.from(sign(payload)); if(a.length!==b.length||!crypto.timingSafeEqual(a,b)) return null;
  let data; try{data=JSON.parse(Buffer.from(payload,'base64url').toString())}catch{return null}
  if(data.exp<Date.now()) return null;
  const sql=sqlClient();
  const rows=await sql`SELECT id,email,display_name,role,status FROM users WHERE id=${data.id} AND status='active' LIMIT 1`;
  return rows[0]||null;
}
export async function requireAdmin(req,res){
  const user=await getUser(req);
  if(!user||user.role!=='admin'){json(res,401,{error:'Se requiere una sesión de administrador.'});return null}
  return user;
}
