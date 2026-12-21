import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
export async function proxy(request: NextRequest) {
 let response=NextResponse.next({request});
 const client=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{cookies:{
 getAll:()=>request.cookies.getAll(),
 setAll(values){values.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});values.forEach(({name,value,options})=>response.cookies.set(name,value,options));}
 }});
 const {data:{user}}=await client.auth.getUser();
 const staffRoute = request.nextUrl.pathname === '/staff' || request.nextUrl.pathname.startsWith('/staff/');
 if(staffRoute){
  const membership = user ? await client.from('staff_members').select('user_id').eq('user_id',user.id).maybeSingle() : null;
  if(!user || !membership?.data || membership.error){
   const target=request.nextUrl.clone();target.pathname='/staff-login';target.search=user?'?denied=1':'';
   const login=NextResponse.redirect(target);response.cookies.getAll().forEach(cookie=>login.cookies.set(cookie));
   login.headers.set('Cache-Control','private, no-store');return login;
  }
 }
 response.headers.set('Cache-Control','private, no-store');
 return response;
}
export const config={matcher:['/staff-login','/staff/:path*','/account/:path*','/auth/:path*','/cart','/checkout']};
