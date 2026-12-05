import { apiRequest } from './api.js';

export async function listarPerfis() {
  const resposta = await apiRequest('/perfis?limit=50');

  return resposta.items;
}

export async function atualizarPerfil(id, descricao) {
  return apiRequest(`/perfis/${id}`, {
    method: 'PUT',
    body: { descricao },
  });
}
