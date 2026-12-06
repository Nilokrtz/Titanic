import PaginatedDataTable from "../PaginatedDataTable.jsx";
import StatusBadge from "../badges/StatusBadge.jsx";
import BotoesAcao from "./BotoesAcao.jsx";
import { nomeDaSala, nomeDoPersonagem, formatarData } from "../../data/tentativaMapper.js";

function TentativasTable(props) {
  const colunas = [
    { chave: "id", titulo: "ID" },
    { chave: "sala", titulo: "Sala", render: (tentativa) => nomeDaSala(tentativa) },
    { chave: "personagem", titulo: "Personagem", render: (tentativa) => nomeDoPersonagem(tentativa) },
    { chave: "status", titulo: "Status", render: (tentativa) => <StatusBadge status={tentativa.status} /> },
    { chave: "vida_restante", titulo: "Vida" },
    { chave: "acertos", titulo: "Acertos" },
    { chave: "erros", titulo: "Erros" },
    { chave: "iniciado_em", titulo: "Começou", render: (tentativa) => formatarData(tentativa.iniciado_em) },
    {
      chave: "acoes",
      titulo: "Ações",
      render: (tentativa) => {
        if (props.podeEditar) {
          return (
            <BotoesAcao
              aoVer={() => props.aoVer(tentativa)}
              aoEditar={() => props.aoEditar(tentativa)}
              aoExcluir={() => props.aoExcluir(tentativa)}
            />
          );
        }

        return <BotoesAcao aoVer={() => props.aoVer(tentativa)} />;
      },
    },
  ];

  return (
    <PaginatedDataTable
      colunas={colunas}
      dados={props.tentativas}
      pagina={props.pagina}
      totalPaginas={props.totalPaginas}
      total={props.total}
      carregando={props.carregando}
      mensagemVazia="Nenhuma tentativa encontrada."
      aoMudarPagina={props.aoMudarPagina}
      linhaDestaque={(tentativa) => tentativa.id === props.idSelecionado}
    />
  );
}

export default TentativasTable;