'use client';
import { createContext, useContext, useEffect, useMemo, useTransition, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { translator, type Locale } from './core';
const LanguageContext = createContext<Locale>('ru');
export function LanguageProvider({locale,children}:{locale:Locale;children:ReactNode}) {
 const pathname=usePathname();
 const active=pathname.startsWith('/staff')?'ru':locale;
 useEffect(()=>{document.documentElement.lang=active;},[active]);
 return <LanguageContext.Provider value={active}>{children}</LanguageContext.Provider>;
}
export function useTranslation(){
 const locale=useContext(LanguageContext);
 return useMemo(()=>({locale,t:translator(locale)}),[locale]);
}
export default function LanguageSwitcher(){
 const {locale}=useTranslation();
 const router=useRouter();
 const [pending,startTransition]=useTransition();
 return <div className="language-switcher" role="group" aria-label="Русский / Қазақша / English">
 {(['ru','kk','en'] as const).map(value=><button type="button" key={value} lang={value} disabled={pending} aria-label={{ru:'Русский',kk:'Қазақша',en:'English'}[value]} aria-pressed={locale===value} onClick={()=>{
 if(value===locale)return;
 document.cookie=`buychai-language=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol==='https:'?'; Secure':''}`;
 // Refresh the RSC tree while preserving cart, filters and unfinished client forms.
 startTransition(()=>router.refresh());
 }}>{value==='kk'?'KZ':value.toUpperCase()}</button>)}
 </div>;
}
