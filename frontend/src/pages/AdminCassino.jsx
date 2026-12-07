import { useEffect, useState } from 'react';
import {
  atualizarOpcao,
  criarOpcao,
  listarCassino,
  removerOpcao,
} from '../services/cassinoService.js';
import TabelaAdmin from '../components/admin/TabelaAdmin.jsx';
import AvisoStatus from '../components/admin/AvisoStatus.jsx';

const tipos = ['NADA', 'MOEDAS', 'MULTIPLICADOR', 'ITEM'];

function AdminCassino() {
  const [opcoes, setOpcoes] = useState([]);
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState('MOEDAS');
  const [valor, setValor] = useState('');
  const [chance, setChance] = useState('');
  const [editando, setEditando] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [carregando, setCarregando] = useState(true);

  function carregar() {
    listarCassino()
      .then((lista) => {
        setOpcoes(lista);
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

  function limpar() {
    setNome('');
    setTipo('MOEDAS');
    setValor('');
    setChance('');
    setEditando(null);
  }

  async function salvar(evento) {
    evento.preventDefault();
    setAviso(null);

    const dados = {
      nome: nome,
      tipo_recompensa: tipo,
      chance_porcentagem: Number(chance),
    };

    if (valor) {
      dados.valor_recompensa = Number(valor);
    }

    try {
      if (editando) {
        await atualizarOpcao(editando.id, dados);
      } else {
        await criarOpcao(dados);
      }

      setAviso({ status: 200, mensagem: 'Opcao salva' });
      limpar();
      carregar();
    } catch (e) {
      setAviso({
        status: e.status || 500,
        mensagem: e.message || 'Nao foi possivel salvar',
      });
    }
  }

  async function apagar(id) {
    setAviso(null);

    try {
      await removerOpcao(id);
      carregar();
    } catch (e) {
      setAviso({
        status: e.status || 500,
        mensagem: e.message || 'Nao foi possivel remover',
      });
    }
  }

  function editar(opcao) {
    setEditando(opcao);
    setNome(opcao.nome);
    setTipo(opcao.tipo_recompensa);
    setValor(opcao.valor_recompensa || '');
    setChance(opcao.chance_porcentagem);
  }

  return (
    <div className="fonte-pixel flex flex-col gap-6 px-6 py-8">
      <h1 className="text-lg text-[#e8b964]">ADMIN - CASSINO</h1>

      <AvisoStatus status={aviso ? aviso.status : null} mensagem={aviso ? aviso.mensagem : null} />

      <form onSubmit={salvar} className="caixa-hud flex flex-col gap-4 px-6 py-6">
        <h2 className="text-sm text-[#e8b964]">
          {editando ? 'EDITAR OPCAO' : 'NOVA OPCAO'}
        </h2>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">NOME</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">TIPO</label>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          >
            {tipos.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">VALOR</label>
          <input
            type="number"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">CHANCE (1 a 100)</label>
          <input
            type="number"
            value={chance}
            onChange={(e) => setChance(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        <div className="flex gap-3">
          <button type="submit" className="botao-pixel py-4 px-6 text-sm">
            {editando ? 'SALVAR' : 'CRIAR'}
          </button>

          {editando ? (
            <button
              type="button"
              onClick={limpar}
              className="border-[3px] border-[#6d5fa3] px-6 py-4 text-sm text-[#b8b0cc]"
            >
              CANCELAR
            </button>
          ) : null}
        </div>
      </form>

      <TabelaAdmin
        titulo="LISTA"
        colunas={[
          { campo: 'nome' },
          { campo: 'tipo_recompensa', cor: 'text-[#7ee787]' },
          { campo: 'chance_porcentagem', cor: 'text-[#b8b0cc]', sufixo: '%' },
        ]}
        linhas={opcoes}
        carregando={carregando}
        onEditar={editar}
        onApagar={apagar}
      />

    </div>
  );
}

export default AdminCassino;
