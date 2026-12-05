function PaginatedDataTable({
  colunas = [],
  dados = [],
  pagina = 1,
  totalPaginas = 1,
  total = 0,
  carregando = false,
  mensagemVazia = 'Nenhum registro encontrado.',
  aoMudarPagina,
  linhaDestaque,
}) {
  let totalDePaginas = totalPaginas;
  if (totalDePaginas < 1) {
    totalDePaginas = 1;
  }

  function voltarPagina() {
    if (aoMudarPagina) {
      aoMudarPagina(pagina - 1);
    }
  }

  function avancarPagina() {
    if (aoMudarPagina) {
      aoMudarPagina(pagina + 1);
    }
  }

  let conteudoTabela = null;

  if (carregando) {
    conteudoTabela = (
      <tr>
        <td
          colSpan={colunas.length}
          className="px-4 py-8 text-center text-sm text-slate-400"
        >
          Carregando dados...
        </td>
      </tr>
    );
  } else if (dados.length === 0) {
    conteudoTabela = (
      <tr>
        <td
          colSpan={colunas.length}
          className="px-4 py-8 text-center text-sm text-slate-400"
        >
          {mensagemVazia}
        </td>
      </tr>
    );
  } else {
    conteudoTabela = dados.map(function (item, indice) {
      let destacada = false;
      if (linhaDestaque) {
        destacada = linhaDestaque(item);
      }

      let classeLinha = 'border-b border-indigo-500/30 hover:bg-indigo-500/15';
      if (destacada) {
        classeLinha = 'border-b border-indigo-500/40 bg-amber-400/15';
      }

      let chaveLinha = indice;
      if (item.id) {
        chaveLinha = item.id;
      }

      return (
        <tr key={chaveLinha} className={classeLinha}>
          {colunas.map(function (col) {
            let valorCelula = item[col.chave];
            if (col.render) {
              valorCelula = col.render(item);
            }

            return (
              <td key={col.chave} className="px-4 py-3 align-middle">
                {valorCelula}
              </td>
            );
          })}
        </tr>
      );
    });
  }

  return (
    <div className="caixa-hud overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm text-white">
          <thead>
            <tr className="border-b-2 border-indigo-500 bg-slate-950 text-xs uppercase text-amber-400">
              {colunas.map(function (col) {
                return (
                  <th key={col.chave} className="px-4 py-3 font-semibold">
                    {col.titulo}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>{conteudoTabela}</tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-indigo-500 bg-slate-950 px-4 py-3 text-xs text-slate-400">
        <span>
          Total: <strong className="text-white">{total}</strong> registro(s)
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={carregando || pagina <= 1}
            onClick={voltarPagina}
            className="border-2 border-indigo-500 bg-slate-900 px-3 py-1.5 text-white hover:border-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Anterior
          </button>

          <span className="px-2 text-white">
            Página {pagina} de {totalDePaginas}
          </span>

          <button
            type="button"
            disabled={carregando || pagina >= totalDePaginas}
            onClick={avancarPagina}
            className="border-2 border-indigo-500 bg-slate-900 px-3 py-1.5 text-white hover:border-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaginatedDataTable;