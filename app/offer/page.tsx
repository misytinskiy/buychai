import LegalDocument,{legalMetadata} from '../components/legal/document';
export const generateMetadata=()=>legalMetadata('offer');
export default function Page(){return <LegalDocument kind="offer"/>;}
