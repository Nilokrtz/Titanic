import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useAudio } from '../hooks/useAudio.js';
import ModalInventario from '../components/inventario/ModalInventario.jsx';
import MenuEngrenagem from '../components/MenuEngrenagem.jsx';

function AppLayout({ children }) {
  const { stopMusic, trocarMusica, playSfx } = useAudio();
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

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <MenuEngrenagem onAbrirInventario={() => setInventarioAberto(true)} />

      <main className="flex-1">{children}</main>

      <ModalInventario
        aberto={inventarioAberto}
        aoFechar={() => setInventarioAberto(false)}
      />
    </div>
  );
}

export default AppLayout;