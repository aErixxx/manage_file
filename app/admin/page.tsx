import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import AdminClient from './AdminClient';


export default async function AdminPage() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  // Allow access based on 'admin' permission, not just role
  if (!session.permissions.includes('admin')) {
    redirect('/');
  }

  return <AdminClient session={session} />;
}