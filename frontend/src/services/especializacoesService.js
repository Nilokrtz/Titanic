import { USE_MOCK, apiRequest } from './api.js';

const ESPECIALIZACOES_MOCK = [
  {
    id: 1,
    nome: 'back_end',
    descricao: 'Especialista em APIs e Regras de Negócio',
    atributo_foco: 'back_end',
    atributo_penalidade: 'front_end',
  },
  {
    id: 2,
    nome: 'front_end',
    descricao: 'Especialista em interfaces e experiência do usuário',
    atributo_foco: 'front_end',
    atributo_penalidade: 'back_end',
  },
  {
    id: 3,
    nome: 'dados',
    descricao: 'Especialista em modelagem e consultas de dados',
    atributo_foco: 'dados',
    atributo_penalidade: 'front_end',
  },
  {
    id: 4,
    nome: 'seguranca',
    descricao: 'Especialista em autenticação e proteção da aplicação',
    atributo_foco: 'seguranca',
    atributo_penalidade: 'dados',
  },
  {
    id: 5,
    nome: 'ia',
    descricao: 'Especialista em modelos e automação inteligente',
    atributo_foco: 'ia',
    atributo_penalidade: 'seguranca',
  },
];

export async function listarEspecializacoes() {
  if (USE_MOCK) {
    return ESPECIALIZACOES_MOCK;
  }

  const resposta = await apiRequest('/especializacoes?page=1&limit=50');

  return Array.isArray(resposta) ? resposta : resposta?.items || resposta?.dados || [];
}
