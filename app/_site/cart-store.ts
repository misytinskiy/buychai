'use client';
import { useMemo, useSyncExternalStore } from 'react';
export type CartItem = { id: string; weight: number | null; quantity: number };
const key = 'buychai-cart-v1';
let memory = '[]';
function snapshot() { try { return localStorage.getItem(key) ?? memory; } catch { return memory; } }
function subscribe(callback: () => void) {
 window.addEventListener('storage', callback); window.addEventListener('buychai-cart', callback);
 return () => { window.removeEventListener('storage', callback); window.removeEventListener('buychai-cart', callback); };
}
export function parseCart(raw: string): CartItem[] {
 try { const list: unknown = JSON.parse(raw); if (!Array.isArray(list)) return [];
 return list.slice(0,100).filter((x): x is CartItem => !!x && typeof x.id === 'string' && x.id.length < 100 && (x.weight === null || Number.isInteger(x.weight) && x.weight > 0) && Number.isInteger(x.quantity) && x.quantity > 0 && x.quantity <= 99);
 } catch { return []; }
}
function save(items: CartItem[]) { memory=JSON.stringify(items); try {localStorage.setItem(key,memory);} catch {} window.dispatchEvent(new Event('buychai-cart')); }
export function addToCart(item: CartItem) {
 const items=parseCart(snapshot()); const existing=items.find(x=>x.id===item.id && x.weight===item.weight);
 if(existing) existing.quantity=Math.min(99,existing.quantity+item.quantity); else if(items.length<100)items.push(item);
 save(items);
}
export function setCartQuantity(item: CartItem, quantity: number) { save(parseCart(snapshot()).flatMap(x=>x.id===item.id && x.weight===item.weight ? quantity>0 ? [{...x,quantity:Math.min(99,quantity)}] : [] : [x])); }
export function setCartWeight(item:CartItem,weight:number|null){
 const items=parseCart(snapshot()).filter(x=>!(x.id===item.id&&x.weight===item.weight));
 const existing=items.find(x=>x.id===item.id&&x.weight===weight);
 if(existing)existing.quantity=Math.min(99,existing.quantity+item.quantity);else items.push({...item,weight});
 save(items);
}
export function removePurchased(purchased: CartItem[]) {
 save(parseCart(snapshot()).flatMap(x=>{const sent=purchased.find(p=>p.id===x.id && p.weight===x.weight);const quantity=x.quantity-(sent?.quantity??0);return quantity>0?[{...x,quantity}]:[];}));
}
export function useCart() {
 const raw=useSyncExternalStore(subscribe,snapshot,()=> '[]');
 const ready=useSyncExternalStore(subscribe,()=>true,()=>false);
 const items=useMemo(()=>parseCart(raw),[raw]);
 return {items,ready,count:items.reduce((sum,x)=>sum+x.quantity,0)};
}
