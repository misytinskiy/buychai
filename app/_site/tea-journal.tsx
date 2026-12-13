import TeaJournalFeature from './tea-journal-feature';
import {getArticles} from '../blog/data';
export default async function TeaJournal({full=false}:{full?:boolean}) {return <TeaJournalFeature full={full} articles={await getArticles()}/>;}
