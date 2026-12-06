import useCrudPaginado from "./useCrudPaginado.js";
import { listarTentativas, atualizarTentativa, removerTentativa } from "../services/tentativaService.js";

const filtrosIniciais = {
  sala_id: "",
  status: "",
};

function criarNaoExiste() {
  return Promise.reject(new Error("Tentativas são criadas jogando a sala."));
}

function useTentativas() {
  return useCrudPaginado({
    listar: listarTentativas,
    criar: criarNaoExiste,
    atualizar: atualizarTentativa,
    remover: removerTentativa,
    filtrosIniciais: filtrosIniciais,
  });
}

export default useTentativas;