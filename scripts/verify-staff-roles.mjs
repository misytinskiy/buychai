import {createClient} from '@supabase/supabase-js';
import assert from 'node:assert/strict';
process.loadEnvFile('.env.local');
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const service=createClient(url,process.env.SUPABASE_SECRET_KEY);
const ids=[];
const password=`Test-${crypto.randomUUID()}!`;
async function account(tag){const email=`staff-role-${tag}-${Date.now()}@example.com`;const {data,error}=await service.auth.admin.createUser({email,password,email_confirm:true});if(error)throw error;ids.push(data.user.id);const client=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);const login=await client.auth.signInWithPassword({email,password});if(login.error)throw login.error;return {id:data.user.id,email,client};}
try{
 const admin=await account('admin'),employee=await account('employee');
 const grant=await service.from('staff_members').insert({user_id:admin.id,role:'admin'});if(grant.error)throw grant.error;
 assert((await employee.client.rpc('staff_team')).error);
 assert((await employee.client.rpc('manage_staff',{p_email:employee.email,p_role:'admin'})).error);
 assert(!(await admin.client.rpc('manage_staff',{p_email:employee.email,p_role:'employee'})).error);
 assert((await employee.client.rpc('staff_team')).error);
 assert((await employee.client.from('staff_members').update({role:'admin'}).eq('user_id',employee.id)).error);
 assert((await admin.client.rpc('manage_staff',{p_email:admin.email,p_role:'employee'})).error);
 assert(!(await admin.client.rpc('manage_staff',{p_email:employee.email,p_role:'admin'})).error);
 assert(!(await employee.client.rpc('staff_team')).error);
 assert(!(await admin.client.rpc('manage_staff',{p_email:employee.email,p_role:'employee',p_remove:true})).error);
 assert((await employee.client.rpc('staff_team')).error);
 assert((await employee.client.rpc('manage_staff',{p_email:employee.email,p_role:'admin'})).error);
 console.log('PASS: customer/employee restrictions, promotion, self-protection, immediate revocation');
}finally{for(const id of ids){const {error}=await service.auth.admin.deleteUser(id);if(error)throw error;}}
