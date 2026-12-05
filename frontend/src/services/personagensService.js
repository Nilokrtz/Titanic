import { apiRequest } from './api.js';

export async function criarPersonagem(nome, especializacaoId) {
  return apiRequest('/personagens', {
    method: 'POST',
    body: { nome: nome, especializacao_id: especializacaoId },
  });
}

export async function buscarMeuPersonagem() {
   return apiRequest('/personagens/me');
}
