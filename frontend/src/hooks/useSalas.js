import useCrudPaginado from "./useCrudPaginado.js";
import { listarSalas, criarSala, atualizarSala, removerSala } from "../services/salaService.js";

const filtrosIniciais = {
  nome: "",
  materia_foco: "",
};

function useSalas() {
  return useCrudPaginado({
    listar: listarSalas,
    criar: criarSala,
    atualizar: atualizarSala,
    remover: removerSala,
    filtrosIniciais: filtrosIniciais,
  });
}

export default useSalas;