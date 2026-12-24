import TeaFooter from '../_site/tea-footer';
import { getTranslation } from '@/lib/i18n/server';
import TeaJournal from '../_site/tea-journal';
import InnerHeader from '../components/inner-header';
import SmoothScroll from '../components/smooth-scroll';
import s from './journal.module.css';

export async function generateMetadata() {
 const { t } = await getTranslation();
 return { title: t("Журнал — BUYCHAI"), description: t("Истории о чае, простые рецепты и идеи для ежедневных ритуалов.") };
}

export default function Blog() {
 return <SmoothScroll>
  <div className={s.page} id="design-two-top">
   <div className={s.screen}>
    <InnerHeader current="blog"/>
    <main><TeaJournal full/></main>
   </div>
   <TeaFooter/>
  </div>
 </SmoothScroll>;
}
