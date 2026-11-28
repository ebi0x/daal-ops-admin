import {NextRequest,NextResponse} from 'next/server';
import {getAdminSession} from '@/lib/session';
import {db} from '@/lib/db';
export const dynamic='force-dynamic';
const reply=(data:object,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req:NextRequest){
 if(!await getAdminSession())return reply({error:'Unauthorized'},401);
 const p=req.nextUrl.searchParams,view=p.get('view')||'customers',q=(p.get('q')||'').trim().slice(0,120),id=p.get('id')||'',filter=p.get('filter')||'',page=Number(p.get('page')||1);
 if(!Number.isInteger(page)||page<1||page>10000)return reply({error:'Invalid page'},400);
 const offset=(page-1)*25;
 try{
 if(view==='summary'){
 const r=await db.query(`SELECT (SELECT count(*)::text FROM customers WHERE password_hash IS NOT NULL) AS customers,(SELECT count(*)::text FROM daal_payment_requests WHERE status<>'approved' OR service_status<>'delivered') AS orders,(SELECT count(*)::text FROM daal_payment_receipts WHERE decision='review') AS receipts,(SELECT coalesce(sum(amount),0)::text FROM daal_payment_requests WHERE status='approved') AS approved_amount,(SELECT count(*)::text FROM daal_payment_requests WHERE status='approved' AND service_status='delivered') AS delivered,(SELECT count(*)::text FROM support_tickets WHERE status IN ('open','in_progress')) AS tickets`);
 return reply({summary:r.rows[0]});}
 if(view==='detail'){
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))return reply({error:'Invalid id'},400);
 const c=await db.query(`SELECT id,full_name,username,customer_code,phone,email,company_name,created_at FROM customers WHERE id=$1`,[id]);if(!c.rowCount)return reply({error:'Not found'},404);
 const [t,b,o]=await Promise.all([db.query(`SELECT id,ticket_number,subject,status,created_at FROM support_tickets WHERE customer_id=$1 ORDER BY created_at DESC,id DESC LIMIT 25`,[id]),db.query(`SELECT id,title,amount,status,service_status,created_at FROM daal_payment_requests WHERE customer_id=$1 ORDER BY created_at DESC,id DESC LIMIT 25`,[id]),db.query(`SELECT o.id,s.name AS title,o.total_amount,o.currency,o.status,o.created_at FROM orders o LEFT JOIN service_packages s ON s.id=o.package_id WHERE o.customer_id=$1 ORDER BY o.created_at DESC,o.id DESC LIMIT 25`,[id])]);
 return reply({customer:c.rows[0],tickets:t.rows,payments:b.rows,legacy:o.rows});}
 let sql:string;
 if(view==='customers')sql=`SELECT c.id,c.full_name,c.username,c.customer_code,c.phone,c.email,c.company_name,c.created_at,(SELECT count(*)::text FROM support_tickets t WHERE t.customer_id=c.id) AS tickets,(SELECT count(*)::text FROM daal_payment_requests p WHERE p.customer_id=c.id) AS purchases FROM customers c WHERE c.password_hash IS NOT NULL AND strpos(lower(concat_ws(' ',c.full_name,c.username,c.customer_code,c.phone,c.email,c.company_name)),lower($1))>0 AND ($2='' OR ($2='purchase' AND EXISTS(SELECT 1 FROM daal_payment_requests p WHERE p.customer_id=c.id))) ORDER BY c.created_at DESC,c.id DESC LIMIT 26 OFFSET $3`;
 else if(view==='orders'||view==='services')sql=`SELECT p.id,p.customer_id,p.title,p.amount,p.status,p.service_status,p.created_at,c.full_name,c.customer_code,p.ticket_id FROM daal_payment_requests p JOIN customers c ON c.id=p.customer_id WHERE strpos(lower(concat_ws(' ',p.title,c.full_name,c.customer_code,p.id::text)),lower($1))>0 AND ($2='' OR p.status=$2 OR p.service_status=$2) ${view==='services'?"AND p.status='approved'":""} ORDER BY p.created_at DESC,p.id DESC LIMIT 26 OFFSET $3`;
 else if(view==='legacy')sql=`SELECT o.id,o.customer_id,s.name AS title,o.total_amount,o.currency,o.status,o.created_at,c.full_name,c.customer_code FROM orders o JOIN customers c ON c.id=o.customer_id LEFT JOIN service_packages s ON s.id=o.package_id WHERE strpos(lower(concat_ws(' ',s.name,c.full_name,c.customer_code,o.id::text)),lower($1))>0 AND ($2='' OR o.status=$2) ORDER BY o.created_at DESC,o.id DESC LIMIT 26 OFFSET $3`;
 else if(view==='catalog')sql=`SELECT id,name,monthly_price,currency,is_active,created_at FROM service_packages WHERE strpos(lower(name),lower($1))>0 AND ($2='' OR is_active::text=$2) ORDER BY created_at DESC,id DESC LIMIT 26 OFFSET $3`;
 else return reply({error:'Invalid view'},400);
 const r=await db.query(sql,[q,filter,offset]);return reply({rows:r.rows.slice(0,25),more:r.rows.length>25});
 }catch(e){console.error('Admin business read',e instanceof Error?e.name:'Error');return reply({error:'دریافت اطلاعات انجام نشد.'},503);}
}
