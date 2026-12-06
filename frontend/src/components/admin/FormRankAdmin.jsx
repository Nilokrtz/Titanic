function FormRankAdmin({
  form,
  editandoId,
  salvando,
  aoMudar,
  aoSalvar,
  aoCancelar,
}) {
  let titulo = 'NOVO RANK';
  if (editandoId) {
    titulo = `EDITANDO RANK #${editandoId}`;
  }

  let textoBotao = 'Criar rank';
  if (salvando) {
    textoBotao = 'Salvando...';
  } else if (editandoId) {
    textoBotao = 'Salvar alteracoes';
  }

  return (
    <form
      onSubmit={aoSalvar}
      className="caixa-hud grid gap-4 p-5 sm:grid-cols-3"
    >
      <div className="sm:col-span-3">
        <h2 className="fonte-pixel text-xs text-amber-300">{titulo}</h2>
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-300">Nome</label>
        <input
          type="text"
          value={form.nome}
          onChange={(e) => aoMudar('nome', e.target.value)}
          placeholder="Ex: Tech Lead"
          className="campo-pixel w-full px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-300">Nivel de Acesso</label>
        <input
          type="number"
          min={1}
          value={form.nivel_acesso}
          onChange={(e) => aoMudar('nivel_acesso', e.target.value)}
          className="campo-pixel w-full px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-slate-300">XP Minimo</label>
        <input
          type="number"
          min={0}
          value={form.xp_minimo}
          onChange={(e) => aoMudar('xp_minimo', e.target.value)}
          className="campo-pixel w-full px-3 py-2 text-sm"
        />
      </div>

      <div className="flex gap-2 sm:col-span-3">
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

export default FormRankAdmin;
