import {NextRequest,NextResponse} from 'next/server';
import {getAdminSession} from '@/lib/session';
import {paymentGet,paymentPost} from '@/lib/payment-server';
export async function GET(req:NextRequest){const a=await getAdminSession();if(!a)return NextResponse.json({error:'ابتدا وارد شوید.'},{status:401});return paymentGet(req,{side:'admin',name:a.username});}
export async function POST(req:NextRequest){const a=await getAdminSession();if(!a)return NextResponse.json({error:'ابتدا وارد شوید.'},{status:401});return paymentPost(req,{side:'admin',name:a.username});}
