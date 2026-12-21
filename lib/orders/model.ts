export const orderStatuses = {new:'Получен',confirmed:'Подтверждён',completed:'Выполнен',cancelled:'Отменён'} as const;
export const paymentStatuses = {not_started:'Оплата не начата',pending:'Ожидает оплаты',paid:'Оплачен',failed:'Ошибка оплаты',cancelled:'Оплата отменена',refunded:'Возвращён'} as const;
export type OrderStatus=keyof typeof orderStatuses;
export type PaymentStatus=keyof typeof paymentStatuses;
export type Order={id:string;number:number;created_at:string;status:OrderStatus;payment_status:PaymentStatus;amount_minor:number|null;currency:string;revision:number;channel:string;user_id:string|null;items:{product_id:string;name:string;slug?:string;quantity:number;weight:number|null;reference_price?:number|null}[];customer:{name?:string;phone?:string;email?:string;delivery:string;city?:string;address?:string;comment?:string;company_name?:string;tax_id?:string}};
export function money(amount:number|null,locale='ru'){return amount===null?null:new Intl.NumberFormat(locale,{style:'currency',currency:'KZT',maximumFractionDigits:2}).format(amount/100);}
export function parseAmount(value:string):number|null|undefined{
 const normalized=value.trim().replace(',','.');if(!normalized)return null;
 if(!/^\d{1,10}(\.\d{1,2})?$/.test(normalized))return undefined;
 const [whole,fraction='']=normalized.split('.');const minor=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 return minor>=1&&minor<=100000000000?minor:undefined;
}
export function nextStatuses(status:OrderStatus):OrderStatus[]{return status==='new'?['new','confirmed','cancelled']:status==='confirmed'?['confirmed','completed','cancelled']:[status];}
