import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import FilesClient from './FilesClient';

export default async function FilesPage() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  if (!session.permissions.includes('files')) {
    redirect('/');
  }

  return <FilesClient session={session} />;
}
