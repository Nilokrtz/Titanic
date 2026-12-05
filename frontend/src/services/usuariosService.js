import { apiRequest } from './api.js';

export async function listarUsuarios() {
  const resposta = await apiRequest('/usuarios?limit=50');

  return resposta.items;
}

export async function criarUsuario(email, senha, perfilId) {
  return apiRequest('/usuarios', {
    method: 'POST',
     body: { email, senha, perfil_id: perfilId },
  });
}

export async function atualizarUsuario(id, email, perfilId) {
  return apiRequest(`/usuarios/${id}`, {
    method: 'PUT',
    body: { email, perfil_id: perfilId },
  });
}

export async function removerUsuario(id) {
   return apiRequest(`/usuarios/${id}`, { method: 'DELETE' });
}
