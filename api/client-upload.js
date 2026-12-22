import { handleUpload } from "@vercel/blob/client";
import { list } from "@vercel/blob";
import { isAdmin, method } from "./_auth.js";

export default async function handler(req,res){
  if(!method(req,res,"POST"))return;
  if(!isAdmin(req)){res.status(401).json({error:"管理者ログインが必要です"});return}
  try{
    const result=await handleUpload({
      body:req.body,
      request:req,
      onBeforeGenerateToken:async(pathname)=>{
        if(!isAdmin(req))throw new Error("管理者ログインが必要です");
        if(typeof pathname!=="string"||!pathname.startsWith("videos/"))throw new Error("保存先が不正です");
        const {blobs}=await list({access:"public",limit:100});
        if(blobs.filter(b=>b.pathname.startsWith("videos/")).length>=50)throw new Error("投稿できる動画は最大50本です");
        return {
          allowedContentTypes:["video/mp4","video/webm","video/quicktime"],
          maximumSizeInBytes:5*1024*1024*1024,
          addRandomSuffix:true
        };
      }
    });
    res.status(200).json(result);
  }catch(error){
    res.status(400).json({error:error?.message||"アップロードの準備に失敗しました"});
  }
}
