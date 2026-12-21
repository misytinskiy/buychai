import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {createServerClient} from '@supabase/ssr';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
process.loadEnvFile('.env.local');
const code=ts.transpileModule(readFileSync('lib/legal/version.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;const exports={};new Function('exports',code)(exports);
const form=new FormData();assert.equal(exports.legalReceipt(form),null);form.set('privacy_consent','on');form.set('legal_version','2026-12-15');form.set('legal_locale','ru');assert(exports.legalReceipt(form));assert.equal(exports.legalReceipt(form,true),null);form.set('offer_acknowledged','on');assert(exports.legalReceipt(form,true));form.set('legal_version','old');assert.equal(exports.legalReceipt(form,true),null);
const content=JSON.parse(readFileSync('lib/legal/versions/2026-12-15.json','utf8'));for(const lang of ['ru','kk','en'])for(const kind of ['offer','privacy','consent']){assert(content[lang][kind].sections.length>=6);assert(content[lang][kind].sections[0].paragraphs.join('').includes('230640008579'));}
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,service=createClient(url,process.env.SUPABASE_SECRET_KEY);
const receipt={version:'2026-12-15',locale:'ru',privacy_consent:true,offer_acknowledged:false};let id,browser;const orderId=crypto.randomUUID();let checkoutId;
const ok=async p=>{const r=await p;assert.equal(r.error,null);return r.data;};
try{
 const email=`legal-${crypto.randomUUID()}@example.invalid`,password=`Aa9!${crypto.randomUUID()}`;
 const created=await ok(service.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:'Legal test',legal_receipt:receipt}}));id=created.user.id;
 const jar=new Map();const client=createServerClient(url,key,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:v=>v.forEach(c=>jar.set(c.name,c.value))}});await ok(client.auth.signInWithPassword({email,password}));
 let rows=await ok(client.from('legal_receipts').select('*').eq('user_id',id));assert.equal(rows.length,1);assert.equal(rows[0].source,'registration');assert.equal(rows[0].offer_acknowledged,false);
 assert((await client.from('legal_receipts').insert({source:'registration',user_id:id,document_version:'fake',locale:'ru',privacy_consent:true,offer_acknowledged:false})).error);
 assert((await client.from('legal_receipts').update({document_version:'fake'}).eq('user_id',id)).error);
 await ok(service.from('orders').insert({id:orderId,user_id:id,customer:{legal_receipt:{...receipt,offer_acknowledged:true}},items:[],request_payload:{}}));rows=await ok(client.from('legal_receipts').select('*').eq('order_id',orderId));assert.equal(rows.length,1);assert.equal(rows[0].offer_acknowledged,true);
 console.log('PASS: consent validation, version guard, RU/KK/EN documents, database receipts and mutation restrictions');
 if(process.env.PLAYWRIGHT_MODULE){
 const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);browser=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext();const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const base=process.env.TEST_BASE||'http://localhost:3001';
 for(const locale of ['ru','kk','en']){
  await context.addCookies([{name:'buychai-language',value:locale,url:base}]);
  for(const kind of ['offer','privacy','consent']){await page.goto(`${base}/${kind}`);await page.getByRole('heading',{name:content[locale][kind].title,exact:true}).waitFor();assert.equal(await page.locator('footer').count(),1);assert.equal(await page.locator('details').count(),content[locale][kind].sections.length);}
 }
 await context.addCookies([{name:'buychai-language',value:'ru',url:base}]);await page.setViewportSize({width:390,height:844});await page.goto(base+'/privacy');await page.locator('details').nth(4).locator('summary').click();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'/tmp/buychai-privacy-mobile.png',fullPage:true});
 await page.goto(base+'/account/register');const check=page.locator('input[name="privacy_consent"]');assert.equal(await check.isChecked(),false);assert(await check.evaluate(e=>e.required));
 await context.addCookies([...jar].map(([name,value])=>({name,value,url:base})));
 const product=await ok(service.from('products').select('id,retail_weights').eq('published',true).eq('retail',true).limit(1).single());await page.evaluate(item=>localStorage.setItem('buychai-cart-v1',JSON.stringify([item])),{id:product.id,weight:product.retail_weights[0]??null,quantity:1});
 await page.goto(base+'/checkout');await page.locator('input[name="name"]').fill('Legal test');await page.locator('input[name="phone"]').fill('+77000000001');await page.locator('select[name="delivery"]').selectOption('pickup');assert.equal(await page.locator('input[name="offer_acknowledged"]').isChecked(),false);
 // Bypass native required validation: the server must also reject missing consent.
 await page.locator('form').first().evaluate(e=>e.noValidate=true);await page.getByRole('button',{name:'Отправить заявку ↗'}).click();await page.getByRole('alert').filter({hasText:'Подтвердите согласие'}).waitFor();
 await page.locator('input[name="privacy_consent"]').check();await page.locator('input[name="offer_acknowledged"]').check();await page.getByRole('button',{name:'Отправить заявку ↗'}).click();await page.getByRole('heading',{name:'Скоро заварим.'}).waitFor();
 const orders=await ok(service.from('orders').select('id').eq('user_id',id).neq('id',orderId));assert.equal(orders.length,1);checkoutId=orders[0].id;
 rows=await ok(service.from('legal_receipts').select('*').eq('order_id',checkoutId));assert.equal(rows.length,1);assert.equal(rows[0].document_version,'2026-12-15');assert.equal(rows[0].privacy_consent,true);assert.equal(rows[0].offer_acknowledged,true);
 assert.deepEqual(errors,[]);console.log('PASS: nine legal pages, mobile layout, unchecked consent, server rejection without consent, checkout receipt');
 }
}finally{await browser?.close();if(id){await ok(service.from('orders').delete().eq('user_id',id));await ok(service.from('legal_receipts').delete().eq('user_id',id));await ok(service.auth.admin.deleteUser(id));}}
