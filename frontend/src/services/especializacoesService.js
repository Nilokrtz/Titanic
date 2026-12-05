import { apiRequest } from './api.js';

export async function listarEspecializacoes() {
  const resposta = await apiRequest('/especializacoes?limit=50');

  return resposta.items;
}
