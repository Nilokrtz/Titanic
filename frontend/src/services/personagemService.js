import api from "./axiosConfig.js";

export async function buscarMeuPersonagem() {
  const resposta = await api.get("/personagens/me");
  return resposta.data.items[0];
}