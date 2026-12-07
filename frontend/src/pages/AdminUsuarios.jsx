import { useEffect, useState } from 'react';
import {
  atualizarUsuario,
  criarUsuario,
  listarUsuarios,
  removerUsuario,
} from '../services/usuariosService.js';
import { listarPerfis } from '../services/perfisService.js';
import TabelaAdmin from '../components/admin/TabelaAdmin.jsx';
import AvisoStatus from '../components/admin/AvisoStatus.jsx';

function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [perfis, setPerfis] = useState([]);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [perfilId, setPerfilId] = useState('');
  const [editando, setEditando] = useState(null);
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(true);

  function carregar() {
    listarUsuarios()
      .then((lista) => {
        setUsuarios(lista);
      })
      .catch(() => {
        setErro({ status: 500, mensagem: 'Nao foi possivel carregar' });
      })
      .finally(() => {
        setCarregando(false);
      });
  }

  useEffect(() => {
    carregar();
    listarPerfis().then((lista) => setPerfis(lista));
  }, []);

  async function salvar(evento) {
    evento.preventDefault();
    setErro(null);

    try {
      if (editando) {
        await atualizarUsuario(editando.id, email, Number(perfilId));
      } else {
        await criarUsuario(email, senha, Number(perfilId));
      }

      setEmail('');
      setSenha('');
      setPerfilId('');
      setEditando(null);
      carregar();
    } catch (e) {
      setErro({
        status: e.status || 500,
        mensagem: e.message || 'Nao foi possivel salvar o usuario',
      });
    }
  }

  async function apagar(id) {
    setErro(null);

    try {
      await removerUsuario(id);
      carregar();
    } catch (e) {
      setErro({
        status: e.status || 500,
        mensagem: e.message || 'Nao foi possivel remover',
      });
    }
  }

  function editar(usuario) {
    const perfil = perfis.find((item) => item.nome === usuario.perfil);

    setEditando(usuario);
    setEmail(usuario.email);
    setSenha('');
    setPerfilId(perfil ? perfil.id : '');
  }

  return (
    <div className="fonte-pixel flex flex-col gap-6 px-6 py-8">
      <h1 className="text-lg text-[#e8b964]">ADMIN - USUARIOS</h1>

      <AvisoStatus status={erro ? erro.status : null} mensagem={erro ? erro.mensagem : null} />

      <form
        onSubmit={salvar}
        className="caixa-hud flex flex-col gap-4 px-6 py-6"
      >
        <h2 className="text-sm text-[#e8b964]">
          {editando ? 'EDITAR USUARIO' : 'NOVO USUARIO'}
        </h2>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">E-MAIL</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">SENHA</label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">PERFIL</label>
          <select
            value={perfilId}
            onChange={(e) => setPerfilId(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          >
            <option value="">escolha</option>
            {perfis.map((perfil) => (
              <option key={perfil.id} value={perfil.id}>
                {perfil.nome}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="botao-pixel py-4 text-sm">
          {editando ? 'SALVAR' : 'CRIAR'}
        </button>
      </form>

      <TabelaAdmin
        titulo="LISTA"
        colunas={[
          { campo: 'email' },
          { campo: 'perfil', cor: 'text-[#7ee787]' },
        ]}
        linhas={usuarios}
        carregando={carregando}
        onEditar={editar}
        onApagar={apagar}
      />

    </div>
  );
}

export default AdminUsuarios;
