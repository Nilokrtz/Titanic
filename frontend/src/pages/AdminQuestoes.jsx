import Alerta from "../components/admin/Alerta.jsx";
import MenuAdmin from "../components/admin/MenuAdmin.jsx";
import FilterBar from "../components/admin/FilterBar.jsx";
import QuestoesTable from "../components/admin/QuestoesTable.jsx";
import FormModal from "../components/admin/FormModal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import useQuestoes from "../hooks/useQuestoes.js";
import useOpcoesSalas from "../hooks/useOpcoesSalas.js";
import usePermissaoAdmin from "../hooks/usePermissaoAdmin.js";
import useModal from "../hooks/useModal.js";
import { TOPICOS, camposQuestao, questaoParaFormulario, formularioParaQuestao } from "../data/questaoMapper.js";

function AdminQuestoes() {
  const questoes = useQuestoes();
  const opcoesSalas = useOpcoesSalas();
  const permissao = usePermissaoAdmin();
  const formulario = useModal();
  const exclusao = useModal();

  function abrirFormulario(questao) {
    questoes.limparErroFormulario();
    formulario.abrir(questao);
  }

  function salvarQuestao(valores) {
    let id = null;
    if (formulario.item) {
      id = formulario.item.id;
    }

    questoes.salvar(id, formularioParaQuestao(valores)).then((deuCerto) => {
      if (deuCerto) {
        formulario.fechar();
      }
    });
  }

  function confirmarExclusao() {
    questoes.removerItem(exclusao.item.id).then(() => {
      exclusao.fechar();
    });
  }

  const filtrosDaTela = [
    { nome: "enunciado", tipo: "texto", placeholder: "Buscar pelo enunciado..." },
    { nome: "sala_id", tipo: "select", rotulo: "Todas as salas", opcoes: opcoesSalas },
    { nome: "topico_questao", tipo: "select", rotulo: "Todos os tópicos", opcoes: TOPICOS },
  ];

  if (!permissao.podeVisualizar) {
    return (
      <div className="p-6">
        <Alerta tipo="erro" mensagem="Acesso restrito a professores e monitores." />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6 text-white">
      <MenuAdmin atual="/admin/questoes" />

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-amber-400">Admin - Questões</h1>

        {permissao.podeGerenciar && (
          <button
            type="button"
            onClick={() => abrirFormulario(null)}
            className="border-2 border-amber-400 px-4 py-2 text-xs font-bold text-amber-400 hover:bg-gray-800"
          >
            + Nova questão
          </button>
        )}
      </div>

      <Alerta tipo="erro" mensagem={questoes.erro} aoFechar={questoes.limparErro} />
      <Alerta tipo="sucesso" mensagem={questoes.mensagem} aoFechar={questoes.limparMensagem} />

      <FilterBar
        filtros={filtrosDaTela}
        valores={questoes.filtros}
        aoMudar={questoes.mudarFiltro}
        aoLimpar={questoes.limparFiltros}
      />

      <QuestoesTable
        questoes={questoes.itens}
        pagina={questoes.pagina}
        totalPaginas={questoes.totalPaginas}
        total={questoes.total}
        carregando={questoes.carregando}
        aoMudarPagina={questoes.mudarPagina}
        podeEditar={permissao.podeGerenciar}
        aoEditar={abrirFormulario}
        aoExcluir={exclusao.abrir}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo={formulario.item ? "Editar questão #" + formulario.item.id : "Nova questão"}
        campos={camposQuestao(opcoesSalas)}
        valoresIniciais={questaoParaFormulario(formulario.item)}
        aoSalvar={salvarQuestao}
        aoFechar={formulario.fechar}
        enviando={questoes.salvando}
        erro={questoes.erroFormulario}
      />

      <ConfirmDialog
        aberto={exclusao.aberto}
        titulo="Excluir questão"
        mensagem={exclusao.item ? "Tem certeza que quer excluir a questão #" + exclusao.item.id + "?" : ""}
        textoConfirmar="Excluir"
        perigo
        carregando={questoes.salvando}
        onConfirmar={confirmarExclusao}
        onCancelar={exclusao.fechar}
      />
    </div>
  );
}

export default AdminQuestoes;