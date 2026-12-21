import { requireAdmin } from '../data';
import Team from './team';
export default async function TeamPage(){
 const {db,user}=await requireAdmin();
 const {data,error}=await db.rpc('staff_team');
 if(error) throw new Error('Не удалось загрузить команду.');
 return <Team members={data??[]} ownId={user.id}/>;
}
