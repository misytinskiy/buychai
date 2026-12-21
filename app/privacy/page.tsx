import LegalDocument,{legalMetadata} from '../components/legal/document';
export const generateMetadata=()=>legalMetadata('privacy');
export default function Page(){return <LegalDocument kind="privacy"/>;}
