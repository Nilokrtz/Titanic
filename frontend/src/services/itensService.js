import { ApiError, USE_MOCK, apiRequest, montarQuery } from './api.js';
import { lerBancoMock, simularAtraso, salvarBancoMock, gerarProximoId, } from './mockStore.js';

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


export async function criarItem(dados) {
  if (!USE_MOCK) {
    return apiRequest('/itens', {
      method: 'POST',
      body: dados,
    });
  }

await simularAtraso();
const db = lerBancoMock();
const novoItem = {
    id: gerarProximoId(db.itens ),
    nome: dados.nome,
    descricao: dados.descricao ?? '',
    tipo_efeito: dados.tipo_efeito ?? '',
    valor_efeito:
      dados.valor_efeito !== undefined ? Number(dados.valor_efeito) : 0,
    preco_moedas: Number(dados.preco_moedas),
  };

  db.itens.push(novoItem);
   salvarBancoMock(db);
  return novoItem;
}

export async function atualizarItem(id, dados ) {
  if (!USE_MOCK) {
    return apiRequest( `/itens/${id}`,  {
       method: 'PUT',
      body: dados,
    });
  }


  await simularAtraso();
  const db = lerBancoMock();
  const indice = db.itens.findIndex((entry) => entry.id ===  Number(id));
  if (indice === -1) {
    throw new ApiError( 404, 'Item nao encontrado.' );
  }

const atualizado =  {
    ...db.itens[indice],
    ...dados,
     ...(dados.valor_efeito !== undefined
      ? { valor_efeito:  Number(dados.valor_efeito) }
      : {}),
    ...(dados.preco_moedas !== undefined
      ? { preco_moedas: Number(dados.preco_moedas ) }
      : {}),
  };

  db.itens[indice] = atualizado ;
   salvarBancoMock(db);
   return atualizado ;
}

export async function  removerItem(id) {
  if (!USE_MOCK) {
    return apiRequest(`/itens/${id}`, {
      method: 'DELETE',
    }); 
  }

await simularAtraso();
  const db = lerBancoMock();
 const itemId = Number(id);
const indice = db.itens.findIndex((entry) => entry.id === itemId);

  if (indice === -1) {
     throw new ApiError(404, 'Item nao encontrado.');
  }

    if  (db.itens[indice].tipo_efeito  === 'EASTER_EGG') {
    throw new ApiError(
      400,
       'Nao e possivel excluir um item lendario (Easter Egg) do catalogo.',
    );
  }

  const emUso = db.inventario.some((inv) => inv.item_id === itemId);
  if (emUso) {
    throw new ApiError(
      400,
      'Nao e possivel excluir um item que ja esta no inventario de personagens.',
    );
  }

  db.itens.splice(indice, 1);
   salvarBancoMock(db);
   return { mensagem: 'Item removido com sucesso.' };
}