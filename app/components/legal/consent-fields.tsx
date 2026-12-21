'use client';
import Link from 'next/link';
import {useTranslation} from '@/lib/i18n/client';
import {LEGAL_VERSION} from '@/lib/legal/version';
import s from './consent-fields.module.css';
export default function ConsentFields({offer=false,disabled=false}:{offer?:boolean;disabled?:boolean}){
 const {t,locale}=useTranslation();
 return <div className={s.fields}><input type="hidden" name="legal_version" value={LEGAL_VERSION}/><input type="hidden" name="legal_locale" value={locale}/><label className={s.check}><input type="checkbox" name="privacy_consent" required disabled={disabled}/><span>{t('Даю согласие на обработку персональных данных.')}{' '}<Link href="/consent" target="_blank" rel="noopener noreferrer">{t('Текст согласия')}</Link>{' · '}<Link href="/privacy" target="_blank" rel="noopener noreferrer">{t('Политика конфиденциальности')}</Link></span></label>{offer&&<label className={s.check}><input type="checkbox" name="offer_acknowledged" required disabled={disabled}/><span>{t('Ознакомлен с условиями заказа, доставки и возврата.')}{' '}<Link href="/offer" target="_blank" rel="noopener noreferrer">{t('Публичная оферта')}</Link></span></label>}</div>;
}
