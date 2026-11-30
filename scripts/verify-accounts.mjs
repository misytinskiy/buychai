import {createClient} from '@supabase/supabase-js';
import assert from 'node:assert/strict';
process.loadEnvFile('.env.local');
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const admin=createClient(url,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const users=[],orders=[];
const publicClient=()=>createClient(url,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const password=`Aa9!${crypto.randomUUID()}`;
try{
 for(const type of ['b2c','b2b']){
  const email=`test-${crypto.randomUUID()}@example.invalid`;
  const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name:'Account integration test',account_type:type,company_name:type==='b2b'?'Test company':'',tax_id:type==='b2b'?'TEST-ONLY':''}});
  assert.equal(error,null);users.push(data.user.id);
  const client=publicClient();assert.equal((await client.auth.signInWithPassword({email,password})).error,null);
  const profile=await client.from('profiles').select('*').single();assert.equal(profile.data.account_type,type);
  assert.equal((await client.from('profiles').update({city:'Test city'}).eq('id',data.user.id)).error,null);
  const products=await client.from('products').select('id,retail,retail_weights,wholesale_weights');assert.equal(products.error,null);
  assert.equal(products.data.length,type==='b2b'?76:61);
  const p=products.data.find(p=>type==='b2b'?!p.retail:p.retail);const weights=type==='b2b'?p.wholesale_weights:p.retail_weights;
  const request_id=crypto.randomUUID();orders.push(request_id);
  const args={request_id,owner_id:data.user.id,customer_data:{name:'Integration test',phone:'00000000000',delivery:'pickup'},cart_items:[{id:p.id,quantity:1,weight:weights[0]??null}]};
  const first=await admin.rpc('submit_order',args);assert.equal(first.error,null);
  assert.deepEqual((await admin.rpc('submit_order',args)).data,first.data);
  const own=await client.from('orders').select('*');assert.equal(own.data.length,1);assert.equal(own.data[0].channel,type);
  assert.ok((await client.from('orders').update({status:'completed'}).eq('id',request_id)).error);
  assert.ok((await client.rpc('submit_order',args)).error);
  if(type==='b2b'){
   assert.equal((await client.from('profiles').select('id').eq('id',users[0])).data.length,0);
   assert.equal((await client.from('orders').select('id').eq('id',orders[0])).data.length,0);
   const spoof=await admin.rpc('submit_order',{...args,request_id:orders[0]});assert.ok(spoof.error);
  }
  const changed=`Bb8!${crypto.randomUUID()}`;assert.equal((await client.auth.updateUser({password:changed})).error,null);
  await client.auth.signOut();assert.equal((await client.auth.signInWithPassword({email,password:changed})).error,null);
  const link=await admin.auth.admin.generateLink({type:'recovery',email});assert.equal(link.error,null);
  const recovery=publicClient();assert.equal((await recovery.auth.verifyOtp({token_hash:link.data.properties.hashed_token,type:'recovery'})).error,null);
  console.log(`${type}: login, profile, catalog, order ownership, idempotency, password and recovery OK`);
 }
 const anon=publicClient();assert.ok((await anon.from('orders').select('id')).error);assert.ok((await anon.from('profiles').select('id')).error);
 const settings=await fetch(`${url}/auth/v1/settings`,{headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}}).then(r=>r.json());
 console.log('Auth settings:',JSON.stringify({signupDisabled:settings.disable_signup,emailEnabled:settings.external?.email,autoConfirm:settings.mailer_autoconfirm}));
}finally{
 for(const id of orders){const {error}=await admin.from('orders').delete().eq('id',id);if(error)console.error('Test order cleanup failed');}
 for(const id of users){const {error}=await admin.auth.admin.deleteUser(id);if(error)console.error('Test user cleanup failed');}
 console.log('Temporary test records removed.');
}
