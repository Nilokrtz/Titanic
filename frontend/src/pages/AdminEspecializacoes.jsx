import { useEffect, useState } from 'react';
import Alerta from '../components/admin/Alerta.jsx';
import MenuAdmin from '../components/admin/MenuAdmin.jsx';
import FilterBar from '../components/admin/FilterBar.jsx';
import PaginatedDataTable from '../components/PaginatedDataTable.jsx';
import BotoesAcao from '../components/admin/BotoesAcao.jsx';
import FormModal from '../components/admin/FormModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { listarEspecializacoes, criarEspecializacao, atualizarEspecializacao, removerEspecializacao, } from '../services/especializacaoService.js';

const OPCOES_TOPICO = [
  { valor: 'ia', texto: 'IA' },
  { valor: 'seguranca', texto: 'Segurança' },
  { valor: 'dados', texto: 'Dados' },
  { valor: 'front_end', texto: 'Front-end' },
  { valor: 'back_end', texto: 'Back-end' },
];

const FILTROS = [
  {
    nome: 'nome',
    tipo: 'select',
    rotulo: 'Todas as especializações',
    opcoes: OPCOES_TOPICO,
  },
  {
    nome: 'atributo_foco',
    tipo: 'select',
    rotulo: 'Todos os focos',
    opcoes: OPCOES_TOPICO,
  },
];

const CAMPOS = [
  {
    nome: 'nome',
    rotulo: 'Nome da especialização',
    tipo: 'select',
    obrigatorio: true,
    opcoes: OPCOES_TOPICO,
  },
  {
    nome: 'atributo_foco',
    rotulo: 'Atributo foco',
    tipo: 'select',
    obrigatorio: true,
    opcoes: OPCOES_TOPICO,
  },
  {
    nome: 'atributo_penalidade',
    rotulo: 'Atributo penalidade',
    tipo: 'select',
    obrigatorio: true,
    opcoes: OPCOES_TOPICO,
  },
  {
    nome: 'descricao',
    rotulo: 'Descrição',
    tipo: 'textarea',
    placeholder: 'Descrição da especialização...',
  },
];

function montarValoresIniciais(item) {
  if (!item) {
    return {
      nome: '',
      descricao: '',
      atributo_foco: '',
      atributo_penalidade: '',
    };
  }

  let descricaoTexto = '';
  if (item.descricao) {
    descricaoTexto = item.descricao;
  }

  return {
    nome: item.nome || '',
    descricao: descricaoTexto,
    atributo_foco: item.atributo_foco || '',
    atributo_penalidade: item.atributo_penalidade || '',
  };
}

function montarPayload(valores) {
  const payload = {
    nome: valores.nome,
    atributo_foco: valores.atributo_foco,
    atributo_penalidade: valores.atributo_penalidade,
  };

  const descricaoLimpa = String(valores.descricao || '').trim();
  if (descricaoLimpa !== '') {
    payload.descricao = descricaoLimpa;
  }

  return payload;
}

function AdminEspecializacoes() {
  const [itens, setItens] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [filtros, setFiltros] = useState({ nome: '', atributo_foco: '' });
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

    const params = { page: paginaAtual };
    if (filtrosAtuais.nome) {
      params.nome = filtrosAtuais.nome;
    }
    if (filtrosAtuais.atributo_foco) {
      params.atributo_foco = filtrosAtuais.atributo_foco;
    }

    listarEspecializacoes(params)
      .then(function (resposta) {
        if (Array.isArray(resposta)) {
          setItens(resposta);
          setTotal(resposta.length);
          setTotalPaginas(1);
        } else {
          const lista =
            resposta.items ||
            resposta.dados ||
            resposta.data ||
            resposta.itens ||
            [];
            
          let limite = 10;
          if (resposta.limit) {
            limite = resposta.limit;
          }

          let qtdTotal = lista.length;
          if (resposta.total !== undefined) {
            qtdTotal = resposta.total;
          }

          setItens(lista);
          setTotal(qtdTotal);

          if (resposta.totalPaginas !== undefined) {
            setTotalPaginas(resposta.totalPaginas);
          } else {
            const paginasCalculadas = Math.ceil(qtdTotal / limite);
            if (paginasCalculadas < 1) {
              setTotalPaginas(1);
            } else {
              setTotalPaginas(paginasCalculadas);
            }
          }
        }
      })
      .catch(function (err) {
        if (err && err.message) {
          setErro(err.message);
        } else {
          setErro('Erro ao carregar especializações.');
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
    setFiltros({ nome: '', atributo_foco: '' });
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

  function salvarEspecializacao(valores) {
    setSalvando(true);
    setErroFormulario('');
    setMensagem('');

    const payload = montarPayload(valores);

    let requisicao;
    if (itemEditando) {
      requisicao = atualizarEspecializacao(itemEditando.id, payload);
    } else {
      requisicao = criarEspecializacao(payload);
    }

    requisicao
      .then(function () {
        fecharModal();
        if (itemEditando) {
          setMensagem('Especialização atualizada com sucesso.');
        } else {
          setMensagem('Especialização criada com sucesso.');
        }
        carregarDados(pagina, filtros);
      })
      .catch(function (err) {
        if (err && err.message) {
          setErroFormulario(err.message);
        } else {
          setErroFormulario('Não foi possível salvar a especialização.');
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

    removerEspecializacao(itemExcluir.id)
      .then(function () {
        setItemExcluir(null);
        setMensagem('Especialização removida com sucesso.');
        carregarDados(pagina, filtros);
      })
      .catch(function (err) {
        if (err && err.message) {
          setErro(err.message);
        } else {
          setErro('Não foi possível excluir a especialização.');
        }
      })
      .finally(function () {
        setSalvando(false);
      });
  }

  const colunas = [
    { chave: 'nome', titulo: 'Especialização' },
    { chave: 'atributo_foco', titulo: 'Foco' },
    { chave: 'atributo_penalidade', titulo: 'Penalidade' },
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

  let tituloModal = 'Nova especialização';
  if (itemEditando) {
    tituloModal = 'Editar especialização';
  }

  let mensagemExclusao = '';
  if (itemExcluir) {
    mensagemExclusao =
      'Tem certeza que quer excluir a especialização ' + itemExcluir.nome + '?';
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6 text-slate-100">
      <MenuAdmin atual="/admin/especializacoes" />

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-amber-400">
          Admin - Especializações
        </h1>

        <button
          type="button"
          onClick={abrirCriar}
          className="border-2 border-amber-400 bg-slate-900 px-4 py-2 text-xs font-bold text-amber-400 hover:bg-slate-800"
        >
          + Nova especialização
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
        mensagemVazia="Nenhuma especialização encontrada."
        aoMudarPagina={function (novaPagina) {
          setPagina(novaPagina);
        }}
      />

      <FormModal
        key={itemEditando ? itemEditando.id : 'novo'}
        aberto={modalAberto}
        titulo={tituloModal}
        campos={CAMPOS}
        valoresIniciais={montarValoresIniciais(itemEditando)}
        aoSalvar={salvarEspecializacao}
        aoFechar={fecharModal}
        enviando={salvando}
        erro={erroFormulario}
      />

      <ConfirmDialog
        aberto={Boolean(itemExcluir)}
        titulo="Excluir especialização"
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

export default AdminEspecializacoes;