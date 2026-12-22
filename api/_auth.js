import { createHmac, timingSafeEqual } from "node:crypto";
const cookieName = "hina_admin";
function sign(value){return createHmac("sha256",process.env.SESSION_SECRET||"").update(value).digest("hex")}
export function setSession(res){const payload=String(Date.now()+8*60*60*1000);const value=payload+"."+sign(payload);res.setHeader("Set-Cookie",cookieName+"="+value+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800")}
export function clearSession(res){res.setHeader("Set-Cookie",cookieName+"=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0")}
export function isAdmin(req){const raw=req.headers.cookie||"";const pair=raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(cookieName+"="));if(!pair||!process.env.SESSION_SECRET)return false;const value=decodeURIComponent(pair.slice(cookieName.length+1));const [expires,signature]=value.split(".");if(!expires||!signature||Number(expires)<Date.now())return false;const expected=sign(expires);try{return timingSafeEqual(Buffer.from(signature),Buffer.from(expected))}catch{return false}}
export function method(req,res,allowed){if(req.method!==allowed){res.status(405).json({error:"この操作は許可されていません"});return false}return true}
