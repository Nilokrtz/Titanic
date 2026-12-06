import useCrudPaginado from "./useCrudPaginado.js";
import { listarQuestoes, criarQuestao, atualizarQuestao, removerQuestao } from "../services/questaoService.js";

const filtrosIniciais = {
  sala_id: "",
  topico_questao: "",
  enunciado: "",
};

function useQuestoes() {
  return useCrudPaginado({
    listar: listarQuestoes,
    criar: criarQuestao,
    atualizar: atualizarQuestao,
    remover: removerQuestao,
    filtrosIniciais: filtrosIniciais,
  });
}

export default useQuestoes;