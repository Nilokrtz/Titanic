import { useEffect, useState } from 'react';
import useModal from '../hooks/useModal.js';
import usePermissaoAdmin from '../hooks/usePermissaoAdmin.js';
import {
  atualizarItem,
  criarItem,
  listarItens,
  removerItem,
} from '../services/itensService.js';
import Alerta from '../components/admin/Alerta.jsx';
import BotoesAcao from '../components/admin/BotoesAcao.jsx';
import FormItemAdmin from '../components/admin/FormItemAdmin.jsx';
import SearchInput from '../components/admin/SearchInput.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import PaginatedDataTable from '../components/PaginatedDataTable.jsx';

const LIMITE_POR_PAGINA = 5;
const FORM_INICIAL = {
  nome: '',
  descricao: '',
  tipo_efeito: 'CURA',
  valor_efeito: '30',
  preco_moedas: '15',
};

function AdminItens() {
  const { podeGerenciar } = usePermissaoAdmin();
  const modalExcluir = useModal();

  const [itens, setItens] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [versao, setVersao] = useState(0);

  const [filtroEfeito, setFiltroEfeito] = useState('');
  const [filtroPrecoMax, setFiltroPrecoMax] = useState('');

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
        const res = await listarItens({
          page,
          limit: LIMITE_POR_PAGINA,
          tipo_efeito: filtroEfeito || undefined,
          preco_maximo: filtroPrecoMax !== '' ? Number(filtroPrecoMax) : undefined,
        });
        if (!ativo) return;
        setItens(res?.items || []);
        setTotal(res?.total || 0);
      } catch (err) {
        if (!ativo) return;
        setErro(err.message || 'Erro ao carregar itens.');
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
  }, [page, filtroEfeito, filtroPrecoMax, versao]);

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

  function iniciarEdicao(item) {
    setEditandoId(item.id);
    setForm({
      nome: item.nome || '',
      descricao: item.descricao || '',
      tipo_efeito: item.tipo_efeito || 'CURA',
      valor_efeito: String(item.valor_efeito ?? 0),
      preco_moedas: String(item.preco_moedas ?? 0),
    });
    setErro('');
    setMensagem('');
  }

  async function handleSalvar(e) {
    e.preventDefault();
    setErro('');
    setMensagem('');

    if (!form.nome.trim()) {
      setErro('Informe o nome do item.');
      return;
    }

    const payload = {
      nome: form.nome.trim(),
      descricao: form.descricao.trim(),
      tipo_efeito: form.tipo_efeito.trim(),
      valor_efeito: Number(form.valor_efeito) || 0,
      preco_moedas: Number(form.preco_moedas) || 0,
    };

    setSalvando(true);
    try {
      if (editandoId) {
        await atualizarItem(editandoId, payload);
        setMensagem('Item atualizado com sucesso (PUT).');
      } else {
        await criarItem(payload);
        setMensagem('Item criado com sucesso.');
      }
      limparForm();
      setVersao((v) => v + 1);
    } catch (err) {
      setErro(err.message || 'Erro ao salvar item.');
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
      await removerItem(modalExcluir.item.id);
      setMensagem(`Item "${modalExcluir.item.nome}" excluido com sucesso.`);
      modalExcluir.fechar();
      setVersao((v) => v + 1);
    } catch (err) {
      setErro(err.message || 'Erro ao excluir item.');
      modalExcluir.fechar();
    } finally {
      setExcluindo(false);
    }
  }

  const colunas = [
    { chave: 'id', titulo: 'ID' },
    { chave: 'nome', titulo: 'Nome' },
    { chave: 'tipo_efeito', titulo: 'Efeito' },
    { chave: 'valor_efeito', titulo: 'Valor' },
    {
      chave: 'preco_moedas',
      titulo: 'Preco',
      render: (item) => `${item.preco_moedas} moedas`,
    },
    {
      chave: 'acoes',
      titulo: 'Acoes',
      render: (item) => (
        <BotoesAcao
          aoEditar={() => iniciarEdicao(item)}
          aoExcluir={() => modalExcluir.abrir(item)}
        />
      ),
    },
  ];

  const totalPaginas = Math.max(1, Math.ceil(total / LIMITE_POR_PAGINA));

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-8 text-white">
      <h1 className="fonte-pixel text-lg text-amber-400">ADMIN - ITENS</h1>

      <Alerta tipo="erro" mensagem={erro} aoFechar={() => setErro('')} />
      <Alerta tipo="sucesso" mensagem={mensagem} aoFechar={() => setMensagem('')} />

      <FormItemAdmin
        form={form}
        editandoId={editandoId}
        salvando={salvando}
        aoMudar={atualizarCampo}
        aoSalvar={handleSalvar}
        aoCancelar={limparForm}
      />

      <div className="caixa-hud flex flex-wrap items-center gap-3 p-4">
        <SearchInput
          valor={filtroEfeito}
          aoMudar={(val) => {
            setPage(1);
            setFiltroEfeito(val);
          }}
          placeholder="Filtrar por tipo de efeito..."
        />

        <input
          type="number"
          min={0}
          value={filtroPrecoMax}
          onChange={(e) => {
            setPage(1);
            setFiltroPrecoMax(e.target.value);
          }}
          placeholder="Preco max."
          className="campo-pixel w-36 px-3 py-2 text-sm"
        />

        <button
          type="button"
          onClick={() => {
            setPage(1);
            setFiltroEfeito('');
            setFiltroPrecoMax('');
          }}
          className="border-2 border-indigo-500 bg-slate-950 px-3 py-2 text-xs"
        >
          Limpar
        </button>
      </div>

      <PaginatedDataTable
        colunas={colunas}
        dados={itens}
        pagina={page}
        totalPaginas={totalPaginas}
        total={total}
        carregando={carregando}
        mensagemVazia="Nenhum item encontrado."
        aoMudarPagina={(novaPagina) => setPage(novaPagina)}
      />

      <ConfirmDialog
        aberto={modalExcluir.aberto}
        titulo="Excluir item"
        mensagem={
          modalExcluir.item
            ? `Excluir "${modalExcluir.item.nome}"? Itens EASTER_EGG ou em uso no inventario sao bloqueados.`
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

export default AdminItens;
