function FormItemAdmin({
  form,
  editandoId,
  salvando,
  aoMudar,
  aoSalvar,
  aoCancelar,
}) {
  let titulo = 'NOVO ITEM';
  if (editandoId) {
    titulo = `EDITANDO ITEM #${editandoId}`;
  }

  let textoBotao = 'Criar item';
  if (salvando) {
    textoBotao = 'Salvando...';
  } else if (editandoId) {
    textoBotao = 'Salvar alteracoes';
  }

  return (
    <form
      onSubmit={aoSalvar}
      className="caixa-hud grid gap-4 p-5 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <h2 className="fonte-pixel text-xs text-amber-300">{titulo}</h2>
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-300">Nome</label>
        <input
          type="text"
          value={form.nome}
          onChange={(e) => aoMudar('nome', e.target.value)}
          placeholder="Ex: Pocao de Vida"
          className="campo-pixel w-full px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-300">Tipo de efeito</label>
        <input
          type="text"
          value={form.tipo_efeito}
          onChange={(e) => aoMudar('tipo_efeito', e.target.value)}
          placeholder="CURA, PULO, ELIMINAR_DUAS, DICA..."
          className="campo-pixel w-full px-3 py-2 text-sm"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="mb-1 block text-xs text-slate-300">Descricao</label>
        <input
          type="text"
          value={form.descricao}
          onChange={(e) => aoMudar('descricao', e.target.value)}
          placeholder="Descricao do efeito"
          className="campo-pixel w-full px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-300">Valor do efeito</label>
        <input
          type="number"
          min={0}
          value={form.valor_efeito}
          onChange={(e) => aoMudar('valor_efeito', e.target.value)}
          className="campo-pixel w-full px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-300">Preco em moedas</label>
        <input
          type="number"
          min={0}
          value={form.preco_moedas}
          onChange={(e) => aoMudar('preco_moedas', e.target.value)}
          className="campo-pixel w-full px-3 py-2 text-sm"
        />
      </div>

      <div className="flex gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={salvando}
          className="botao-pixel px-4 py-2 text-xs font-bold"
        >
          {textoBotao}
        </button>

        {editandoId ? (
          <button
            type="button"
            onClick={aoCancelar}
            className="border-2 border-indigo-500 bg-slate-950 px-4 py-2 text-xs"
          >
            Cancelar edicao
          </button>
        ) : null}
      </div>
    </form>
  );
}

export default FormItemAdmin;
