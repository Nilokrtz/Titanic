import { useEffect, useState } from 'react';
import useModal from '../hooks/useModal.js';
import usePermissaoAdmin from '../hooks/usePermissaoAdmin.js';
import {
  atualizarRank,
  criarRank,
  listarRanks,
  removerRank,
} from '../services/ranksService.js';
import Alerta from '../components/admin/Alerta.jsx';
import BotoesAcao from '../components/admin/BotoesAcao.jsx';
import FormRankAdmin from '../components/admin/FormRankAdmin.jsx';
import SearchInput from '../components/admin/SearchInput.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import PaginatedDataTable from '../components/PaginatedDataTable.jsx';

const LIMITE_POR_PAGINA = 5;
const FORM_INICIAL = {
  nome: '',
  nivel_acesso: '1',
  xp_minimo: '0',
};

function AdminRanks() {
  const { podeGerenciar } = usePermissaoAdmin();
  const modalExcluir = useModal();

  const [ranks, setRanks] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [page, setPage] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [versao, setVersao] = useState(0);

  const [filtroNome, setFiltroNome] = useState('');
  const [filtroNivel, setFiltroNivel] = useState('');
  const [filtroXp, setFiltroXp] = useState('');

  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [salvando, setSalvando] = useState(false);

  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const res = await listarRanks({
          page,
          limit: LIMITE_POR_PAGINA,
          nome: filtroNome || undefined,
          nivel_acesso: filtroNivel !== '' ? Number(filtroNivel) : undefined,
          xp_minimo: filtroXp !== '' ? Number(filtroXp) : undefined,
        });
        if (!ativo) return;
        setRanks(res?.data || []);
        setTotal(res?.total || 0);
        setTotalPaginas(res?.totalPaginas || 1);
      } catch (err) {
        if (!ativo) return;
        setErro(err.message || 'Erro ao carregar ranks.');
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, [page, filtroNome, filtroNivel, filtroXp, versao]);

  if (!podeGerenciar) {
    return (
      <div className="mx-auto max-w-5xl p-6 text-sm text-red-300">
        Acesso restrito a professores (ADMIN_PROFESSOR).
      </div>
    );
  }

  function atualizarCampo(campo, valor) {
    setForm((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function limparForm() {
    setEditandoId(null);
    setForm(FORM_INICIAL);
  }

  function iniciarEdicao(rank) {
    setEditandoId(rank.id);
    setForm({
      nome: rank.nome || '',
      nivel_acesso: String(rank.nivel_acesso ?? 1),
      xp_minimo: String(rank.xp_minimo ?? 0),
    });
    setErro('');
    setMensagem('');
  }

  async function handleSalvar(e) {
    e.preventDefault();
    setErro('');
    setMensagem('');

    if (!form.nome.trim()) {
      setErro('Informe o nome do rank.');
      return;
    }

    const payload = {
      nome: form.nome.trim(),
      nivel_acesso: Number(form.nivel_acesso),
      xp_minimo: Number(form.xp_minimo),
    };

    setSalvando(true);
    try {
      if (editandoId) {
        await atualizarRank(editandoId, payload);
        setMensagem('Rank atualizado com sucesso (PATCH).');
      } else {
        await criarRank(payload);
        setMensagem('Rank criado com sucesso.');
      }
      limparForm();
      setVersao((v) => v + 1);
    } catch (err) {
      setErro(err.message || 'Erro ao salvar rank.');
    } finally {
      setSalvando(false);
    }
  }

  async function confirmarExclusao() {
    if (!modalExcluir.item) return;
    setExcluindo(true);
    setErro('');
    setMensagem('');

    try {
      await removerRank(modalExcluir.item.id);
      setMensagem(`Rank "${modalExcluir.item.nome}" excluido com sucesso.`);
      modalExcluir.fechar();
      setVersao((v) => v + 1);
    } catch (err) {
      setErro(err.message || 'Erro ao excluir rank.');
      modalExcluir.fechar();
    } finally {
      setExcluindo(false);
    }
  }

  const colunas = [
    { chave: 'id', titulo: 'ID' },
    { chave: 'nome', titulo: 'Nome' },
    { chave: 'nivel_acesso', titulo: 'Nivel de Acesso' },
    {
      chave: 'xp_minimo',
      titulo: 'XP Minimo',
      render: (rank) => `${rank.xp_minimo} XP`,
    },
    {
      chave: 'acoes',
      titulo: 'Acoes',
      render: (rank) => (
        <BotoesAcao
          aoEditar={() => iniciarEdicao(rank)}
          aoExcluir={() => modalExcluir.abrir(rank)}
        />
      ),
    },
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-8 text-white">
      <h1 className="fonte-pixel text-lg text-amber-400">ADMIN - RANKS</h1>

      <Alerta tipo="erro" mensagem={erro} aoFechar={() => setErro('')} />
      <Alerta tipo="sucesso" mensagem={mensagem} aoFechar={() => setMensagem('')} />

      <FormRankAdmin
        form={form}
        editandoId={editandoId}
        salvando={salvando}
        aoMudar={atualizarCampo}
        aoSalvar={handleSalvar}
        aoCancelar={limparForm}
      />

      <div className="caixa-hud flex flex-wrap items-center gap-3 p-4">
        <SearchInput
          valor={filtroNome}
          aoMudar={(val) => {
            setPage(1);
            setFiltroNome(val);
          }}
          placeholder="Filtrar por nome..."
        />

        <input
          type="number"
          min={1}
          value={filtroNivel}
          onChange={(e) => {
            setPage(1);
            setFiltroNivel(e.target.value);
          }}
          placeholder="Nivel"
          className="campo-pixel w-28 px-3 py-2 text-sm"
        />

        <input
          type="number"
          min={0}
          value={filtroXp}
          onChange={(e) => {
            setPage(1);
            setFiltroXp(e.target.value);
          }}
          placeholder="XP min."
          className="campo-pixel w-28 px-3 py-2 text-sm"
        />

        <button
          type="button"
          onClick={() => {
            setPage(1);
            setFiltroNome('');
            setFiltroNivel('');
            setFiltroXp('');
          }}
          className="border-2 border-indigo-500 bg-slate-950 px-3 py-2 text-xs"
        >
          Limpar
        </button>
      </div>

      <PaginatedDataTable
        colunas={colunas}
        dados={ranks}
        pagina={page}
        totalPaginas={totalPaginas}
        total={total}
        carregando={carregando}
        mensagemVazia="Nenhum rank encontrado."
        aoMudarPagina={(novaPagina) => setPage(novaPagina)}
      />

      <ConfirmDialog
        aberto={modalExcluir.aberto}
        titulo="Excluir rank"
        mensagem={
          modalExcluir.item
            ? `Deseja realmente excluir o rank "${modalExcluir.item.nome}"?`
            : ''
        }
        textoConfirmar="Excluir"
        carregando={excluindo}
        perigo
        onConfirmar={confirmarExclusao}
        onCancelar={modalExcluir.fechar}
      />
    </div>
  );
}

export default AdminRanks;
