import SiteHeader from './site-header';

export default function InnerHeader({ current }: { current?: 'catalog' | 'blog' | 'contacts' }) {
 return <SiteHeader inner current={current} />;
}
