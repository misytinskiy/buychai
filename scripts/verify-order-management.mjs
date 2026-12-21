import {createClient} from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import {createServerClient} from '@supabase/ssr';
process.loadEnvFile('.env.local');
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const service=createClient(url,process.env.SUPABASE_SECRET_KEY);
const ids=[],orderId=crypto.randomUUID();
async function account(){const email=`orders-${crypto.randomUUID()}@example.com`,password=`Aa9!${crypto.randomUUID()}`;const {data,error}=await service.auth.admin.createUser({email,password,email_confirm:true});assert.equal(error,null);ids.push(data.user.id);const jar=new Map();const client=createServerClient(url,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{cookies:{getAll:()=>[...jar].map(([name,value])=>({name,value})),setAll:values=>values.forEach(v=>jar.set(v.name,v.value))}});assert.equal((await client.auth.signInWithPassword({email,password})).error,null);return {id:data.user.id,client,jar};}
const ok=async promise=>{const result=await promise;assert.equal(result.error,null);return result.data;};
try{
 const buyer=await account(),other=await account(),staff=await account();
 await ok(service.from('staff_members').insert({user_id:staff.id,role:'employee'}));
 await ok(service.from('orders').insert({id:orderId,user_id:buyer.id,customer:{name:'Order test',phone:'+77000000000',delivery:'pickup'},items:[{product_id:'test-removed',name:'Historical tea',quantity:2,weight:50}],request_payload:{}}));
 assert.equal((await ok(other.client.from('orders').select('id').eq('id',orderId))).length,0);
 assert.equal((await ok(buyer.client.from('orders').select('id').eq('id',orderId))).length,1);
 assert.equal((await ok(staff.client.from('orders').select('id').eq('id',orderId))).length,1);
 const change={p_id:orderId,p_revision:1,p_status:'confirmed',p_amount_minor:125050};
 assert((await buyer.client.rpc('staff_update_order',change)).error);
 assert((await buyer.client.from('orders').update({payment_status:'paid'}).eq('id',orderId)).error);
 await ok(staff.client.rpc('staff_update_order',change));
 assert((await staff.client.rpc('staff_update_order',change)).error?.message.includes('CONFLICT'));
 assert((await staff.client.rpc('prepare_order_payment',{p_order_id:orderId})).error);
 const attempt=await ok(service.rpc('prepare_order_payment',{p_order_id:orderId}));
 assert.equal((await ok(service.rpc('prepare_order_payment',{p_order_id:orderId}))).id,attempt.id);
 assert((await staff.client.rpc('staff_update_order',{...change,p_revision:3,p_amount_minor:100})).error?.message.includes('AMOUNT_LOCKED'));
 const payment={p_invoice_id:attempt.invoice_id,p_transaction_id:crypto.randomUUID(),p_amount_minor:125050,p_currency:'KZT',p_status:'paid'};
 assert((await service.rpc('record_verified_payment',{...payment,p_amount_minor:1})).error);
 assert((await staff.client.rpc('record_verified_payment',payment)).error);
 await ok(service.rpc('record_verified_payment',payment));await ok(service.rpc('record_verified_payment',payment));
 assert((await service.rpc('record_verified_payment',{...payment,p_status:'failed'})).error);
 const order=await ok(buyer.client.from('orders').select('payment_status,amount_minor,items').eq('id',orderId).single());assert.equal(order.payment_status,'paid');assert.equal(order.amount_minor,125050);assert.equal(order.items[0].name,'Historical tea');
 assert.equal((await ok(buyer.client.from('payment_attempts').select('id').eq('order_id',orderId))).length,0);
 const events=await ok(staff.client.from('order_events').select('event').eq('order_id',orderId));assert.equal(events.filter(e=>e.event==='payment_verified').length,1);
 assert.equal((await ok(other.client.from('order_events').select('id').eq('order_id',orderId))).length,0);
 console.log('PASS: database permissions, payment validation and idempotency');
 if(process.env.PLAYWRIGHT_MODULE){
  const {chromium}=await import(process.env.PLAYWRIGHT_MODULE);const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
   const base=process.env.TEST_BASE||'http://localhost:3001';const context=await browser.newContext();
   await context.addCookies([...staff.jar].map(([name,value])=>({name,value,url:base})));
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'/staff/orders');await page.getByRole('heading',{name:'Заказы.',exact:true}).waitFor();
   await page.goto(base+'/staff/orders/'+orderId);await page.getByText('Historical tea',{exact:true}).waitFor();
   await page.getByLabel('Статус заказа',{exact:true}).selectOption('completed');await page.getByRole('button',{name:'Сохранить',exact:true}).click();await page.locator('header').getByText('Выполнен',{exact:true}).waitFor();
   await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.screenshot({path:'/tmp/buychai-order-mobile.png',fullPage:true});
   await page.goto(base+'/staff/payments');await page.getByRole('heading',{name:'Платежи.',exact:true}).waitFor();
   await context.clearCookies();await context.addCookies([...buyer.jar].map(([name,value])=>({name,value,url:base})));
   await page.goto(base+'/account?tab=orders');await page.locator('details summary').first().click();await page.getByText('Historical tea',{exact:true}).waitFor();
   await page.getByRole('button',{name:'Повторить заказ ↗'}).click();await page.getByText('Товары из этого заказа сейчас недоступны. Выберите другой чай в каталоге.',{exact:true}).waitFor();
   const product=await ok(service.from('products').select('id,name,retail_weights').eq('published',true).eq('retail',true).limit(1).single());
   const weight=product.retail_weights[0]??null;
   await ok(service.from('orders').update({items:[{product_id:product.id,name:product.name,quantity:2,weight},{product_id:'test-removed',name:'Historical tea',quantity:1,weight:null}]}).eq('id',orderId));
   await page.reload();await page.locator('details summary').first().click();await page.getByRole('button',{name:'Повторить заказ ↗'}).click();
   await page.getByText('Некоторые товары или фасовки больше недоступны. Доступные позиции добавлены в корзину.',{exact:true}).waitFor();
   const cart=await page.evaluate(()=>JSON.parse(localStorage.getItem('buychai-cart-v1')));assert.equal(cart.length,1);assert.equal(cart[0].id,product.id);assert.equal(cart[0].quantity,2);
   assert.deepEqual(errors,[]);console.log('PASS: staff orders/payments UI, status update, mobile layout, customer history and unavailable repeat');
  }finally{await browser.close();}
 }
 await ok(service.from('staff_members').delete().eq('user_id',staff.id));assert.equal((await ok(staff.client.from('orders').select('id').eq('id',orderId))).length,0);
 console.log('PASS: order ownership, staff access/revocation, optimistic concurrency, amount lock, server-only payments, amount matching, payment idempotency, immutable snapshot');
}finally{
 await ok(service.from('payment_attempts').delete().eq('order_id',orderId));await ok(service.from('orders').delete().eq('id',orderId));for(const id of ids)await ok(service.auth.admin.deleteUser(id));
}
