import { ApiError, USE_MOCK, apiRequest, montarQuery } from './api.js'
import { lerBancoMock, salvarBancoMock, simularAtraso, gerarProximoId } from './mockStore.js'

const ESPECIALIZACOES_MOCK = [
  { id: 1, nome: 'back_end' },
  { id: 2, nome: 'front_end' },
  { id: 3, nome: 'dados' },
  { id: 4, nome: 'seguranca' },
  { id: 5, nome: 'ia' },
]

function lerBancoComPersonagens() {
  const db = lerBancoMock()

  if (!db.personagens) {
    db.personagens = [
      {
        ...db.personagem,
        usuario_id: 1,
        especializacao_id: 1,
      },
    ]
    salvarBancoMock(db)
  }

  return db
}

export async function buscarMeuPersonagem() {
  if (!USE_MOCK) {
    const resposta = await apiRequest('/personagens/me')
    return resposta.items[0]
  }

  await simularAtraso()
  const db = lerBancoComPersonagens()
  return db.personagens[0] || db.personagem
}

export async function listarEspecializacoes() {
  if (!USE_MOCK) {
    return apiRequest('/especializacoes?page=1&limit=50')
  }

  await simularAtraso()
  return {
    items: ESPECIALIZACOES_MOCK,
    page: 1,
    limit: 50,
    total: ESPECIALIZACOES_MOCK.length,
  }
}

export async function listarPersonagens({ page = 1, limit = 10, nome, especializacao_id } = {}) {
  if (!USE_MOCK) {
    const query = montarQuery({ page, limit, nome, especializacao_id })
    return apiRequest(`/personagens${query}`)
  }

  await simularAtraso()
  const db = lerBancoComPersonagens()
  let lista = [...db.personagens]

  if (nome) {
    const termo = nome.trim().toLowerCase()
    lista = lista.filter((p) => p.nome.toLowerCase().includes(termo))
  }

  if (especializacao_id !== undefined && especializacao_id !== null && especializacao_id !== '') {
    lista = lista.filter((p) => p.especializacao_id === Number(especializacao_id))
  }

  const pagina = Number(page) || 1
  const limite = Number(limit) || 10
  const inicio = (pagina - 1) * limite

  return {
    items: lista.slice(inicio, inicio + limite),
    page: pagina,
    limit: limite,
    total: lista.length,
  }
}

export async function criarPersonagem(dados) {
  if (!USE_MOCK) {
    return apiRequest('/personagens', {
      method: 'POST',
      body: {
        nome: dados.nome,
        especializacao_id: Number(dados.especializacao_id),
      },
    })
  }

  await simularAtraso()
  const db = lerBancoComPersonagens()
  const nomeLimpo = dados.nome.trim()

  const jaExiste = db.personagens.find(
    (p) => p.nome.toLowerCase() === nomeLimpo.toLowerCase(),
  )
  if (jaExiste) {
    throw new ApiError(409, 'Nome de personagem já cadastrado.')
  }

  const novo = {
    id: gerarProximoId(db.personagens),
    nome: nomeLimpo,
    usuario_id: 1,
    especializacao_id: Number(dados.especializacao_id),
    rank_id: 1,
    xp_atual: 0,
    vida_maxima: 100,
    vida_atual: 100,
    moedas: 0,
  }

  db.personagens.push(novo)
  salvarBancoMock(db)
  return novo
}

export async function atualizarPersonagem(id, dados) {
  if (!USE_MOCK) {
    return apiRequest(`/personagens/${id}`, {
      method: 'PATCH',
      body: { nome: dados.nome },
    })
  }

  await simularAtraso()
  const db = lerBancoComPersonagens()
  const indice = db.personagens.findIndex((p) => p.id === Number(id))

  if (indice === -1) {
    throw new ApiError(404, 'Personagem não encontrado.')
  }

  const nomeLimpo = dados.nome.trim()
  const conflito = db.personagens.find(
    (p) => p.id !== Number(id) && p.nome.toLowerCase() === nomeLimpo.toLowerCase(),
  )
  if (conflito) {
    throw new ApiError(409, 'Nome de personagem já cadastrado.')
  }

  db.personagens[indice] = {
    ...db.personagens[indice],
    nome: nomeLimpo,
  }

  salvarBancoMock(db)
  return db.personagens[indice]
}

export async function removerPersonagem(id) {
  if (!USE_MOCK) {
    return apiRequest(`/personagens/${id}`, {
      method: 'DELETE',
    })
  }

  await simularAtraso()
  const db = lerBancoComPersonagens()
  const indice = db.personagens.findIndex((p) => p.id === Number(id))

  if (indice === -1) {
    throw new ApiError(404, 'Personagem não encontrado.')
  }

  db.personagens.splice(indice, 1)
  salvarBancoMock(db)
  return null
}
