import { isAdmin } from "./_auth.js";
export default function handler(req,res){res.setHeader("Cache-Control","no-store");res.status(200).json({isAdmin:isAdmin(req)})}
