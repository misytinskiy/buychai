import TeaJournal from '../_site/tea-journal';
import TeaFooter from '../_site/tea-footer';
import InnerHeader from '../components/inner-header';
import SmoothScroll from '../components/smooth-scroll';
import s from './article.module.css';
export const metadata={title:'Журнал — BUYCHAI',description:'Истории о чае, простые рецепты и идеи для ежедневных ритуалов.'};
export default function Blog(){return <SmoothScroll><div className={s.page} id="design-two-top"><InnerHeader current="blog"/><main><TeaJournal full/></main><TeaFooter/></div></SmoothScroll>;}
