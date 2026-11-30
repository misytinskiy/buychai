import Link from 'next/link';
import CartLink from '../_site/cart-link';
import s from './style.module.css';
export const metadata={title:'Личный кабинет — BUYCHAI',robots:{index:false,follow:false}};
export default function Layout({children}:{children:React.ReactNode}){return <div className={s.page}><header className={s.header}><Link className={s.logo} href="/">buychai</Link><Link href="/catalog">Каталог</Link><CartLink/></header>{children}</div>;}
