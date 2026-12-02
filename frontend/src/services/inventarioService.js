import { USE_MOCK, apiRequest, montarQuery } from './api.js';
import { lerBancoMock, simularAtraso } from './mockStore.js';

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