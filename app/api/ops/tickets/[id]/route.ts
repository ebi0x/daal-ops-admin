import { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/session";
import { fail,threadGet,threadPost } from "@/lib/ticket-conversation";
export const dynamic="force-dynamic";
type Context={params:Promise<{id:string}>};
export async function GET(req:NextRequest,{params}:Context){const a=await getAdminSession();if(!a)return fail("ابتدا وارد شوید",401);return threadGet(req,(await params).id,{side:"admin",name:a.full_name||a.username||"پشتیبانی"});}
export async function POST(req:NextRequest,{params}:Context){const a=await getAdminSession();if(!a)return fail("ابتدا وارد شوید",401);return threadPost(req,(await params).id,{side:"admin",name:a.full_name||a.username||"پشتیبانی"});}
