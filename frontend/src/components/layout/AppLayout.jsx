import { Link } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';

function AppLayout({ children }) {
  const { usuario } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <header className="flex flex-col gap-2 border-b border-zinc-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link to="/" className="font-bold tracking-wide text-amber-200">
          HTTP QUEST
        </Link>

        <nav className="flex flex-wrap gap-3 text-sm">
          <Link to="/salas" className="hover:text-amber-200">
            Salas
          </Link>
          <Link to="/configuracoes" className="hover:text-amber-200">
            Configuracoes
          </Link>
          {usuario && usuario.perfil === 'ADMIN_PROFESSOR' ? (
            <Link to="/admin/usuarios" className="hover:text-amber-200">
              Admin
            </Link>
          ) : null}
        </nav>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}

export default AppLayout;
