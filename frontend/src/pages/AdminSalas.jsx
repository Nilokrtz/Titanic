import Alerta from "../components/admin/Alerta.jsx";
import useSalas from "../hooks/useSalas.js";
import usePermissaoAdmin from "../hooks/usePermissaoAdmin.js";
import useModal from "../hooks/useModal.js";
import { formularioParaSala } from "../data/salaMapper.js";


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
}

export default AdminSalas;