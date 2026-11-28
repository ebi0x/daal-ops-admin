import { readBoundedJson } from '@/lib/json-security';
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { db } from "@/lib/db";
import { REVIEW_NOTICE } from "@/lib/ticket-review";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store"};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function GET(){if(!(await getAdminSession()))return NextResponse.json({error:"Unauthorized"},{status:401,headers});try{
 const r=await db.query(`SELECT t.id,t.customer_id,t.ticket_number,t.subject,t.topic,t.status,t.created_at,t.updated_at,(SELECT max(tm.created_at) FROM daal_ticket_messages tm WHERE tm.ticket_id=t.id AND tm.sender='admin') AS last_reply_at,COALESCE(NULLIF(t.message,''),t.description) AS message,COALESCE(c.full_name,t.name) AS name,c.username AS account_name,t.contact,t.priority,(s.ticket_id IS NULL AND t.status IN ('open','in_progress')) AS initial_unread,COALESCE(m.unread,0)::int AS unread_messages,m.last_sender,m.last_unread,COALESCE((SELECT tm.sender='admin' AND tm.body=$1 FROM daal_ticket_messages tm WHERE tm.ticket_id=t.id ORDER BY tm.id DESC LIMIT 1),false) AND t.status='in_progress' AS review_notice FROM support_tickets t LEFT JOIN customers c ON c.id=t.customer_id LEFT JOIN daal_ticket_seen s ON s.ticket_id=t.id LEFT JOIN LATERAL (SELECT count(*) FILTER(WHERE sender='customer' AND read_at IS NULL)::int AS unread,max(id) FILTER(WHERE sender='customer' AND read_at IS NULL)::text AS last_unread,(array_agg(sender ORDER BY id DESC))[1] AS last_sender FROM daal_ticket_messages WHERE ticket_id=t.id) m ON true ORDER BY CASE WHEN t.status IN ('open','in_progress') THEN 0 ELSE 1 END,t.updated_at DESC`,[REVIEW_NOTICE]);
 const tickets=r.rows;return NextResponse.json({counts:{new:tickets.filter(t=>t.status==='open').length,waiting:tickets.filter(t=>t.status==='in_progress').length},tickets,total:tickets.length},{headers});
 }catch(e){console.error("Ticket list",e);return NextResponse.json({error:"Database access failed"},{status:503,headers});}}
export async function PATCH(req:NextRequest){if(!(await getAdminSession()))return NextResponse.json({error:"Unauthorized"},{status:401,headers});if(req.headers.get("origin")!==req.nextUrl.origin)return NextResponse.json({error:"Origin"},{status:403,headers});try{const daalJson = await readBoundedJson(req);
if (!daalJson.ok) return daalJson.response;
const {id,status,action} = daalJson.value;if(action==="seen"){
 if(id!==undefined&&(typeof id!=="string"||!uuid.test(id)))return NextResponse.json({error:"Invalid"},{status:400,headers});
 await db.query(`INSERT INTO daal_ticket_seen(ticket_id) SELECT id FROM support_tickets WHERE ($1::uuid IS NULL OR id=$1) ON CONFLICT(ticket_id) DO NOTHING`,[id??null]);
 if(id===undefined)await db.query(`UPDATE daal_ticket_messages SET read_at=now() WHERE sender='customer' AND read_at IS NULL`);return NextResponse.json({ok:true},{headers});}
 if(typeof id!=="string"||!uuid.test(id)||!["open","in_progress","resolved","closed"].includes(status))return NextResponse.json({error:"Invalid"},{status:400,headers});const c=await db.connect();
 try{
  await c.query("BEGIN");
  const ticket=await c.query("SELECT status FROM support_tickets WHERE id=$1 FOR UPDATE",[id]);
  if(!ticket.rowCount){await c.query("ROLLBACK");return NextResponse.json({error:"Ticket not found"},{status:404,headers});}
  const previous=ticket.rows[0].status;
  let notified=false;
  if(status==="in_progress"){
   const last=await c.query("SELECT sender,body FROM daal_ticket_messages WHERE ticket_id=$1 ORDER BY daal_ticket_messages.id DESC LIMIT 1",[id]);
   if(previous!==status||last.rows[0]?.sender!=="admin"||last.rows[0]?.body!==REVIEW_NOTICE){
    await c.query("INSERT INTO daal_ticket_messages(ticket_id,sender,sender_name,body,nonce) VALUES($1,'admin','پشتیبانی DAAL OPS',$2,gen_random_uuid())",[id,REVIEW_NOTICE]);
    await c.query("INSERT INTO daal_ticket_seen(ticket_id) VALUES($1) ON CONFLICT(ticket_id) DO NOTHING",[id]);
    notified=true;
   }
  }
  if(previous!==status||notified)await c.query("UPDATE support_tickets SET status=$1,updated_at=NOW() WHERE id=$2",[status,id]);
  await c.query("COMMIT");
  return NextResponse.json({ok:true,notified},{headers});
 }catch(e){await c.query("ROLLBACK");throw e;}finally{c.release();}}catch(e){console.error(e);return NextResponse.json({error:"Update failed"},{status:503,headers});}}

// DAAL-V73-PATCH

// DAAL-V74-PATCH
