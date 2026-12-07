import { useEffect } from 'react';
import Inventario from '../../pages/Inventario.jsx';

function ModalInventario({ aberto, aoFechar }) {
  useEffect(() => {
    if (!aberto) {
      return;
    }

    function aoPressionarTecla(evento) {
      if (evento.key === 'Escape') {
        aoFechar();
      }
    }

    window.addEventListener('keydown', aoPressionarTecla);
    return () => window.removeEventListener('keydown', aoPressionarTecla);
  }, [aberto, aoFechar]);

  if (!aberto) {
    return null;
  }

  return (
    <div
      onClick={aoFechar}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
    >
      <div
        onClick={(evento) => evento.stopPropagation()}
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border-2 border-amber-400 bg-slate-950"
      >
        <Inventario modoModal aoFechar={aoFechar} />
      </div>
    </div>
  );
}

export default ModalInventario;
