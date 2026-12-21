export const LEGAL_VERSION = '2026-12-15';
export function legalReceipt(form:FormData, offer=false){
 if(form.get('privacy_consent')!=='on'||form.get('legal_version')!==LEGAL_VERSION||(offer&&form.get('offer_acknowledged')!=='on'))return null;
 const locale=form.get('legal_locale');
 if(!['ru','kk','en'].includes(String(locale)))return null;
 return {version:LEGAL_VERSION,locale:String(locale),privacy_consent:true,offer_acknowledged:offer};
}
