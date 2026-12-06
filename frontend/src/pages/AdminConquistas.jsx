import { useEffect, useState } from 'react';
import Alerta from '../components/admin/Alerta.jsx';
import MenuAdmin from '../components/admin/MenuAdmin.jsx';
import FilterBar from '../components/admin/FilterBar.jsx';
import PaginatedDataTable from '../components/PaginatedDataTable.jsx';
import { listarConquistas } from '../services/conquistaService.js';

const FILTROS = [
  { nome: 'nome', tipo: 'texto', placeholder: 'Buscar por nome...' },
  { nome: 'descricao', tipo: 'texto', placeholder: 'Buscar por descrição...' },
];

function AdminConquistas() {
  const [itens, setItens] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [filtros, setFiltros] = useState({ nome: '', descricao: '' });
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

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
  ];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-6 text-slate-100">
      <MenuAdmin atual="/admin/conquistas" />

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-amber-400">
          Admin - Conquistas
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
        mensagemVazia="Nenhuma conquista encontrada."
        aoMudarPagina={function (novaPagina) {
          setPagina(novaPagina);
        }}
      />
    </div>
  );
}

export default AdminConquistas;