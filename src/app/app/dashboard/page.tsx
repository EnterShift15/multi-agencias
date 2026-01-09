'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  _id: string;
  email: string;
  name: string;
  role: string;
  agencyId?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) throw new Error('Not authenticated');
        return res.json();
      })
      .then((data) => setUser(data.user))
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-slate-600">Cargando...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center font-bold text-white">
            MA
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Multi<span className="text-blue-600">Agencias</span>
          </h1>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          Cerrar Sesión
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Tablero</h2>
          <p className="text-slate-600">Bienvenido, {user.name}</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Información de Usuario</h3>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium text-slate-700">Email:</span>{' '}
              <span className="text-slate-600">{user.email}</span>
            </p>
            <p>
              <span className="font-medium text-slate-700">Rol:</span>{' '}
              <span className="text-slate-600 capitalize">{user.role.replace('_', ' ').toLowerCase()}</span>
            </p>
            {user.agencyId && (
              <p>
                <span className="font-medium text-slate-700">Agency ID:</span>{' '}
                <span className="text-slate-600 font-mono text-xs">{user.agencyId}</span>
              </p>
            )}
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Infraestructura Lista
          </h3>
          <p className="text-blue-700 text-sm">
            La autenticación JWT con MongoDB está funcionando correctamente.
            Ahora puedes conectar el resto de las funcionalidades del sistema.
          </p>
        </div>
      </main>
    </div>
  );
}
