import { requireStaff } from '../../data';
import CreateStory from '../create-story';
export default async function NewArticle() { await requireStaff(); return <CreateStory />; }
