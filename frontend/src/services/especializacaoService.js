import { apiRequest, montarQuery } from './api.js';

export async function listarEspecializacoes(filtros) {
  if (!filtros) {
    filtros = {};
  }

  const query = montarQuery(filtros);
  return apiRequest(`/especializacoes${query}`);
}

export async function criarEspecializacao(dados) {
  return apiRequest('/especializacoes', {
    method: 'POST',
    body: dados
  });
}

export async function atualizarEspecializacao(id, dados) {
  return apiRequest(`/especializacoes/${id}`, {
    method: 'PATCH',
    body: dados
  });
}

export async function removerEspecializacao(id) {
  return apiRequest(`/especializacoes/${id}`, {
    method: 'DELETE'
  });
}