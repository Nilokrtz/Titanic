import PaginatedDataTable from "../PaginatedDataTable.jsx";
import TopicoBadge from "../badges/TopicoBadge.jsx";
import BotoesAcao from "./BotoesAcao.jsx";

function SalasTable(props) {
  const colunas = [
    { chave: "numero_sala", titulo: "Nº" },
    { chave: "nome", titulo: "Nome" },
    { chave: "chefe_nome", titulo: "Boss" },
    {
      chave: "materia_foco",
      titulo: "Matéria",
      render: (sala) => (sala.materia_foco ? <TopicoBadge topico={sala.materia_foco} /> : "-"),
    },
    { chave: "xp_recompensa", titulo: "XP" },
    { chave: "moedas_recompensa", titulo: "Moedas" },
    { chave: "dano_base_erro", titulo: "Dano" },
    {
      chave: "boss_final",
      titulo: "Boss final",
      render: (sala) => (sala.boss_final ? "Sim" : "Não"),
    },
  ];

  if (props.podeEditar) {
    colunas.push({
      chave: "acoes",
      titulo: "Ações",
      render: (sala) => (
        <BotoesAcao
          aoEditar={() => props.aoEditar(sala)}
          aoExcluir={() => props.aoExcluir(sala)}
        />
      ),
    });
  }

  return (
    <PaginatedDataTable
      colunas={colunas}
      dados={props.salas}
      pagina={props.pagina}
      totalPaginas={props.totalPaginas}
      total={props.total}
      carregando={props.carregando}
      mensagemVazia="Nenhuma sala encontrada."
      aoMudarPagina={props.aoMudarPagina}
    />
  );
}

export default SalasTable;