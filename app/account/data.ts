import 'server-only';
import {supabase} from '../../lib/supabase/server';
import {getTeas} from '../_site/catalog-data';
import type {Tea} from '../_site/teas';
export async function getAccount(){
 const db=await supabase();const {data:{user}}=await db.auth.getUser();
 if(!user)return {db,user:null,profile:null};
 const {data:profile,error}=await db.from('profiles').select('*').eq('id',user.id).single();
 if(error)throw new Error('Не удалось загрузить профиль.');
 return {db,user,profile};
}
export async function getShoppingTeas():Promise<Tea[]>{
 const {db,profile}=await getAccount();if(profile?.account_type!=='b2b')return getTeas();
 const {data,error}=await db.from('products').select('retail,id,slug,name,kind,original_name,region,harvest,description,description_basis,brewing,brewing_basis,note,flavors,image,price,currency,retail_weights,wholesale_weights').eq('published',true).order('sort_order');
 if(error)throw new Error('Не удалось загрузить ассортимент.');
 return data.map(p=>({...p,price:null,currency:null,retail_weights:p.wholesale_weights})) as Tea[];
}
