import { useEffect, useState } from "react";
import { textoDoErro } from "../data/erroMapper.js";

const LIMITE = 10;

function useCrudPaginado(config) {
  const { listar, criar, atualizar, remover, filtrosIniciais } = config;

  const [itens, setItens] = useState([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [filtros, setFiltros] = useState(filtrosIniciais);
  const [versao, setVersao] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [erroFormulario, setErroFormulario] = useState("");
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    listar({ page: pagina, limit: LIMITE, ...filtros })
      .then((resposta) => {
        setItens(resposta.items);
        setTotal(resposta.total);
        setErro("");
      })
      .catch((erroDaApi) => {
        setItens([]);
        setTotal(0);
        setErro(textoDoErro(erroDaApi));
      })
      .finally(() => {
        setCarregando(false);
      });
  }, [listar, pagina, filtros, versao]);

  function recarregar() {
    setCarregando(true);
    setVersao(versao + 1);
  }

  function mudarPagina(novaPagina) {
    setCarregando(true);
    setPagina(novaPagina);
  }

  function mudarFiltro(nome, valor) {
    setCarregando(true);
    setPagina(1);
    setFiltros({ ...filtros, [nome]: valor });
  }

  function limparFiltros() {
    setCarregando(true);
    setPagina(1);
    setFiltros({ ...filtrosIniciais });
  }

  function salvar(id, dados) {
    setSalvando(true);
    setErroFormulario("");
    setMensagem("");

    let promessa;
    if (id) {
      promessa = atualizar(id, dados);
    } else {
      promessa = criar(dados);
    }

    return promessa
      .then(() => {
        if (id) {
          setMensagem("Registro atualizado com sucesso.");
        } else {
          setMensagem("Registro criado com sucesso.");
        }
        recarregar();
        return true;
      })
      .catch((erroDaApi) => {
        setErroFormulario(textoDoErro(erroDaApi));
        return false;
      })
      .finally(() => {
        setSalvando(false);
      });
  }

  function removerItem(id) {
    setSalvando(true);
    setErro("");
    setMensagem("");

    return remover(id)
      .then(() => {
        setMensagem("Registro excluído com sucesso.");
        recarregar();
      })
      .catch((erroDaApi) => {
        setErro(textoDoErro(erroDaApi));
      })
      .finally(() => {
        setSalvando(false);
      });
  }

  let totalPaginas = Math.ceil(total / LIMITE);
  if (totalPaginas < 1) {
    totalPaginas = 1;
  }

  return {
    itens: itens,
    total: total,
    pagina: pagina,
    totalPaginas: totalPaginas,
    filtros: filtros,
    carregando: carregando,
    salvando: salvando,
    erro: erro,
    erroFormulario: erroFormulario,
    mensagem: mensagem,
    mudarPagina: mudarPagina,
    mudarFiltro: mudarFiltro,
    limparFiltros: limparFiltros,
    salvar: salvar,
    removerItem: removerItem,
    limparErroFormulario: () => setErroFormulario(""),
    limparMensagem: () => setMensagem(""),
    limparErro: () => setErro(""),
  };
}

export default useCrudPaginado;