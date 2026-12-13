import 'server-only';
import { cookies } from 'next/headers';
import { cache, type ReactNode } from 'react';
import { isLocale, translator } from './core';
import { LanguageProvider } from './client';
export const getLocale=cache(async()=>{const value=(await cookies()).get('buychai-language')?.value;return isLocale(value)?value:'ru';});
export async function getTranslation(){const locale=await getLocale();return {locale,t:translator(locale)};}
export async function LocalizedApp({children}:{children:ReactNode}){return <LanguageProvider locale={await getLocale()}>{children}</LanguageProvider>;}
