import Alerta from "../components/admin/Alerta.jsx";
import MenuAdmin from "../components/admin/MenuAdmin.jsx";
import FilterBar from "../components/admin/FilterBar.jsx";
import SalasTable from "../components/admin/SalasTable.jsx";
import FormModal from "../components/admin/FormModal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import useSalas from "../hooks/useSalas.js";
import usePermissaoAdmin from "../hooks/usePermissaoAdmin.js";
import useModal from "../hooks/useModal.js";
import { TOPICOS } from "../data/questaoMapper.js";
import { camposSala, salaParaFormulario, formularioParaSala } from "../data/salaMapper.js";

const filtrosDaTela = [
  { nome: "nome", tipo: "texto", placeholder: "Buscar sala pelo nome..." },
  { nome: "materia_foco", tipo: "select", rotulo: "Todas as matérias", opcoes: TOPICOS },
];

function AdminSalas() {
  const salas = useSalas();
  const permissao = usePermissaoAdmin();
  const formulario = useModal();
  const exclusao = useModal();

  function abrirFormulario(sala) {
    salas.limparErroFormulario();
    formulario.abrir(sala);
  }

  function salvarSala(valores) {
    let id = null;
    if (formulario.item) {
      id = formulario.item.id;
    }

    salas.salvar(id, formularioParaSala(valores)).then((deuCerto) => {
      if (deuCerto) {
        formulario.fechar();
      }
    });
  }

  if (!permissao.podeVisualizar) {
    return (
      <div className="p-6">
        <Alerta tipo="erro" mensagem="Acesso restrito a professores e monitores." />
      </div>
    );
  }

  function confirmarExclusao() {
    salas.removerItem(exclusao.item.id).then(() => {
      exclusao.fechar();
    });
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6 text-white">
      <MenuAdmin atual="/admin/salas" />

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-amber-400">Admin - Salas</h1>

        {permissao.podeGerenciar && (
          <button
            type="button"
            onClick={() => abrirFormulario(null)}
            className="border-2 border-amber-400 px-4 py-2 text-xs font-bold text-amber-400 hover:bg-gray-800"
          >
            + Nova sala
          </button>
        )}
      </div>

      <Alerta tipo="erro" mensagem={salas.erro} aoFechar={salas.limparErro} />
      <Alerta tipo="sucesso" mensagem={salas.mensagem} aoFechar={salas.limparMensagem} />

      <FilterBar
        filtros={filtrosDaTela}
        valores={salas.filtros}
        aoMudar={salas.mudarFiltro}
        aoLimpar={salas.limparFiltros}
      />

      <SalasTable
        salas={salas.itens}
        pagina={salas.pagina}
        totalPaginas={salas.totalPaginas}
        total={salas.total}
        carregando={salas.carregando}
        aoMudarPagina={salas.mudarPagina}
        podeEditar={permissao.podeGerenciar}
        aoEditar={abrirFormulario}
        aoExcluir={exclusao.abrir}
      />

      <FormModal
        aberto={formulario.aberto}
        titulo={formulario.item ? "Editar sala " + formulario.item.numero_sala : "Nova sala"}
        campos={camposSala}
        valoresIniciais={salaParaFormulario(formulario.item)}
        aoSalvar={salvarSala}
        aoFechar={formulario.fechar}
        enviando={salas.salvando}
        erro={salas.erroFormulario}
      />

      <ConfirmDialog
        aberto={exclusao.aberto}
        titulo="Excluir sala"
        mensagem={exclusao.item ? "Tem certeza que quer excluir a sala " + exclusao.item.numero_sala + "? As questões dela também serão apagadas." : ""}
        textoConfirmar="Excluir"
        perigo
        carregando={salas.salvando}
        onConfirmar={confirmarExclusao}
        onCancelar={exclusao.fechar}
      />
    </div>
  );
}

export default AdminSalas;