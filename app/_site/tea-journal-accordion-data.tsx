import Accordion from './tea-journal-accordion';
import {getArticles} from '../blog/data';
export default async function JournalAccordion(){return <Accordion articles={await getArticles()}/>;}
