import { ApiError, USE_MOCK, apiRequest, montarQuery } from './api.js'
import { lerBancoMock, salvarBancoMock, simularAtraso, gerarProximoId } from './mockStore.js'

const DISCIPLINAS_INICIAIS = [
  { id: 1, nome: 'Back-end', descricao: 'APIs REST e regras de negócio', ativo: true },
  { id: 2, nome: 'Front-end', descricao: 'Interfaces web com React', ativo: true },
  { id: 3, nome: 'Dados', descricao: 'Modelagem e consultas SQL', ativo: true },
  { id: 4, nome: 'Segurança', descricao: 'Autenticação e proteção de dados', ativo: true },
]

function lerBancoComDisciplinas() {
  const db = lerBancoMock()

  if (!db.disciplinas) {
    db.disciplinas = DISCIPLINAS_INICIAIS
    salvarBancoMock(db)
  }

  return db
}

export async function listarDisciplinas({ page = 1, limit = 10, nome, ativo } = {}) {
  if (!USE_MOCK) {
    const query = montarQuery({ page, limit, nome, ativo })
    return apiRequest(`/disciplinas${query}`)
  }

  await simularAtraso()
  const db = lerBancoComDisciplinas()
  let lista = [...db.disciplinas]

  if (nome) {
    const termo = nome.trim().toLowerCase()
    lista = lista.filter((d) => d.nome.toLowerCase().includes(termo))
  }

  if (ativo !== undefined && ativo !== null && ativo !== '') {
    const estado = ativo === true || ativo === 'true'
    lista = lista.filter((d) => Boolean(d.ativo) === estado)
  }

  lista.sort((a, b) => a.nome.localeCompare(b.nome))

  const pagina = Number(page) || 1
  const limite = Number(limit) || 10
  const inicio = (pagina - 1) * limite
  const total = lista.length

  return {
    dados: lista.slice(inicio, inicio + limite),
    total,
    page: pagina,
    limit: limite,
    totalPaginas: Math.ceil(total / limite),
  }
}

export async function criarDisciplina(dados) {
  if (!USE_MOCK) {
    return apiRequest('/disciplinas', {
      method: 'POST',
      body: {
        nome: dados.nome.trim(),
        descricao: dados.descricao ? dados.descricao.trim() : '',
        ativo: dados.ativo !== undefined ? Boolean(dados.ativo) : true,
      },
    })
  }

  await simularAtraso()
  const db = lerBancoComDisciplinas()
  const nomeLimpo = dados.nome.trim()

  const existe = db.disciplinas.find(
    (d) => d.nome.toLowerCase() === nomeLimpo.toLowerCase(),
  )
  if (existe) {
    throw new ApiError(400, `A disciplina "${nomeLimpo}" já está cadastrada.`)
  }

  const nova = {
    id: gerarProximoId(db.disciplinas),
    nome: nomeLimpo,
    descricao: dados.descricao ? dados.descricao.trim() : '',
    ativo: dados.ativo !== undefined ? Boolean(dados.ativo) : true,
  }

  db.disciplinas.push(nova)
  salvarBancoMock(db)
  return nova
}

export async function atualizarDisciplina(id, dados) {
  if (!USE_MOCK) {
    return apiRequest(`/disciplinas/${id}`, {
      method: 'PATCH',
      body: {
        ...(dados.nome !== undefined ? { nome: dados.nome.trim() } : {}),
        ...(dados.descricao !== undefined ? { descricao: dados.descricao.trim() } : {}),
        ...(dados.ativo !== undefined ? { ativo: Boolean(dados.ativo) } : {}),
      },
    })
  }

  await simularAtraso()
  const db = lerBancoComDisciplinas()
  const indice = db.disciplinas.findIndex((d) => d.id === Number(id))

  if (indice === -1) {
    throw new ApiError(404, `Disciplina com o ID ${id} não foi encontrada.`)
  }

  if (dados.nome !== undefined) {
    const nomeLimpo = dados.nome.trim()
    const conflito = db.disciplinas.find(
      (d) => d.id !== Number(id) && d.nome.toLowerCase() === nomeLimpo.toLowerCase(),
    )
    if (conflito) {
      throw new ApiError(400, `A disciplina "${nomeLimpo}" já está cadastrada.`)
    }
  }

  db.disciplinas[indice] = {
    ...db.disciplinas[indice],
    ...(dados.nome !== undefined ? { nome: dados.nome.trim() } : {}),
    ...(dados.descricao !== undefined ? { descricao: dados.descricao.trim() } : {}),
    ...(dados.ativo !== undefined ? { ativo: Boolean(dados.ativo) } : {}),
  }

  salvarBancoMock(db)
  return db.disciplinas[indice]
}

export async function removerDisciplina(id) {
  if (!USE_MOCK) {
    return apiRequest(`/disciplinas/${id}`, {
      method: 'DELETE',
    })
  }

  await simularAtraso()
  const db = lerBancoComDisciplinas()
  const indice = db.disciplinas.findIndex((d) => d.id === Number(id))

  if (indice === -1) {
    throw new ApiError(404, `Disciplina com o ID ${id} não foi encontrada.`)
  }

  db.disciplinas.splice(indice, 1)
  salvarBancoMock(db)
  return { mensagem: `Disciplina com o ID ${id} foi removida com sucesso.` }
}
