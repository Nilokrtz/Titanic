import { ApiError, USE_MOCK, apiRequest, montarQuery } from './api.js';
import { lerBancoMock, simularAtraso } from './mockStore.js';

export async function listarItens ({
  page = 1,
   limit = 10,
  tipo_efeito,
  preco_maximo ,
} = {}) {
  if (!USE_MOCK) {
    const query = montarQuery({ page , limit, tipo_efeito, preco_maximo });
    return apiRequest(`/itens${query }`);
  }

await simularAtraso();
 const db = lerBancoMock();
let filtrados = [ ...db.itens];

  if (tipo_efeito) {
    const termo = tipo_efeito.trim().toLowerCase();
    filtrados = filtrados.filter((item)  =>
      (item.tipo_efeito ||  '').toLowerCase().includes(termo ),
    );
  }

 if (
    preco_maximo !==  undefined &&
    preco_maximo !== null &&
    preco_maximo !== ''
  )  {
    const maximo = Number( preco_maximo);
      filtrados = filtrados.filter((item ) =>  item.preco_moedas <= maximo);
  }

filtrados.sort((a, b) => a.id - b.id);

const pagina = Number(page) || 1;
const limite = Number(limit) || 10;
const inicio = (pagina - 1) *  limite;

  return {
    items: filtrados.slice(inicio, inicio + limite),
    page: pagina,
    limit: limite,
    total: filtrados.length,
  };
}

export async function buscarItemPorId(id) {
  if (!USE_MOCK) {
    return apiRequest(`/itens/${id}`);
  }


await simularAtraso();
const db = lerBancoMock();
const item = db.itens.find((entry) => entry.id === Number(id));
  if (!item) {
     throw new ApiError(404, 'Item nao encontrado.');
  }
  return item;
}