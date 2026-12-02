export const API_BASE_URL = 
 import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export class ApiError extends Error {
  constructor(status, message, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export function getAuthToken() {
  return (
    localStorage.getItem('access_token') ||
    localStorage.getItem('token') ||
    null
  );
}

export function montarQuery(params = {}) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([chave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') {
      search.set(chave, String(valor));
    }
  });

const texto = search.toString();
return texto ? `?${texto}` : '';
}


function extrairMensagemErro(data, fallback) {
  if (!data) return fallback;
  if (Array.isArray(data.message)) return data.message.join(', ');
  if (typeof data.message === 'string' && data.message.trim()) {
    return data.message;
  }
  return fallback;
}


export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, ...rest } = options;
  const token = getAuthToken();

  const cabecalhos = {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: cabecalhos,
    ...(body !== undefined && {
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    ...rest,
  });

 if (response.status === 204) {
    return null;
  }

   let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null);
  }


  if (!response.ok) {
    const mensagem = extrairMensagemErro(
      data,
      `Erro na requisição (${response.status})`,
    );
    throw new ApiError(response.status, mensagem, data);
  }

  return data;
}