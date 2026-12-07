import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useAudio } from '../hooks/useAudio.js';
import ModalInventario from '../components/inventario/ModalInventario.jsx';

function AppLayout({ children }) {
  const { usuario } = useAuth();
  const {
    muted,
    musicaTocando,
    startMusic,
    stopMusic,
    trocarMusica,
    playSfx,
    toggleMute,
  } = useAudio();
  const location = useLocation();
  const [inventarioAberto, setInventarioAberto] = useState(false);

  useEffect(() => {
    const rota = location.pathname;
    if (rota.startsWith('/salas')) {
      trocarMusica('batalha');
    } else if (rota === '/cassino') {
      trocarMusica('cassino');
    } else if (rota === '/derrota') {
      stopMusic();
      playSfx('morte');
    } else {
      trocarMusica('padrao');
    }
  }, [location.pathname, trocarMusica, stopMusic, playSfx]);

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
          <button
            type="button"
            onClick={() => setInventarioAberto(true)}
            className="hover:text-amber-200"
          >
            Inventario
          </button>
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

      <ModalInventario
        aberto={inventarioAberto}
        aoFechar={() => setInventarioAberto(false)}
      />
    </div>
  );
}

export default AppLayout;
