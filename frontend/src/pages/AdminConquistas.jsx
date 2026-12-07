import { useEffect, useState } from 'react';
import Alerta from '../components/admin/Alerta.jsx';
import MenuAdmin from '../components/admin/MenuAdmin.jsx';
import FilterBar from '../components/admin/FilterBar.jsx';
import PaginatedDataTable from '../components/PaginatedDataTable.jsx';
import BotoesAcao from '../components/admin/BotoesAcao.jsx';
import FormModal from '../components/admin/FormModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { listarConquistas, criarConquista, atualizarConquista, removerConquista } from '../services/conquistaService.js';

const OPCOES_REGRA = [
  { valor: 'VENCER_QUANTIDADE_SALAS', texto: 'Vencer quantidade de salas' },
  { valor: 'VENCER_SALA', texto: 'Vencer sala' },
  { valor: 'VENCER_ULTIMA_SALA', texto: 'Vencer última sala' },
  { valor: 'ZERO_ERROS', texto: 'Zero erros' },
  { valor: 'ACUMULAR_MOEDAS', texto: 'Acumular moedas' },
];

const FILTROS = [
  { nome: 'nome', tipo: 'texto', placeholder: 'Buscar por nome...' },
  { nome: 'descricao', tipo: 'texto', placeholder: 'Buscar por descrição...' },
];

const CAMPOS = [
  {
    nome: 'nome',
    rotulo: 'Nome',
    tipo: 'texto',
    obrigatorio: true,
    tamanhoMaximo: 50,
  },
  {
    nome: 'recompensa',
    rotulo: 'Recompensa',
    tipo: 'numero',
    obrigatorio: true,
    minimo: 0,
  },
  {
    nome: 'tipo_regra',
    rotulo: 'Tipo de regra',
    tipo: 'select',
    obrigatorio: true,
    opcoes: OPCOES_REGRA,
  },
  {
    nome: 'meta_valor',
    rotulo: 'Meta valor',
    tipo: 'numero',
    minimo: 1,
  },
  {
    nome: 'sala_id',
    rotulo: 'ID da sala',
    tipo: 'numero',
    minimo: 1,
  },
  {
    nome: 'descricao',
    rotulo: 'Descrição',
    tipo: 'textarea',
    tamanhoMaximo: 200,
  },
];

function textoOuVazio(valor) {
  if (valor === undefined || valor === null) {
    return '';
  }
  return String(valor);
}

function montarValoresIniciais(item) {
  if (!item) {
    return {
      nome: '',
      descricao: '',
      recompensa: '0',
      tipo_regra: 'VENCER_QUANTIDADE_SALAS',
      meta_valor: '1',
      sala_id: '',
    };
  }

  let regraAtual = 'VENCER_QUANTIDADE_SALAS';
  if (item.tipo_regra) {
    regraAtual = textoOuVazio(item.tipo_regra);
  }

  return {
    nome: textoOuVazio(item.nome),
    descricao: textoOuVazio(item.descricao),
    recompensa: textoOuVazio(item.recompensa),
    tipo_regra: regraAtual,
    meta_valor: textoOuVazio(item.meta_valor),
    sala_id: textoOuVazio(item.sala_id),
  };
}

function montarPayload(valores) {
  const payload = {
    nome: String(valores.nome || '').trim(),
    recompensa: Number(valores.recompensa),
    tipo_regra: valores.tipo_regra,
  };

  const desc = String(valores.descricao || '').trim();
  if (desc !== '') {
    payload.descricao = desc;
  }

  if (valores.meta_valor !== '' && valores.meta_valor !== undefined) {
    payload.meta_valor = Number(valores.meta_valor);
  }

  if (valores.sala_id !== '' && valores.sala_id !== undefined) {
    payload.sala_id = Number(valores.sala_id);
  } else if (valores.tipo_regra === 'VENCER_SALA') {
    payload.sala_id = null;
  }

  return payload;
}

function AdminConquistas() {
  const [itens, setItens] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [filtros, setFiltros] = useState({ nome: '', descricao: '' });
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [erroFormulario, setErroFormulario] = useState('');
  const [mensagem, setMensagem] = useState('');

  const [modalAberto, setModalAberto] = useState(false);
  const [itemEditando, setItemEditando] = useState(null);
  const [itemExcluir, setItemExcluir] = useState(null);

  function carregarDados(paginaAtual, filtrosAtuais) {
    setCarregando(true);
    setErro('');

    const params = { page: paginaAtual, limit: 10 };
    if (filtrosAtuais.nome) {
      params.nome = filtrosAtuais.nome;
    }
    if (filtrosAtuais.descricao) {
      params.descricao = filtrosAtuais.descricao;
    }

    listarConquistas(params)
      .then(function (resposta) {
        if (Array.isArray(resposta)) {
          setItens(resposta);
          setTotal(resposta.length);
          setTotalPaginas(1);
        } else {
          const lista = resposta.dados || resposta.items || [];
          setItens(lista);

          if (resposta.total !== undefined) {
            setTotal(resposta.total);
          } else {
            setTotal(lista.length);
          }

          if (resposta.totalPaginas !== undefined) {
            setTotalPaginas(resposta.totalPaginas || 1);
          } else {
            setTotalPaginas(1);
          }
        }
      })
      .catch(function (err) {
        if (err && err.message) {
          setErro(err.message);
        } else {
          setErro('Erro ao carregar conquistas.');
        }
      })
      .finally(function () {
        setCarregando(false);
      });
  }

  useEffect(
    function () {
      carregarDados(pagina, filtros);
    },
    [pagina, filtros]
  );

  function mudarFiltro(campo, valor) {
    setPagina(1);
    setFiltros({ ...filtros, [campo]: valor });
  }

  function limparFiltros() {
    setPagina(1);
    setFiltros({ nome: '', descricao: '' });
  }

  function abrirCriar() {
    setItemEditando(null);
    setErroFormulario('');
    setModalAberto(true);
  }

  function abrirEditar(item) {
    setItemEditando(item);
    setErroFormulario('');
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
    setItemEditando(null);
    setErroFormulario('');
  }

  function salvarConquista(valores) {
    if (
      valores.tipo_regra === 'VENCER_SALA' &&
      !String(valores.sala_id || '').trim()
    ) {
      setErroFormulario(
        'Para conquistas do tipo VENCER_SALA, informe o ID da sala.'
      );
      return;
    }

    setSalvando(true);
    setErroFormulario('');
    setMensagem('');

    const payload = montarPayload(valores);
    let requisicao;

    if (itemEditando) {
      requisicao = atualizarConquista(itemEditando.id, payload);
    } else {
      requisicao = criarConquista(payload);
    }

    requisicao
      .then(function () {
        fecharModal();
        if (itemEditando) {
          setMensagem('Conquista atualizada com sucesso.');
        } else {
          setMensagem('Conquista criada com sucesso.');
        }
        carregarDados(pagina, filtros);
      })
      .catch(function (err) {
        if (err && err.message) {
          setErroFormulario(err.message);
        } else {
          setErroFormulario('Não foi possível salvar a conquista.');
        }
      })
      .finally(function () {
        setSalvando(false);
      });
  }

  function confirmarExclusao() {
    if (!itemExcluir) {
      return;
    }

    setSalvando(true);
    setErro('');
    setMensagem('');

    removerConquista(itemExcluir.id)
      .then(function () {
        setItemExcluir(null);
        setMensagem('Conquista removida com sucesso.');
        carregarDados(pagina, filtros);
      })
      .catch(function (err) {
        if (err && err.message) {
          setErro(err.message);
        } else {
          setErro('Não foi possível excluir a conquista.');
        }
      })
      .finally(function () {
        setSalvando(false);
      });
  }

  const colunas = [
    { chave: 'nome', titulo: 'Nome' },
    {
      chave: 'descricao',
      titulo: 'Descrição',
      render: function (item) {
        if (item.descricao) {
          return item.descricao;
        }
        return '-';
      },
    },
    { chave: 'recompensa', titulo: 'Recompensa' },
    { chave: 'tipo_regra', titulo: 'Tipo de regra' },
    {
      chave: 'meta_valor',
      titulo: 'Meta',
      render: function (item) {
        if (item.meta_valor !== undefined && item.meta_valor !== null) {
          return item.meta_valor;
        }
        return '-';
      },
    },
    {
      chave: 'sala_id',
      titulo: 'Sala',
      render: function (item) {
        if (item.sala_id !== undefined && item.sala_id !== null) {
          return item.sala_id;
        }
        return '-';
      },
    },
    {
      chave: 'acoes',
      titulo: 'Ações',
      render: function (item) {
        return (
          <BotoesAcao
            aoEditar={function () {
              abrirEditar(item);
            }}
            aoExcluir={function () {
              setItemExcluir(item);
            }}
          />
        );
      },
    },
  ];

  let tituloModal = 'Nova conquista';
  if (itemEditando) {
    tituloModal = 'Editar conquista';
  }

  let mensagemExclusao = '';
  if (itemExcluir) {
    mensagemExclusao =
      'Tem certeza que quer excluir a conquista "' + itemExcluir.nome + '"?';
  }

  let chaveModal = 'nova';
  if (itemEditando) {
    chaveModal = itemEditando.id;
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6 text-slate-100">
      <MenuAdmin atual="/admin/conquistas" />

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-amber-400">
          Admin - Conquistas
        </h1>

        <button
          type="button"
          onClick={abrirCriar}
          className="border-2 border-amber-400 bg-slate-900 px-4 py-2 text-xs font-bold text-amber-400 hover:bg-slate-800"
        >
          + Nova conquista
        </button>
      </div>

      <Alerta
        tipo="erro"
        mensagem={erro}
        aoFechar={function () {
          setErro('');
        }}
      />

      <Alerta
        tipo="sucesso"
        mensagem={mensagem}
        aoFechar={function () {
          setMensagem('');
        }}
      />

      <FilterBar
        filtros={FILTROS}
        valores={filtros}
        aoMudar={mudarFiltro}
        aoLimpar={limparFiltros}
      />

      <PaginatedDataTable
        colunas={colunas}
        dados={itens}
        pagina={pagina}
        totalPaginas={totalPaginas}
        total={total}
        carregando={carregando}
        mensagemVazia="Nenhuma conquista encontrada."
        aoMudarPagina={function (novaPagina) {
          setPagina(novaPagina);
        }}
      />

      <FormModal
        key={chaveModal}
        aberto={modalAberto}
        titulo={tituloModal}
        campos={CAMPOS}
        valoresIniciais={montarValoresIniciais(itemEditando)}
        aoSalvar={salvarConquista}
        aoFechar={fecharModal}
        enviando={salvando}
        erro={erroFormulario}
      />

      <ConfirmDialog
        aberto={Boolean(itemExcluir)}
        titulo="Excluir conquista"
        mensagem={mensagemExclusao}
        textoConfirmar="Excluir"
        perigo
        carregando={salvando}
        onConfirmar={confirmarExclusao}
        onCancelar={function () {
          setItemExcluir(null);
        }}
      />
    </div>
  );
}

export default AdminConquistas;