import { calcularValorVenda } from '../../services/inventarioService.js';

function CardVendaItem({ registro, processando = false, aoVender }) {
  const item = registro.itens;
  const qtd = registro.quantidade ?? 1;
  const isEasterEgg = item?.tipo_efeito === 'EASTER_EGG';
  const valorUnitario = calcularValorVenda(item?.preco_moedas ?? 0);

  let textoBotao = `Vender 1 (+${valorUnitario})`;
  if (isEasterEgg) {
    textoBotao = 'Protegido';
  } else if (processando) {
    textoBotao = 'Vendendo...';
  }

  return (
    <div className="caixa-hud flex flex-col justify-between gap-4 p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 className="fonte-pixel text-xs text-amber-300">{item?.nome}</h2>
          <span className="border border-indigo-400 bg-slate-950 px-2 py-0.5 text-xs">
            Qtd: {qtd}
          </span>
        </div>

        <p className="mt-2 text-xs text-slate-300">
          {item?.descricao || 'Sem descricao.'}
        </p>

        {!isEasterEgg ? (
          <p className="mt-2 text-xs text-emerald-300">
            Reembolso (-10%): <strong>{valorUnitario}</strong> moedas
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={processando || isEasterEgg}
          onClick={() => aoVender(registro, 1)}
          className="botao-pixel flex-1 px-3 py-2 text-xs font-bold"
        >
          {textoBotao}
        </button>

        {qtd > 1 && !isEasterEgg ? (
          <button
            type="button"
            disabled={processando}
            onClick={() => aoVender(registro, qtd)}
            className="border-2 border-amber-400 bg-slate-950 px-3 py-2 text-xs text-amber-300 hover:bg-slate-900"
          >
            Vender todos (+{valorUnitario * qtd})
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default CardVendaItem;
