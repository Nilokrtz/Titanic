import { useEffect, useState } from 'react';
import { atualizarPerfil, listarPerfis } from '../services/perfisService.js';
import TabelaAdmin from '../components/admin/TabelaAdmin.jsx';
import AvisoStatus from '../components/admin/AvisoStatus.jsx';

function AdminPerfis() {
  const [perfis, setPerfis] = useState([]);
  const [editando, setEditando] = useState(null);
  const [descricao, setDescricao] = useState('');
  const [aviso, setAviso] = useState(null);
  const [carregando, setCarregando] = useState(true);

  function carregar() {
    listarPerfis()
      .then((lista) => {
        setPerfis(lista);
      })
      .catch(() => {
        setAviso({ status: 500, mensagem: 'Nao foi possivel carregar' });
      })
      .finally(() => {
        setCarregando(false);
      });
  }

  useEffect(() => {
    carregar();
  }, []);

  async function salvar(evento) {
    evento.preventDefault();
    setAviso(null);

    try {
      await atualizarPerfil(editando.id, descricao);
      setAviso({ status: 200, mensagem: 'Perfil atualizado' });
      setEditando(null);
      setDescricao('');
      carregar();
    } catch (e) {
      setAviso({
        status: e.status || 500,
        mensagem: e.message || 'Nao foi possivel salvar',
      });
    }
  }

  function editar(perfil) {
    setEditando(perfil);
    setDescricao(perfil.descricao || '');
  }

  return (
    <div className="fonte-pixel flex flex-col gap-6 px-6 py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-lg text-[#e8b964]">ADMIN - PERFIS</h1>
        <p className="text-[10px] text-[#b8b0cc]">
          A api so permite editar a descricao. Nao da pra criar nem apagar
          perfil.
        </p>
      </div>

      <AvisoStatus status={aviso ? aviso.status : null} mensagem={aviso ? aviso.mensagem : null} />

      {editando ? (
        <form
          onSubmit={salvar}
          className="caixa-hud flex flex-col gap-4 px-6 py-6"
        >
          <h2 className="text-sm text-[#e8b964]">EDITAR {editando.nome}</h2>

          <div className="flex flex-col gap-2">
            <label className="text-[10px] text-[#b8b0cc]">DESCRICAO</label>
            <input
              type="text"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="campo-pixel px-3 py-3 text-xs"
            />
          </div>

          <div className="flex gap-3">
            <button type="submit" className="botao-pixel py-4 px-6 text-sm">
              SALVAR
            </button>

            <button
              type="button"
              onClick={() => setEditando(null)}
              className="border-[3px] border-[#6d5fa3] px-6 py-4 text-sm text-[#b8b0cc]"
            >
              CANCELAR
            </button>
          </div>
        </form>
      ) : null}

      <TabelaAdmin
        titulo="LISTA"
        colunas={[
          { campo: 'nome', cor: 'text-[#e8b964]' },
          { campo: 'descricao', cor: 'text-[#b8b0cc]' },
        ]}
        linhas={perfis}
        carregando={carregando}
        onEditar={editar}
      />

    </div>
  );
}

export default AdminPerfis;
