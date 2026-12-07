import { apiRequest } from './api.js';

export async function fazerLogin(email, senha ) {
  const resposta = await apiRequest('/auth/login', {
    method: 'POST',
     body: { email, senha },
  });

  if (resposta && resposta.access_token) {
    localStorage.setItem('access_token', resposta.access_token);
     localStorage.setItem('refresh_token', resposta.refresh_token);
  }

  return resposta;
}

export async function registrar(email , senha) {
  return apiRequest('/auth/registrar', {
    method: 'POST',
    body: { email, senha },
  });
}

export async function buscarMe()  {
   return apiRequest('/auth/me');
}

export function limparSessao() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

export async function alterarSenha(senhaAtual, novaSenha) {
  return apiRequest('/auth/senha', {
    method: 'PUT',
    body: { senha_atual: senhaAtual, nova_senha: novaSenha },
  });
}

export async function sairDaConta() {
  return apiRequest('/auth/logout', { method: 'POST' });
}
