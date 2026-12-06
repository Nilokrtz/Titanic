import NpcDialogueBox from '../NpcDialogueBox.jsx';
import { FALAS_VENDEDOR } from './falasVendedor.js';

const BORDA_POR_TOM = {
  neutro: 'border-2 border-transparent',
  sucesso: 'border-2 border-emerald-500',
  erro: 'border-2 border-red-500',
  alerta: 'border-2 border-amber-400',
};

function NpcVendedor({ fala, tom = 'neutro' }) {
  const classeBorda = BORDA_POR_TOM[tom] || BORDA_POR_TOM.neutro;

  return (
    <div className={classeBorda}>
      <NpcDialogueBox
        nomeNpc="Mercador"
        cargoNpc="Vendedor da Loja"
        texto={fala || FALAS_VENDEDOR.boasVindas}
      />
    </div>
  );
}

export default NpcVendedor;