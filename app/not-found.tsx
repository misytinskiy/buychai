import Link from 'next/link';
import InnerHeader from './components/inner-header';
import { getTranslation } from '@/lib/i18n/server';
export default async function NotFound() {
 const {t}=await getTranslation();
 return <><InnerHeader/><main style={{padding:'10vh 4vw',minHeight:'70vh'}}><p>404</p><h1>{t('Страница не найдена.')}</h1><p>{t('Возможно, ссылка изменилась. Вернитесь в каталог или на главную.')}</p><Link href="/catalog">{t('В каталог ↗')}</Link></main></>;
}
