import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

async function getUser() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken');

  if (!accessToken) {
    return null;
  }

  try {
    const response = await fetch(`${process.env.APP_URL}/api/auth/me`, {
      headers: {
        Cookie: `accessToken=${accessToken.value}`,
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.user;
  } catch (error) {
    return null;
  }
}

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();

  if (!user) {
    redirect('/login');
  }

  return <>{children}</>;
}
