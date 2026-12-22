import { del } from "@vercel/blob";
import { isAdmin, method } from "./_auth.js";
export default async function handler(req,res){if(!method(req,res,"POST"))return;if(!isAdmin(req)){res.status(401).json({error:"管理者ログインが必要です"});return}const name=req.body?.name;if(typeof name!=="string"||!name.startsWith("videos/")){res.status(400).json({error:"対象の動画が不正です"});return}try{await del(name);res.status(200).json({ok:true})}catch{res.status(500).json({error:"削除できませんでした"})}}
