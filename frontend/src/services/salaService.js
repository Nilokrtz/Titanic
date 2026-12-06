import { ApiError, USE_MOCK, apiRequest, montarQuery } from "./api.js";
import { gerarProximoId, lerBancoMock, salvarBancoMock, simularAtraso } from "./mockStore.js";
import { lerBancoComQuestoes } from "./questaoService.js";

const SALAS_INICIAIS = [
  { id: 1, numero_sala: 316, nome: "Sala - Back-end", chefe_nome: "Sildenir", materia_foco: "back_end", xp_recompensa: 100, moedas_recompensa: 50, dano_base_erro: 10, rank_minimo_id: 1, boss_final: false },
  { id: 2, numero_sala: 317, nome: "Sala - Segurança", chefe_nome: "Emilio", materia_foco: "seguranca", xp_recompensa: 50, moedas_recompensa: 50, dano_base_erro: 15, rank_minimo_id: 2, boss_final: false },
  { id: 3, numero_sala: 318, nome: "Sala - Front-end", chefe_nome: "Eduardo", materia_foco: "front_end", xp_recompensa: 100, moedas_recompensa: 60, dano_base_erro: 15, rank_minimo_id: 2, boss_final: false },
  { id: 4, numero_sala: 319, nome: "Sala - Dados", chefe_nome: "Eevee", materia_foco: "dados", xp_recompensa: 120, moedas_recompensa: 70, dano_base_erro: 20, rank_minimo_id: 3, boss_final: false },
  { id: 5, numero_sala: 320, nome: "Sala - IA", chefe_nome: "Gabriel", materia_foco: "ia", xp_recompensa: 150, moedas_recompensa: 80, dano_base_erro: 20, rank_minimo_id: 3, boss_final: false },
  { id: 6, numero_sala: 321, nome: "Sala - Lógica", chefe_nome: "Cavalo", materia_foco: "logica", xp_recompensa: 180, moedas_recompensa: 90, dano_base_erro: 25, rank_minimo_id: 4, boss_final: false },
  { id: 7, numero_sala: 322, nome: "Sala do Boss Final", chefe_nome: "Diego", materia_foco: "logica", xp_recompensa: 300, moedas_recompensa: 150, dano_base_erro: 30, rank_minimo_id: 4, boss_final: true },
];

export function lerBancoComSalas() {
  const db = lerBancoMock();

  if (!db.salas) {
    db.salas = SALAS_INICIAIS;
    salvarBancoMock(db);
  }

  return db;
}

export async function listarSalas({ page = 1, limit = 10, nome, materia_foco } = {}) {
  if (!USE_MOCK) {
    const query = montarQuery({ page, limit, nome, materia_foco });
    return apiRequest("/salas" + query);
  }

  await simularAtraso();
  const db = lerBancoComSalas();

  let lista = db.salas;

  if (nome) {
    lista = lista.filter((sala) => sala.nome.toLowerCase().includes(nome.toLowerCase()));
  }

  if (materia_foco) {
    lista = lista.filter((sala) => sala.materia_foco === materia_foco);
  }

  lista = [...lista].sort((a, b) => a.numero_sala - b.numero_sala);

  const inicio = (page - 1) * limit;

  return {
    items: lista.slice(inicio, inicio + limit),
    page: page,
    limit: limit,
    total: lista.length,
  };
}

export async function buscarSala(id) {
  if (!USE_MOCK) {
    return apiRequest("/salas/" + id);
  }

  await simularAtraso();
  const db = lerBancoComSalas();
  const sala = db.salas.find((cadaSala) => cadaSala.id === Number(id));

  if (!sala) {
    throw new ApiError(404, "Sala não encontrada.");
  }

  const questoes = lerBancoComQuestoes().questoes.filter((questao) => questao.sala_id === sala.id);

  return { ...sala, _count: { quiz_questoes: questoes.length } };
}

export async function criarSala(dados) {
  if (!USE_MOCK) {
    return apiRequest("/salas", { method: "POST", body: dados });
  }

  await simularAtraso();
  const db = lerBancoComSalas();

  const repetida = db.salas.find((sala) => sala.numero_sala === dados.numero_sala);
  if (repetida) {
    throw new ApiError(400, "A sala já está cadastrada.");
  }

  const novaSala = { id: gerarProximoId(db.salas), boss_final: false, ...dados };
  db.salas.push(novaSala);
  salvarBancoMock(db);

  return novaSala;
}

export async function atualizarSala(id, dados) {
  if (!USE_MOCK) {
    return apiRequest("/salas/" + id, { method: "PATCH", body: dados });
  }

  await simularAtraso();
  const db = lerBancoComSalas();
  const sala = db.salas.find((cadaSala) => cadaSala.id === Number(id));

  if (!sala) {
    throw new ApiError(404, "Sala de desafio não foi encontrada");
  }

  const repetida = db.salas.find((outra) => outra.numero_sala === dados.numero_sala && outra.id !== sala.id);
  if (repetida) {
    throw new ApiError(400, "Essa sala já está cadastrada em outra sala.");
  }

  Object.assign(sala, dados);
  salvarBancoMock(db);

  return sala;
}

export async function removerSala(id) {
  if (!USE_MOCK) {
    return apiRequest("/salas/" + id, { method: "DELETE" });
  }

  await simularAtraso();
  const db = lerBancoComSalas();
  const sala = db.salas.find((cadaSala) => cadaSala.id === Number(id));

  if (!sala) {
    throw new ApiError(404, "Sala de desafio não foi encontrada");
  }

  db.salas = db.salas.filter((cadaSala) => cadaSala.id !== sala.id);

  if (db.questoes) {
    db.questoes = db.questoes.filter((questao) => questao.sala_id !== sala.id);
  }
  salvarBancoMock(db);

  return { mensagem: "Sala de desafio removida com sucesso." };
}

export async function listarTentativasVitoria(personagemId) {
  if (!USE_MOCK) {
    return apiRequest("/personagens/" + personagemId + "/tentativas?status=VITORIA&limit=100");
  }

  await simularAtraso();
  const db = lerBancoMock();
  const tentativas = (db.tentativas || []).filter(
    (t) => t.personagem_id === Number(personagemId) && t.status === "VITORIA",
  );

  return {
    items: tentativas,
    page: 1,
    limit: 100,
    total: tentativas.length,
  };
}
