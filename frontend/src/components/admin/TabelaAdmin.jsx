import { useState } from 'react';

function TabelaAdmin({
  titulo,
  colunas,
  linhas,
  carregando,
  porPagina,
  onEditar,
  onApagar,
}) {
  const [busca, setBusca] = useState('');
  const [pagina, setPagina] = useState(1);

  const tamanho = porPagina || 5;

  const filtradas = linhas.filter((linha) => {
    if (!busca) {
      return true;
    }

    return colunas.some((coluna) => {
      const valor = linha[coluna.campo];
      return String(valor || '')
        .toLowerCase()
        .includes(busca.toLowerCase());
    });
  });

  const totalPaginas = Math.ceil(filtradas.length / tamanho) || 1;
  const paginaAtual = pagina > totalPaginas ? totalPaginas : pagina;
  const inicio = (paginaAtual - 1) * tamanho;
  const visiveis = filtradas.slice(inicio, inicio + tamanho);

  function buscar(valor) {
    setBusca(valor);
    setPagina(1);
  }

  return (
    <div className="caixa-hud flex flex-col gap-4 px-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm text-[#e8b964]">{titulo}</h2>

        <input
          type="text"
          value={busca}
          placeholder="BUSCAR"
          onChange={(e) => buscar(e.target.value)}
          className="campo-pixel px-3 py-2 text-[10px]"
        />
      </div>

      {carregando ? (
        <p className="text-[10px] text-[#b8b0cc]">CARREGANDO...</p>
      ) : null}

      {!carregando && filtradas.length === 0 ? (
        <p className="text-[10px] text-[#6b6378]">NENHUM REGISTRO</p>
      ) : null}

      {visiveis.map((linha) => (
        <div
          key={linha.id}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[#6d5fa3] py-3 text-[10px]"
        >
          {colunas.map((coluna) => (
            <span key={coluna.campo} className={coluna.cor || 'text-[#f5f0e6]'}>
              {linha[coluna.campo]}
              {coluna.sufixo || ''}
            </span>
          ))}

          <span className="flex gap-3">
            {onEditar ? (
              <button
                onClick={() => onEditar(linha)}
                className="text-[#e8b964] hover:underline"
              >
                EDITAR
              </button>
            ) : null}

            {onApagar ? (
              <button
                onClick={() => onApagar(linha.id)}
                className="text-[#e5484d] hover:underline"
              >
                APAGAR
              </button>
            ) : null}
          </span>
        </div>
      ))}

      {totalPaginas > 1 ? (
        <div className="flex items-center justify-between text-[10px] text-[#b8b0cc]">
          <button
            disabled={paginaAtual === 1}
            onClick={() => setPagina(paginaAtual - 1)}
            className="border-[3px] border-[#6d5fa3] px-3 py-2 disabled:opacity-40"
          >
            ANTERIOR
          </button>

          <span>
            {paginaAtual} / {totalPaginas}
          </span>

          <button
            disabled={paginaAtual === totalPaginas}
            onClick={() => setPagina(paginaAtual + 1)}
            className="border-[3px] border-[#6d5fa3] px-3 py-2 disabled:opacity-40"
          >
            PROXIMA
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default TabelaAdmin;
