import { get } from "@vercel/blob";
import { Readable } from "node:stream";
export default async function handler(req,res){if(req.method!=="GET"){res.status(405).end();return}const name=req.query.name;if(typeof name!=="string"||!name.startsWith("videos/")){res.status(404).end();return}try{const file=await get(name,{access:"public"});if(!file||file.statusCode!==200){res.status(404).end();return}res.setHeader("Content-Type",file.blob.contentType||"video/mp4");res.setHeader("Cache-Control","public, max-age=300");Readable.fromWeb(file.stream).pipe(res)}catch{res.status(404).end()}}
