import {json,method} from './_db.js';
import {clearSession} from './_auth.js';
export default function handler(req,res){if(!method(req,res,['POST']))return;clearSession(res);return json(res,200,{ok:true})}
