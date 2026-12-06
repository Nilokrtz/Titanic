import { ApiError , USE_MOCK, apiRequest, montarQuery } from './api.js';
import { lerBancoMock, simularAtraso, salvarBancoMock, gerarProximoId } from './mockStore.js';

const LIMITE_ITENS_NA_MAO = 2;

export function calcularValorVenda(precoMoedas )  {
   return Math.floor(Number(precoMoedas || 0) * 0.9);
}

export async function buscarMeuPersonagem()   {
  if (!USE_MOCK) {
    const res =  await apiRequest('/personagens/me?page=1&limit=1');
    return (
      res?.items?.[0]  ??
       res?.data?.[0] ??
       (Array.isArray(res) ? res[0] : res) ??
       null
    );
  }

await simularAtraso();
const db  = lerBancoMock();
  const rankAtual =
    db.ranks.find((rank) => rank.id === db.personagem.rank_id) ?? null; 
  
  return {
    ...db.personagem,
    ranks: rankAtual,
  };
}  

function hidratarInventarioMock(db) {
  return db.inventario
    .map((registro) => ({
      ...registro,
      itens: db.itens.find((item) => item.id === registro.item_id) || null,
    }))
    .filter((registro) => registro.itens !== null);
  }

export async function listarInventario(
    personagemId,
    { page = 1, limit = 10, tipo_efeito, quantidade_minima } = {},
) {
  if (!USE_MOCK) {
    const query = montarQuery({ page, limit, tipo_efeito, quantidade_minima });
    return apiRequest(`/personagens/${personagemId}/inventario${query}`);
  }

 await simularAtraso();
 const db = lerBancoMock() ;
  let lista = hidratarInventarioMock(db).filter(
    (reg) => reg.personagem_id === Number(personagemId),
  );

  if (tipo_efeito) {
    const termo = tipo_efeito.trim().toLowerCase();
    lista = lista.filter((reg) =>
      (reg.itens?.tipo_efeito || '' ).toLowerCase().includes(termo) ,
     ) ;
   }

  if (
    quantidade_minima !== undefined &&
    quantidade_minima !== null &&
    quantidade_minima !== ''
  )  {
    const minimo = Number(quantidade_minima);
     lista = lista.filter((reg) => (reg.quantidade ?? 1) >= minimo);
   } 

lista.sort((a, b) => a.id - b.id );

const pagina = Number(page) || 1;
const limite = Number(limit) || 10 ;
const inicio = (pagina - 1) * limite;

return {
    items: lista.slice(inicio, inicio + limite ),
    page: pagina,
    limit: limite ,
    total: lista.length, 
   }  ;
 }

export async function comprarItem(personagemId, { item_id, quantidade = 1 }) {
  if (!USE_MOCK) {
    return apiRequest(`/personagens/${personagemId}/inventario/comprar`, {
      method: 'POST',
      body: { item_id, quantidade },
    });
  }

await simularAtraso();
const db = lerBancoMock();
const qtd = Number(quantidade) || 1;
const idItem = Number(item_id);

if (qtd <= 0) {
    throw new ApiError(400, 'A quantidade a comprar deve ser maior que zero.');
}


if (db.personagem.id !== Number(personagemId)) {
    throw new ApiError(404, 'Personagem nao encontrado.');
}

const item = db.itens.find((entry) => entry.id === idItem);
  if (!item) {
    throw new ApiError(404, 'Item nao encontrado na loja.' );
}

if (item.tipo_efeito === 'EASTER_EGG') {
    throw new ApiError(
      400,
      'Itens lendarios do tipo Easter Egg nao estao disponiveis para compra.',
    );
}

const custoTotal = item.preco_moedas * qtd;
const saldoAtual = db.personagem.moedas ?? 0;

if (saldoAtual < custoTotal) {
    throw new ApiError(
      400,
      `Saldo insuficiente. O item custa ${custoTotal} moeda(s), mas o personagem possui apenas ${saldoAtual} moeda(s).`,
    );
}

const mochilaPersonagem = db.inventario.filter(
    (inv) => inv.personagem_id === Number(personagemId),
  );
const totalItensAtuais = mochilaPersonagem.reduce(
    (acc, curr) => acc + (curr.quantidade ?? 1),
    0,
);


if (totalItensAtuais + qtd > LIMITE_ITENS_NA_MAO) {
    throw new ApiError(
      400,
      `O personagem pode carregar no maximo ${LIMITE_ITENS_NA_MAO} itens no inventario. O inventario atual ja possui ${totalItensAtuais} item(ns).`,
    );
}


db.personagem.moedas = saldoAtual - custoTotal ;

let registroAtualizado;
const existente = mochilaPersonagem.find((inv) => inv.item_id  === idItem );

if (existente)  {
    existente.quantidade =  (existente.quantidade ?? 1) + qtd;
    registroAtualizado = { ...existente , itens: item };
  } else {
    const novoRegistro  = {
      id: gerarProximoId( db.inventario),
      personagem_id: Number(personagemId ),
      item_id: item.id ,
      quantidade: qtd,
    } ;
    db.inventario.push(novoRegistro);
     registroAtualizado = { ...novoRegistro, itens: item };
  }

 salvarBancoMock(db) ;

  return {
    mensagem : 'Item comprado com sucesso.',
    item: {
      id: item.id,
      nome: item.nome,
      preco_unitario: item.preco_moedas,
      quantidade_comprada: qtd,
       custo_total: custoTotal ,
    } ,
    moedas_atuais: db.personagem.moedas,
     total_itens_inventario: totalItensAtuais + qtd,
     inventario: registroAtualizado,
  };
}


export async function venderItem(
  personagemId,
   { item_id , inventario_id, quantidade = 1 },
) {
  if (!USE_MOCK) {
    return apiRequest( `/personagens/${personagemId}/inventario/vender`, {
      method: 'POST',
      body: {
        ...(item_id ?  { item_id } : {}) ,
        ...(inventario_id ? { inventario_id } : {}),
        quantidade,
      },
    } );
  }

   await simularAtraso();
   const db = lerBancoMock();
  const qtd = Number(quantidade) || 1;

  if (qtd <= 0) {
     throw new ApiError(400, 'E preciso ter um item para vender amigao.');
  }

  const indice = db.inventario.findIndex(
    (inv) =>
       inv.personagem_id === Number(personagemId) &&
        ((inventario_id && inv.id  === Number(inventario_id)) ||
        (item_id && inv.item_id ===  Number(item_id))),
  );



  if (indice === -1) {
     throw new ApiError(
       404,
      'Item nao encontrado.' ,
    ) ;
  }

const registro = db.inventario[indice];
const itemCatalogo = db.itens.find((entry) => entry.id === registro.item_id) ;


  if (!itemCatalogo) {
    throw new ApiError(404, 'Item nao encontrado no catalogo.');
 }


if (itemCatalogo.tipo_efeito === 'EASTER_EGG') {
    throw new ApiError(
      400,
      'Itens lendarios nao podem ser vendidos nem descartados :/',
    );
 }

const quantidadeAtual = registro.quantidade ?? 1;
  if (quantidadeAtual < qtd) {
    throw new ApiError(
      400,
      `Quantidade insuficiente no inventario. O personagem possui ${quantidadeAtual} unidade(s).`,
    );
  }

const valorUnitarioVenda = calcularValorVenda(itemCatalogo.preco_moedas);
const valorTotalRecebido = valorUnitarioVenda * qtd;
const quantidadeRestante = quantidadeAtual - qtd;

db.personagem.moedas = (db.personagem.moedas ?? 0) + valorTotalRecebido;

let inventarioRestante = null;
  if (quantidadeRestante > 0) {
    registro.quantidade = quantidadeRestante;
    inventarioRestante = { ...registro, itens: itemCatalogo };
  }else {
    db.inventario.splice(indice, 1);
 }

salvarBancoMock(db);

return {
    mensagem: 'Venda realizada com sucesso com 10% de imposto.',
    item_vendido: {
      id: itemCatalogo.id,
      nome: itemCatalogo.nome,
      preco_original: itemCatalogo.preco_moedas,
      valor_unitario_venda: valorUnitarioVenda,
      quantidade_vendida: qtd,
      valor_total_recebido: valorTotalRecebido,
    },
    moedas_atuais: db.personagem.moedas,
    quantidade_restante: quantidadeRestante,
    inventario: inventarioRestante,
  };
}


export async function descartarItem(personagemId, inventarioId) {
  if (!USE_MOCK) {
    return apiRequest(`/personagens/${personagemId}/inventario/${inventarioId}`, {
      method: 'DELETE',
    });
  }

await simularAtraso();
const db = lerBancoMock();
 const indice = db.inventario.findIndex(
    (inv) =>
      inv.id === Number(inventarioId) &&
      inv.personagem_id === Number(personagemId),
  );

if (indice === -1) {
    throw new ApiError(
      404,
      'Item nao encontrado no inventario deste personagem.',
    );
}

const registro = db.inventario[indice];
const itemCatalogo = db.itens.find((entry) => entry.id === registro.item_id);

 if (!itemCatalogo) {
    throw new ApiError(404, 'Item nao encontrado no catalogo.');
  }
  if (itemCatalogo.tipo_efeito === 'EASTER_EGG') {
    throw new ApiError(
      400,
      'Itens lendarios nao podem ser vendidos nem descartados :/',
    );
}

const valorReembolso = calcularValorVenda(itemCatalogo.preco_moedas);
const quantidadeAtual = registro.quantidade ?? 1;
const quantidadeRestante = quantidadeAtual - 1;

db.personagem.moedas = (db.personagem.moedas ?? 0) + valorReembolso;


let inventarioRestante = null;
  if (quantidadeRestante > 0) {
    registro.quantidade = quantidadeRestante;
    inventarioRestante = { ...registro, itens: itemCatalogo };
  }else {
    db.inventario.splice(indice, 1);
  }

  salvarBancoMock(db);

  if (quantidadeAtual > 1) {
    return {
      mensagem: 'Uma unidade do item foi vendida com 10% de imposto.',
      moedas_atuais: db.personagem.moedas,
      inventario: inventarioRestante,
    };
  }

  return {
    mensagem: 'Item vendido completamente da mochila com 10% de imposto.',
    moedas_atuais: db.personagem.moedas,
  };
}


export async function usarItem(
  personagemId,
  inventarioId,
 { sala_id , tentativa_id } = {},
)
 {
  if (!USE_MOCK){
    return apiRequest(
     `/personagens/${personagemId}/inventario/${inventarioId}/usar`,
     {
      method: 'POST',
      body: {
        ...(sala_id? { sala_id } : {}),
        ...(tentativa_id ? {tentativa_id}: {})
      },
     }
    )
  }

  await simularAtraso()
  const db = lerBancoMock()

  if ((db.personagem.vida_atual ?? 100) <= 0) {
    throw new ApiError(
      404,
      'Personagem foi de F(vida zerada). Nao e possivel usar item'
    )
  }

  const indice = db.inventario.findIndex(
    (inv) =>
      inv.id === Number(inventarioId) &&
    inv.personagem_id === Number(personagemId),
  );

  if(indice === -1) {
    throw new ApiError(
      404, 
      'Item nao encontrado no inventario :/'
    );
  }

  const registro = db.inventario[indice];
  const itemCatalogo = db.itens.find((entry) => entry.id === registro.item_id)

 if (!itemCatalogo) {
    throw new ApiError(404, 'Item nao encontrado no catalogo.');
  }

  if (itemCatalogo.tipo_efeito === 'EASTER_EGG') {
    throw new ApiError(
      400,
      'Itens lendarios (Easter Egg) sao comemorativos e nao podem ser utilizados.',
    );
  }

  const efeito = (itemCatalogo.tipo_efeito || '').toUpperCase();
  const valorEfeito = itemCatalogo.valor_efeito ?? 0;
  let vidaAtualizada = db.personagem.vida_atual ?? 100;
  let detalhe = '';

  if (
    efeito.includes('CURA') ||
    efeito.includes('VIDA') ||
    efeito.includes('HEAL')
  ) {
    const vidaMaxima = db.personagem.vida_maxima ?? 100;
    const cura = valorEfeito > 0 ? valorEfeito : 30;
    vidaAtualizada = Math.min(vidaAtualizada + cura, vidaMaxima);
    const recuperado = vidaAtualizada - (db.personagem.vida_atual ?? 100);
    db.personagem.vida_atual = vidaAtualizada;
    detalhe = `Recuperou ${recuperado} ponto(s) de vida. Vida atual: ${vidaAtualizada}/${vidaMaxima}.`;
  } else if (efeito.includes('PULO') || efeito.includes('SKIP')) {
    const pulos = valorEfeito > 0 ? valorEfeito : 1;
    detalhe = `Adicionou ${pulos} pulo(s) na tentativa ativa.`;
  } else if (efeito.includes('ELIMINA') || efeito.includes('CARTAS')) {
    const qtdEliminar = valorEfeito > 0 ? valorEfeito : 2;
    detalhe = `Elimina ate ${qtdEliminar} alternativas incorretas da questao atual.`;
  } else {
    detalhe = `Efeito '${itemCatalogo.tipo_efeito}' ativado com valor ${valorEfeito}.`;
  }

  const quantidadeAtual = registro.quantidade ?? 1;
  const quantidadeRestante = quantidadeAtual - 1;

  let inventarioRestante = null;
  if (quantidadeRestante > 0) {
    registro.quantidade = quantidadeRestante;
    inventarioRestante = { ...registro, itens: itemCatalogo };
  } else {
    db.inventario.splice(indice, 1);
  }

  salvarBancoMock(db);

  return {
    mensagem: `Item '${itemCatalogo.nome}' utilizado com sucesso 0_o`,
    efeito_aplicado: {
      item_id: itemCatalogo.id,
      nome: itemCatalogo.nome,
      tipo_efeito: itemCatalogo.tipo_efeito,
      valor_efeito: itemCatalogo.valor_efeito,
      detalhe,
    },
    vida_atual: vidaAtualizada,
    quantidade_restante: quantidadeRestante,
    inventario: inventarioRestante,
  };
}