import { apiRequest, montarQuery } from './api.js';

export async function listarConquistas(filtros) {
  if (!filtros) {
    filtros = {};
  }

  const query = montarQuery(filtros);
  return apiRequest(`/conquistas${query}`);
}

export async function buscarProgressoConquistas(personagemId) {
  return apiRequest(`/conquistas/progresso/${personagemId}`);
}

export async function criarConquista(dados) {
  return apiRequest('/conquistas', {
    method: 'POST',
    body: dados
  });
}

export async function atualizarConquista(id, dados) {
  return apiRequest(`/conquistas/${id}`, {
    method: 'PATCH',
    body: dados
  });
}

export async function removerConquista(id) {
  return apiRequest(`/conquistas/${id}`, {
    method: 'DELETE'
  });
}