import Alerta from "../components/admin/Alerta.jsx";
import MenuAdmin from "../components/admin/MenuAdmin.jsx";
import FilterBar from "../components/admin/FilterBar.jsx";
import TentativasTable from "../components/admin/TentativasTable.jsx";
import TentativaDetailCard from "../components/admin/TentativaDetailCard.jsx";
import FormModal from "../components/admin/FormModal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import useTentativas from "../hooks/useTentativas.js";
import useOpcoesSalas from "../hooks/useOpcoesSalas.js";
import usePermissaoAdmin from "../hooks/usePermissaoAdmin.js";
import useModal from "../hooks/useModal.js";
import {
  STATUS_TENTATIVA,
  tentativaParaDetalhe,
  camposTentativa,
  tentativaParaFormulario,
  formularioParaTentativa,
} from "../data/tentativaMapper.js";

function AdminTentativas() {
  const tentativas = useTentativas();
  const opcoesSalas = useOpcoesSalas();
  const permissao = usePermissaoAdmin();
  const detalhe = useModal();
  const formulario = useModal();
  const exclusao = useModal();

  function abrirFormulario(tentativa) {
    tentativas.limparErroFormulario();
    detalhe.fechar();
    formulario.abrir(tentativa);
  }

  function salvarTentativa(valores) {
    tentativas.salvar(formulario.item.id, formularioParaTentativa(valores)).then((deuCerto) => {
      if (deuCerto) {
        formulario.fechar();
      }
    });
  }

  function confirmarExclusao() {
    tentativas.removerItem(exclusao.item.id).then(() => {
      exclusao.fechar();
      detalhe.fechar();
    });
  }

  const filtrosDaTela = [
    { nome: "sala_id", tipo: "select", rotulo: "Todas as salas", opcoes: opcoesSalas },
    { nome: "status", tipo: "select", rotulo: "Todos os status", opcoes: STATUS_TENTATIVA },
  ];

  if (!permissao.podeVisualizar) {
    return (
      <div className="p-6">
        <Alerta tipo="erro" mensagem="Acesso restrito a professores e monitores." />
      </div>
    );
  }

  let idSelecionado = null;
  if (detalhe.item) {
    idSelecionado = detalhe.item.id;
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6 text-white">
      <MenuAdmin atual="/admin/tentativas" />

      <h1 className="text-xl font-bold text-amber-400">Admin - Tentativas</h1>

      <Alerta tipo="erro" mensagem={tentativas.erro} aoFechar={tentativas.limparErro} />
      <Alerta tipo="sucesso" mensagem={tentativas.mensagem} aoFechar={tentativas.limparMensagem} />

      <FilterBar
        filtros={filtrosDaTela}
        valores={tentativas.filtros}
        aoMudar={tentativas.mudarFiltro}
        aoLimpar={tentativas.limparFiltros}
      />

      {detalhe.aberto && (
        <TentativaDetailCard
          tentativa={tentativaParaDetalhe(detalhe.item)}
          aoFechar={detalhe.fechar}
        />
      )}

      <TentativasTable
        tentativas={tentativas.itens}
        pagina={tentativas.pagina}
        totalPaginas={tentativas.totalPaginas}
        total={tentativas.total}
        carregando={tentativas.carregando}
        aoMudarPagina={tentativas.mudarPagina}
        podeEditar={permissao.podeGerenciar}
        idSelecionado={idSelecionado}
        aoVer={detalhe.abrir}
        aoEditar={abrirFormulario}
        aoExcluir={exclusao.abrir}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo={formulario.item ? "Editar tentativa #" + formulario.item.id : ""}
        campos={camposTentativa}
        valoresIniciais={tentativaParaFormulario(formulario.item)}
        aoSalvar={salvarTentativa}
        aoFechar={formulario.fechar}
        enviando={tentativas.salvando}
        erro={tentativas.erroFormulario}
      />

      <ConfirmDialog
        aberto={exclusao.aberto}
        titulo="Excluir tentativa"
        mensagem={exclusao.item ? "Tem certeza que quer excluir a tentativa #" + exclusao.item.id + "?" : ""}
        textoConfirmar="Excluir"
        perigo
        carregando={tentativas.salvando}
        onConfirmar={confirmarExclusao}
        onCancelar={exclusao.fechar}
      />
    </div>
  );
}

export default AdminTentativas;