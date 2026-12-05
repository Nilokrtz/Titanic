function ConfirmDialog({
  aberto,
  titulo = 'Confirmar ação',
  mensagem = 'Tem certeza que deseja continuar?',
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  carregando = false,
  perigo = false,
  onConfirmar,
  onCancelar,
}) {
  if (!aberto) {
    return null;
  }

  let classeBotaoConfirmar = 'botao-pixel px-4 py-2 text-xs font-bold';
  if (perigo) {
    classeBotaoConfirmar =
      'border-2 border-red-500 bg-red-800 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50';
  }

  let textoDoBotao = textoConfirmar;
  if (carregando) {
    textoDoBotao = 'Aguarde...';
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="caixa-hud borda-dourada w-full max-w-md p-6 text-white">
        <h2 className="fonte-pixel text-sm text-amber-400">{titulo}</h2>
        <p className="mt-4 text-sm leading-relaxed text-slate-200">
          {mensagem}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={carregando}
            onClick={onCancelar}
            className="border-2 border-indigo-500 bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:border-amber-400 disabled:opacity-50"
          >
            {textoCancelar}
          </button>

          <button
            type="button"
            disabled={carregando}
            onClick={onConfirmar}
            className={classeBotaoConfirmar}
          >
            {textoDoBotao}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;