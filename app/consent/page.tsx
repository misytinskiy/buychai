import LegalDocument,{legalMetadata} from '../components/legal/document';
export const generateMetadata=()=>legalMetadata('consent');
export default function Page(){return <LegalDocument kind="consent"/>;}
