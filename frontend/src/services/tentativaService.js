import { ApiError, USE_MOCK, apiRequest, montarQuery } from "./api.js";
import { gerarProximoId, salvarBancoMock, simularAtraso } from "./mockStore.js";
import { lerBancoComQuestoes } from "./questaoService.js";
import { lerBancoComSalas } from "./salaService.js";

const TENTATIVAS_INICIAIS = [
  { id: 1, sala_id: 2, personagem_id: 1, questao_atual_id: 3, status: "DERROTA", vida_restante: 0, acertos: 0, erros: 7, iniciado_em: "2026-11-20T14:00:00.000Z", finalizado_em: "2026-11-20T14:05:00.000Z" },
  { id: 2, sala_id: 4, personagem_id: 1, questao_atual_id: 8, status: "EM_ANDAMENTO", vida_restante: 60, acertos: 1, erros: 2, iniciado_em: "2026-11-28T10:30:00.000Z", finalizado_em: null },
];

function lerBancoComTentativas() {
  lerBancoComSalas();
  const db = lerBancoComQuestoes();

  if (!db.tentativas) {
    db.tentativas = TENTATIVAS_INICIAIS;
  }

  return db;
}

function tentativaCompleta(db, tentativa) {
  const listaPersonagens = db.personagens || [db.personagem];

  return {
    ...tentativa,
    salas_desafio: (db.salas || []).find((sala) => sala.id === tentativa.sala_id) || null,
    personagens: listaPersonagens.find((personagem) => personagem && personagem.id === tentativa.personagem_id) || null,
    quiz_questoes: db.questoes.find((questao) => questao.id === tentativa.questao_atual_id) || null,
  };
}

function acharTentativa(db, id) {
  const tentativa = db.tentativas.find((cadaTentativa) => cadaTentativa.id === Number(id));

  if (!tentativa) {
    throw new ApiError(404, "Tentativa de sala não encontrada.");
  }

  return tentativa;
}

export async function iniciarTentativa(salaId, personagemId) {
  if (!USE_MOCK) {
    return apiRequest("/tentativas", {
      method: "POST",
      body: { sala_id: salaId, personagem_id: personagemId },
    });
  }

  await simularAtraso();
  const db = lerBancoComTentativas();

  const jaVenceu = db.tentativas.find((tentativa) => {
    return tentativa.sala_id === salaId && tentativa.status === "VITORIA";
  });

  if (jaVenceu) {
    throw new ApiError(400, "Esta sala já foi concluida");
  }

  const questoesDaSala = db.questoes.filter((questao) => questao.sala_id === salaId);

  if (questoesDaSala.length === 0) {
    throw new ApiError(400, "Essa sala ainda não tem questões.");
  }

  const novaTentativa = {
    id: gerarProximoId(db.tentativas),
    sala_id: salaId,
    personagem_id: personagemId,
    questao_atual_id: questoesDaSala[0].id,
    status: "EM_ANDAMENTO",
    vida_restante: 100,
    acertos: 0,
    erros: 0,
    iniciado_em: new Date().toISOString(),
    finalizado_em: null,
  };

  db.tentativas.push(novaTentativa);
  salvarBancoMock(db);

  return novaTentativa;
}

export async function responderQuestao(tentativaId, questaoId, letra) {
  if (!USE_MOCK) {
    return apiRequest("/tentativas/responder", {
      method: "POST",
      body: { id: tentativaId, questao_id: questaoId, alternativa_escolhida: letra },
    });
  }

  await simularAtraso();
  const db = lerBancoComTentativas();
  const tentativa = db.tentativas.find((cadaTentativa) => cadaTentativa.id === tentativaId);

  if (!tentativa) {
    throw new ApiError(404, "Tentativa não encontrada.");
  }

  if (tentativa.status !== "EM_ANDAMENTO") {
    throw new ApiError(400, "Esta sala já foi concluida");
  }

  const questao = db.questoes.find((cadaQuestao) => cadaQuestao.id === questaoId);
  const sala = db.salas.find((cadaSala) => cadaSala.id === tentativa.sala_id);
  let dano = 0;

  if (questao.resposta_correta === letra) {
    tentativa.acertos = tentativa.acertos + 1;

    const questoesDaSala = db.questoes.filter((cadaQuestao) => cadaQuestao.sala_id === tentativa.sala_id);
    const posicao = questoesDaSala.findIndex((cadaQuestao) => cadaQuestao.id === questaoId);
    const proxima = questoesDaSala[posicao + 1];

    if (proxima) {
      tentativa.questao_atual_id = proxima.id;
    } else {
      tentativa.status = "VITORIA";
      tentativa.finalizado_em = new Date().toISOString();
    }
  } else {
    dano = sala ? sala.dano_base_erro : 10;
    tentativa.erros = tentativa.erros + 1;
    tentativa.vida_restante = tentativa.vida_restante - dano;

    if (tentativa.vida_restante <= 0) {
      tentativa.vida_restante = 0;
      tentativa.status = "DERROTA";
      tentativa.finalizado_em = new Date().toISOString();
    }
  }

  salvarBancoMock(db);

  return {
    dano_sofrido: dano,
    vida_restante: tentativa.vida_restante,
    status: tentativa.status,
    questao_atual_id: tentativa.questao_atual_id,
    acertos: tentativa.acertos,
  };
}

export async function listarTentativas({ page = 1, limit = 10, sala_id, personagem_id, status } = {}) {
  if (!USE_MOCK) {
    const query = montarQuery({ page, limit, sala_id, personagem_id, status });
    return apiRequest("/tentativas" + query);
  }

  await simularAtraso();
  const db = lerBancoComTentativas();

  let lista = [...db.tentativas].reverse();

  if (sala_id) {
    lista = lista.filter((tentativa) => tentativa.sala_id === Number(sala_id));
  }

  if (personagem_id) {
    lista = lista.filter((tentativa) => tentativa.personagem_id === Number(personagem_id));
  }

  if (status) {
    lista = lista.filter((tentativa) => tentativa.status === status);
  }

  const inicio = (page - 1) * limit;

  return {
    items: lista.slice(inicio, inicio + limit).map((tentativa) => tentativaCompleta(db, tentativa)),
    page: page,
    limit: limit,
    total: lista.length,
  };
}

export async function buscarTentativa(id) {
  if (!USE_MOCK) {
    return apiRequest("/tentativas/" + id);
  }

  await simularAtraso();
  const db = lerBancoComTentativas();

  return tentativaCompleta(db, acharTentativa(db, id));
}

export async function atualizarTentativa(id, dados) {
  if (!USE_MOCK) {
    return apiRequest("/tentativas/" + id, { method: "PATCH", body: dados });
  }

  await simularAtraso();
  const db = lerBancoComTentativas();
  const tentativa = acharTentativa(db, id);

  Object.assign(tentativa, dados);
  salvarBancoMock(db);

  return tentativaCompleta(db, tentativa);
}

export async function removerTentativa(id) {
  if (!USE_MOCK) {
    return apiRequest("/tentativas/" + id, { method: "DELETE" });
  }

  await simularAtraso();
  const db = lerBancoComTentativas();
  const tentativa = acharTentativa(db, id);

  db.tentativas = db.tentativas.filter((cadaTentativa) => cadaTentativa.id !== tentativa.id);
  salvarBancoMock(db);

  return { mensagem: "Tentativa de sala removida com sucesso." };
}
