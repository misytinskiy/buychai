import {createClient} from '@supabase/supabase-js';
import {createServerClient} from '@supabase/ssr';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
process.loadEnvFile('.env.local');
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const service=createClient(url,process.env.SUPABASE_SECRET_KEY);
let id,browser;
try{
 const email=`team-ui-${crypto.randomUUID()}@example.com`,password=`Aa9!${crypto.randomUUID()}`;
 const created=await service.auth.admin.createUser({email,password,email_confirm:true});if(created.error)throw created.error;id=created.data.user.id;
 const grant=await service.from('staff_members').insert({user_id:id,role:'admin'});if(grant.error)throw grant.error;
 const jar=new Map();const client=createServerClient(url,key,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:values=>values.forEach(v=>jar.set(v.name,v.value))}});
 assert.equal((await client.auth.signInWithPassword({email,password})).error,null);
 browser=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext();await context.addCookies([...jar].map(([name,value])=>({name,value,url:'http://localhost:3001'})));
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:3001/staff/team');await page.getByRole('heading',{name:'Команда.'}).waitFor();
 await page.getByRole('link',{name:'Команда'}).waitFor();
 const input=page.getByRole('textbox',{name:'Email',exact:true});await input.focus();assert.equal(await input.evaluate(e=>getComputedStyle(e).outlineStyle),'none');
 await page.screenshot({path:'/tmp/buychai-team.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.deepEqual(errors,[]);console.log('PASS: team page, admin navigation, input focus, mobile overflow, no browser errors');
}finally{await browser?.close();if(id){const {error}=await service.auth.admin.deleteUser(id);if(error)throw error;}}
