import PaginatedDataTable from "../PaginatedDataTable.jsx";
import TopicoBadge from "../badges/TopicoBadge.jsx";
import BotoesAcao from "./BotoesAcao.jsx";

function encurtar(texto) {
  if (texto.length > 60) {
    return texto.slice(0, 60) + "...";
  }

  return texto;
}

function QuestoesTable(props) {
  const colunas = [
    { chave: "id", titulo: "ID" },
    {
      chave: "sala",
      titulo: "Sala",
      render: (questao) => (questao.salas_desafio ? questao.salas_desafio.numero_sala : "-"),
    },
    {
      chave: "topico",
      titulo: "Tópico",
      render: (questao) => <TopicoBadge topico={questao.topico_atributo} />,
    },
    {
      chave: "enunciado",
      titulo: "Enunciado",
      render: (questao) => encurtar(questao.enunciado),
    },
    { chave: "resposta_correta", titulo: "Resposta" },
  ];

  if (props.podeEditar) {
    colunas.push({
      chave: "acoes",
      titulo: "Ações",
      render: (questao) => (
        <BotoesAcao
          aoEditar={() => props.aoEditar(questao)}
          aoExcluir={() => props.aoExcluir(questao)}
        />
      ),
    });
  }

  return (
    <PaginatedDataTable
      colunas={colunas}
      dados={props.questoes}
      pagina={props.pagina}
      totalPaginas={props.totalPaginas}
      total={props.total}
      carregando={props.carregando}
      mensagemVazia="Nenhuma questão encontrada."
      aoMudarPagina={props.aoMudarPagina}
    />
  );
}

export default QuestoesTable;