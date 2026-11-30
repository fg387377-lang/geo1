import { neon } from '@neondatabase/serverless';
export function sqlClient() {
  if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL en Vercel.');
  return neon(process.env.DATABASE_URL);
}
export function json(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.end(JSON.stringify(data));
}
export function method(req, res, allowed) {
  if (!allowed.includes(req.method)) { json(res,405,{error:'Método no permitido'}); return false; }
  return true;
}
