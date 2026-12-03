import { apiRequest } from './api.js';

export async function fazerLogin(email, senha ) {
  const resposta = await apiRequest('/login', {
    method: 'POST',
     body: { email, senha },
  });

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
