import { apiRequest } from "./api.js";

export async function buscarMeuPersonagem() {
  const resposta = await apiRequest("/personagens/me");
  return resposta.items[0];
}
