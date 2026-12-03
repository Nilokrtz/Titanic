import { ApiError, USE_MOCK, apiRequest, montarQuery } from './api.js';
import { lerBancoMock, simularAtraso } from './mockStore.js';

export async function listarRanks( {
  page = 1,
  limit = 10,
  nome,
  nivel_acesso,
  xp_minimo ,
} = {}) {
  if (!USE_MOCK) {
    const query = montarQuery({ page, limit, nome, nivel_acesso, xp_minimo });
     return apiRequest(`/ranks${query}`);
  }

  await simularAtraso();
const db = lerBancoMock();
let filtrados = [...db.ranks] ;

  if (nome) {
 const termo = nome.trim().toLowerCase();
    filtrados = filtrados.filter((rank) =>
      rank.nome.toLowerCase().includes(termo),
    );
}


if  (
    nivel_acesso !== undefined &&
    nivel_acesso !== null &&
    nivel_acesso !== ''
  )  {
    const nivel = Number(nivel_acesso);
     filtrados = filtrados.filter((rank) => rank.nivel_acesso === nivel);
  }

if (xp_minimo !== undefined && xp_minimo !== null && xp_minimo !== '')  {
     const xp = Number(xp_minimo);
    filtrados = filtrados.filter((rank) => rank.xp_minimo === xp);
   }

  filtrados.sort((a, b) => a.nivel_acesso - b.nivel_acesso) ;

const pagina = Number(page) || 1;
const limite = Number(limit) || 10 ;
const inicio = (pagina - 1) * limite;
const total = filtrados.length;

  return  {
    data: filtrados.slice(inicio, inicio + limite),
    total,
    page: pagina,
    totalPaginas: Math.ceil(total / limite),
    limit: limite ,
  };
}

export async function buscarRankPorId(id) {
  if (!USE_MOCK) {
    return apiRequest(`/ranks/${id}`);
}

await simularAtraso();
const db = lerBancoMock() ;
 const rank = db.ranks.find((entry) => entry.id === Number(id));
  if (!rank) {
    throw new ApiError(404, `Rank com o ID ${id} nao foi encontrado.`);
  }
  return rank;
}