import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
process.loadEnvFile('.env.local');
const base = process.env.TEST_BASE || 'http://localhost:3001';
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const email = `staff-access-check-${crypto.randomUUID()}@example.invalid`, password = `Aa9!${crypto.randomUUID()}`;
const productId = crypto.randomUUID();
let userId, browser, page;
try {
 const created = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { role: 'admin', is_staff: true, account_type: 'staff', full_name: 'Access test' } });
 assert.equal(created.error, null); userId = created.data.user.id;
 const jar = new Map();
 const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { cookies: { getAll: () => [...jar].map(([name,value]) => ({name,value})), setAll: values => values.forEach(v => jar.set(v.name,v.value)) } });
 assert.equal((await client.auth.signInWithPassword({email,password})).error,null);
 assert.deepEqual((await client.from('staff_members').select('*')).data, []);
 assert.ok((await client.from('staff_members').insert({user_id:userId})).error);
 assert.ok((await client.from('profiles').update({account_type:'staff'}).eq('id',userId)).error);
 assert.equal((await admin.from('products').insert({id:productId,slug:productId,name:'Access test',kind:'Test',description:'',description_basis:'supplier',note:'',published:false})).error,null);
 assert.deepEqual((await client.from('products').select('id').eq('id',productId)).data,[]);
 const update=await client.from('products').update({name:'Not allowed'}).eq('id',productId).select('id');
 assert.ok(update.error || update.data.length===0);
 assert.equal((await admin.from('products').select('name').eq('id',productId).single()).data.name,'Access test');
 assert.ok((await client.from('products').insert({id:crypto.randomUUID(),slug:productId+'-deny',name:'Denied',kind:'Test',description:'',description_basis:'supplier',note:''})).error);
 console.log('Database: new account, forged metadata, self-promotion and product writes denied');
 browser=await chromium.launch({channel:'chrome',headless:true});
 const context=await browser.newContext();
 page=await context.newPage();
 page.on('pageerror', error => console.log('Browser error:', error.message));
 await page.goto(base+'/staff/products');
 await page.waitForURL('**/staff-login');
 await context.addCookies([...jar].map(([name,value])=>({name,value,url:base})));
 for(const path of ['/staff','/staff/products','/staff/products/new','/staff/blog','/staff/blog/new']){
  await page.goto(base+path); await page.waitForURL('**/staff-login?denied=1');
  await page.getByText('У текущего аккаунта нет прав сотрудника.').waitFor();
 }
 await page.getByLabel('Email сотрудника').fill(email);
 await page.getByLabel('Пароль',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Войти в панель ↗'}).click();
 await page.getByRole('alert').filter({hasText:'У аккаунта нет доступа сотрудника.'}).waitFor();
 assert.equal(new URL(page.url()).pathname,'/staff-login');
 // Only a privileged manual membership grant enables access.
 assert.equal((await admin.from('staff_members').insert({user_id:userId})).error,null);
 await page.getByRole('button',{name:'Войти в панель ↗'}).click();
 await page.waitForURL(base+'/staff');
 await page.locator('nav[aria-label="Разделы панели сотрудников"]').waitFor();
 const overlay = page.locator('nextjs-portal');
 if(await overlay.count()) console.log('Dev overlay:', await overlay.innerText());
 await page.getByRole('button',{name:'Выйти ↗'}).click();
 await page.waitForURL(base+'/staff-login');
 // Even a staff account entering through the customer form goes to its account.
 await page.goto(base+'/account/login');
 await page.getByLabel('Email',{exact:true}).fill(email);
 await page.getByLabel('Пароль',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Войти ↗',exact:true}).click();
 await page.waitForURL(base+'/account');
 // Revoking membership takes effect with the existing authenticated session.
 assert.equal((await admin.from('staff_members').delete().eq('user_id',userId)).error,null);
 await page.goto(base+'/staff/products');
 await page.waitForURL('**/staff-login?denied=1');
 console.log('Browser: guest/customer denied, staff login and logout, customer entry, revoked access — passed');
} catch(error) {
 if(page) { await page.screenshot({path:'/tmp/staff-access-failure.png'}); console.log(await page.locator('nextjs-portal').allTextContents()); }
 throw error;
} finally {
 await browser?.close();
 await admin.from('products').delete().eq('id',productId);
 if(userId) await admin.auth.admin.deleteUser(userId);
}
