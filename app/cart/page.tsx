import { redirect } from 'next/navigation';

export default function CartPage() {
  redirect('/catalog?cart=open');
}
