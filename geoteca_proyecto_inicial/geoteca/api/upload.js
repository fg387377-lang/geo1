import formidable from 'formidable';
import fs from 'node:fs/promises';
import {put} from '@vercel/blob';
import {json,method} from './_db.js';
export const config={api:{bodyParser:false}};
export default async function handler(req,res){
 if(!method(req,res,['POST']))return;
 try{
  if(!process.env.BLOB_READ_WRITE_TOKEN)return json(res,503,{error:'Falta configurar Vercel Blob.'});
  const form=formidable({maxFileSize:15*1024*1024,filter:part=>['application/pdf','image/jpeg','image/png','image/webp','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/msword','application/vnd.openxmlformats-officedocument.presentationml.presentation'].includes(part.mimetype||'')});
  const [fields,files]=await form.parse(req);
  const f=Array.isArray(files.file)?files.file[0]:files.file;
  if(!f)return json(res,400,{error:'Selecciona un archivo permitido (máximo 15 MB).'});
  const data=await fs.readFile(f.filepath);
  const safe=f.originalFilename.replace(/[^\p{L}\p{N}._-]/gu,'_').slice(0,120);
  const blob=await put(`geoteca/${Date.now()}-${safe}`,data,{access:'public',contentType:f.mimetype||'application/octet-stream',addRandomSuffix:true});
  return json(res,200,{url:blob.url,file_name:f.originalFilename});
 }catch(e){console.error(e);return json(res,400,{error:'No se pudo subir el archivo. Verifica tipo y tamaño.'})}
}
