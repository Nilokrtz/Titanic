import { apiRequest } from './api.js';

export async function listarCassino() {
  const resposta = await apiRequest('/cassino?limit=50');

  return resposta.dados;
}

export async function criarOpcao(dados) {
  return apiRequest('/cassino', {
    method: 'POST',
     body: dados,
  });
}

export async function atualizarOpcao(id, dados) {
  return apiRequest(`/cassino/${id}`, {
    method: 'PATCH',
    body: dados,
  });
}

export async function removerOpcao(id) {
   return apiRequest(`/cassino/${id}`, { method: 'DELETE' });
}

export async function apostarCassino(personagemId, valorAposta = 20) {
  return apiRequest(`/cassino/apostar/${personagemId}`, {
    method: 'POST',
    body: {
      valor_aposta: Number(valorAposta),
    },
  });
}
