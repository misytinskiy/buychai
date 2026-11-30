import {createClient} from '@supabase/supabase-js';
import {createServerClient} from '@supabase/ssr';
import assert from 'node:assert/strict';
process.loadEnvFile('.env.local');
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const admin=createClient(url,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const base='http://localhost:3012';let id;
try{
 for(const path of ['/account/login','/account/register','/account/forgot','/account/reset','/cart','/checkout']){
 const r=await fetch(base+path);const html=await r.text();assert.equal(r.status,200);assert.ok(!html.includes('NEXT_ERROR_CODE'));console.log(path,'OK');
 }
 const email=`page-test-${crypto.randomUUID()}@example.invalid`,password=`Aa9!${crypto.randomUUID()}`;
 const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:'SSR test user',account_type:'b2b',company_name:'SSR test company',tax_id:'TEST'}});assert.equal(error,null);id=data.user.id;
 const jar=new Map();const client=createServerClient(url,key,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:values=>values.forEach(v=>jar.set(v.name,v.value))}});
 assert.equal((await client.auth.signInWithPassword({email,password})).error,null);
 const cookie=[...jar].map(([k,v])=>`${k}=${v}`).join('; ');
 for(const [path,expected] of [['/account','SSR test user'],['/account/wholesale','Для ваших гостей.'],['/checkout','Осталось немного.']]){
 const r=await fetch(base+path,{headers:{cookie}});const html=await r.text();assert.equal(r.status,200);assert.ok(html.includes(expected));assert.ok(r.headers.get('cache-control').includes('no-store'));console.log(path,'authenticated SSR OK');
 }
 const guest=await fetch(base+'/account',{redirect:'manual'});const guestHtml=await guest.text();assert.ok(guest.status===307||guestHtml.includes('/account/login'));assert.ok(!guestHtml.includes('SSR test user'));
 for(const origin of ['http://localhost:3000','http://localhost:3001']){
 const requested=`${origin}/auth/callback?next=reset`;
 const {data:link,error}=await admin.auth.admin.generateLink({type:'recovery',email,options:{redirectTo:requested}});assert.equal(error,null);
 const effective=new URL(link.properties.action_link).searchParams.get('redirect_to');console.log('Recovery redirect:',JSON.stringify({requested,effective}));
 }
}finally{if(id)await admin.auth.admin.deleteUser(id);}
