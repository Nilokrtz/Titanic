import api from "./axiosConfig.js";

export async function buscarSala(id) {
  const resposta = await api.get("/salas/" + id);
  return resposta.data;
}