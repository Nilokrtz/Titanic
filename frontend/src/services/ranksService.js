import { ApiError, USE_MOCK, apiRequest, montarQuery } from './api.js';
import { lerBancoMock, simularAtraso , salvarBancoMock, gerarProximoId, } from './mockStore.js';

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

function validarUnicidadeRank(ranks, dados, ignorarId = null) {
  if (dados.nome !== undefined) {
    const conflitoNome = ranks.find(
      (r) =>
        r.id !== ignorarId &&
        r.nome.trim().toLowerCase() === dados.nome.trim().toLowerCase(),
    );
    if (conflitoNome) {
      throw new ApiError(400, `O nome "${dados.nome}" ja esta em uso.`);
    }
  }

  if (dados.nivel_acesso !== undefined) {
    const nivel = Number(dados.nivel_acesso);
    const conflitoNivel = ranks.find(
      (r) => r.id !== ignorarId && r.nivel_acesso === nivel,
    );
    if (conflitoNivel) {
      throw new ApiError(
        400,
        `O nivel de acesso "${nivel}" ja esta em uso.`,
      );
    }
  }

if (dados.xp_minimo !== undefined) {
    const xp = Number(dados.xp_minimo);
    const conflitoXp = ranks.find(
      (r) => r.id !== ignorarId && r.xp_minimo === xp,
    );
    if (conflitoXp) {
      throw new ApiError(
        400,
        `Ja existe um rank cadastrado para o valor de "${xp}" XP.`,
      );
    }
  }
}

export async function criarRank(dados) {
  if (!USE_MOCK) {
    return apiRequest('/ranks', {
      method: 'POST',
      body: dados,
    });
  }

await simularAtraso();
const db = lerBancoMock();
validarUnicidadeRank(db.ranks, dados);

  const novoRank = {
    id: gerarProximoId(db.ranks),
    nome: dados.nome.trim(),
    nivel_acesso: Number(dados.nivel_acesso),
    xp_minimo: Number(dados.xp_minimo),
  };

  db.ranks.push(novoRank);
  salvarBancoMock(db);
  return novoRank;
}

export async function atualizarRank(id, dados) {
  if (!USE_MOCK) {
    return apiRequest(`/ranks/${id}`, {
      method: 'PATCH',
      body: dados,
    });
  }

await simularAtraso();
const db = lerBancoMock();
const rankId = Number(id);
const indice = db.ranks.findIndex((entry) => entry.id === rankId);

  if (indice === -1) {
    throw new ApiError(404, `Rank com o ID ${id} nao foi encontrado.`);
  }

validarUnicidadeRank(db.ranks, dados, rankId);

  const atualizado = {
    ...db.ranks[indice],
    ...(dados.nome !== undefined ? { nome: dados.nome.trim() } : {}),
    ...(dados.nivel_acesso !== undefined
      ? { nivel_acesso: Number(dados.nivel_acesso) }
      : {}),
    ...(dados.xp_minimo !== undefined
      ? { xp_minimo: Number(dados.xp_minimo) }
      : {}),
  };

db.ranks[indice] = atualizado;
  salvarBancoMock(db);
   return atualizado;
}

export async function removerRank(id) {
  if (!USE_MOCK) {
    return apiRequest(`/ranks/${id}`, {
      method: 'DELETE',
    });
}

await simularAtraso();3
const db = lerBancoMock();
const indice = db.ranks.findIndex((entry) => entry.id === Number(id));

if (indice === -1) {
    throw new ApiError(404, `Rank com o ID ${id} nao foi encontrado.`);
}

db.ranks.splice(indice, 1);
salvarBancoMock(db);
  return { message: 'Rank foi removido com sucesso.' };
}