function CardItemLoja({
  item,
  moedas = 0,
  maoCheia = false,
  processando = false,
  aoComprar,
}) {
  const isEasterEgg = item.tipo_efeito === 'EASTER_EGG';
  const semSaldo = moedas < item.preco_moedas;
  const bloqueado = isEasterEgg || maoCheia || semSaldo;

  let textoBotao = 'Comprar';
  if (processando) {
    textoBotao = 'Processando...';
  } else if (isEasterEgg) {
    textoBotao = 'Item Secreto';
  } else if (maoCheia) {
    textoBotao = 'Inventario cheio (2/2)';
  } else if (semSaldo) {
    textoBotao = 'Saldo Insuficiente';
  }

  let classeBotao = 'botao-pixel w-full px-3 py-2 text-xs font-bold';
  if (bloqueado) {
    classeBotao =
      'w-full border-2 border-slate-600 bg-slate-900 px-3 py-2 text-xs text-slate-300';
  }

  return (
    <div className="caixa-hud flex flex-col justify-between gap-4 p-4">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h2 className="fonte-pixel text-xs text-amber-300">{item.nome}</h2>
          <span className="border border-indigo-400 bg-slate-950 px-2 py-0.5 text-xs text-indigo-200">
            {item.tipo_efeito}
          </span>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          {item.descricao || 'Sem descricao.'}
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span>Efeito: {item.valor_efeito ?? 0}</span>
          <span className="font-bold text-amber-400">
            {item.preco_moedas} moedas
          </span>
        </div>

        <button
          type="button"
          disabled={processando}
          onClick={() => aoComprar(item)}
          className={classeBotao}
        >
          {textoBotao}
        </button>
      </div>
    </div>
  );
}

export default CardItemLoja;
