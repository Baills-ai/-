import { setSession, method } from "./_auth.js";
export default function handler(req,res){if(!method(req,res,"POST"))return;const supplied=req.body?.password;if(!process.env.ADMIN_PASSWORD||typeof supplied!=="string"||supplied.length>200||supplied!==process.env.ADMIN_PASSWORD){res.status(401).json({error:"パスワードが違います"});return}setSession(res);res.status(200).json({ok:true})}
