import { Link } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useAudio } from '../../hooks/useAudio.js';

function AppLayout({ children }) {
  const { usuario } = useAuth();
  const { muted, musicaTocando, startMusic, stopMusic, toggleMute } = useAudio();

  function alternarMusica() {
    if (musicaTocando) {
      stopMusic();
    } else {
      startMusic();
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <header className="flex flex-col gap-2 border-b border-zinc-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Link to="/" className="font-bold tracking-wide text-amber-200">
          HTTP QUEST
        </Link>

        <nav className="flex flex-wrap items-center gap-3 text-sm">
          <Link to="/hub" className="hover:text-amber-200">
            Hub
          </Link>
          <Link to="/loja" className="hover:text-amber-200">
            Loja
          </Link>
          <Link to="/inventario" className="hover:text-amber-200">
            Inventario
          </Link>
          <Link to="/salas" className="hover:text-amber-200">
            Salas
          </Link>
          <Link to="/ranking" className="hover:text-amber-200">
            Ranking
          </Link>
          <Link to="/conquistas" className="hover:text-amber-200">
            Conquistas
          </Link>
          <Link to="/configuracoes" className="hover:text-amber-200">
            Configuracoes
          </Link>
          {usuario && usuario.perfil === 'ADMIN_PROFESSOR' ? (
            <>
              <Link to="/admin/usuarios" className="hover:text-amber-200">
                Admin
              </Link>
              <Link to="/admin/itens" className="hover:text-amber-200">
                Itens
              </Link>
              <Link to="/admin/ranks" className="hover:text-amber-200">
                Ranks
              </Link>
            </>
          ) : null}

          <button
            type="button"
            onClick={alternarMusica}
            className="border border-zinc-700 px-2 py-0.5 text-xs hover:border-amber-300 hover:text-amber-200"
          >
            {musicaTocando ? 'Pausar Musica' : 'Musica'}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="border border-zinc-700 px-2 py-0.5 text-xs hover:border-amber-300 hover:text-amber-200"
          >
            {muted ? 'Mudo' : 'Som'}
          </button>
        </nav>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}

export default AppLayout;
