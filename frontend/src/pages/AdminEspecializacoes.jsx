import { useEffect, useState } from 'react';
import Alerta from '../components/admin/Alerta.jsx';
import MenuAdmin from '../components/admin/MenuAdmin.jsx';
import FilterBar from '../components/admin/FilterBar.jsx';
import PaginatedDataTable from '../components/PaginatedDataTable.jsx';
import { listarEspecializacoes } from '../services/especializacaoService.js';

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

function AdminEspecializacoes() {
  const [itens, setItens] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [filtros, setFiltros] = useState({ nome: '', atributo_foco: '' });
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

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
          const lista = resposta.dados || resposta.data || resposta.itens || [];
          setItens(lista);

          if (resposta.total !== undefined) {
            setTotal(resposta.total);
          } else {
            setTotal(lista.length);
          }

          if (resposta.totalPaginas !== undefined) {
            setTotalPaginas(resposta.totalPaginas);
          } else {
            setTotalPaginas(1);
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
  ];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6 text-slate-100">
      <MenuAdmin atual="/admin/especializacoes" />

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-amber-400">
          Admin - Especializações
        </h1>
      </div>

      <Alerta
        tipo="erro"
        mensagem={erro}
        aoFechar={function () {
          setErro('');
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
    </div>
  );
}

export default AdminEspecializacoes;