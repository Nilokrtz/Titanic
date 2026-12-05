import { ApiError, USE_MOCK, apiRequest, montarQuery } from "./api.js";
import { gerarProximoId, lerBancoMock, salvarBancoMock, simularAtraso } from "./mockStore.js";

const QUESTOES_INICIAIS = [
  { id: 1, sala_id: 1, topico_atributo: "back_end", enunciado: "Qual método HTTP é utilizado para criação de novos recursos?", opcao_a: "GET", opcao_b: "POST", opcao_c: "PUT", opcao_d: "DELETE", resposta_correta: "B", dica_texto: "É o método que o cadastro usa." },
  { id: 2, sala_id: 1, topico_atributo: "back_end", enunciado: "Qual código de status indica que um recurso foi criado?", opcao_a: "200 OK", opcao_b: "201 Created", opcao_c: "204 No Content", opcao_d: "404 Not Found", resposta_correta: "B", dica_texto: "Vem logo depois do 200." },
  { id: 3, sala_id: 2, topico_atributo: "seguranca", enunciado: "Para que serve guardar o hash da senha?", opcao_a: "Deixar a senha curta", opcao_b: "Ninguém lê a senha se o banco vazar", opcao_c: "Login mais rápido", opcao_d: "Mostrar a senha depois", resposta_correta: "B", dica_texto: "Pense no banco sendo roubado." },
  { id: 4, sala_id: 2, topico_atributo: "seguranca", enunciado: "Qual ataque roda comandos no banco por um campo de texto?", opcao_a: "XSS", opcao_b: "DDoS", opcao_c: "SQL Injection", opcao_d: "Phishing", resposta_correta: "C", dica_texto: "Tem o nome da linguagem do banco." },
  { id: 5, sala_id: 3, topico_atributo: "front_end", enunciado: "Qual hook guarda um valor que redesenha a tela?", opcao_a: "useEffect", opcao_b: "useState", opcao_c: "useParams", opcao_d: "useRef", resposta_correta: "B", dica_texto: "A vida do personagem usa ele." },
  { id: 6, sala_id: 3, topico_atributo: "front_end", enunciado: "No JSX, qual atributo substitui o class?", opcao_a: "class", opcao_b: "className", opcao_c: "style", opcao_d: "id", resposta_correta: "B", dica_texto: "Tem Name no final." },
  { id: 7, sala_id: 4, topico_atributo: "dados", enunciado: "Qual comando SQL busca registros?", opcao_a: "INSERT", opcao_b: "UPDATE", opcao_c: "SELECT", opcao_d: "DELETE", resposta_correta: "C", dica_texto: "Você seleciona o que quer ver." },
  { id: 8, sala_id: 4, topico_atributo: "dados", enunciado: "Qual medida é o valor que mais se repete?", opcao_a: "Média", opcao_b: "Mediana", opcao_c: "Moda", opcao_d: "Desvio padrão", resposta_correta: "C", dica_texto: "O que está na moda aparece mais." },
  { id: 9, sala_id: 5, topico_atributo: "ia", enunciado: "Como se chama quando a IA inventa uma resposta?", opcao_a: "Alucinação", opcao_b: "Compilação", opcao_c: "Indexação", opcao_d: "Cache", resposta_correta: "A", dica_texto: "Parece que ela está sonhando." },
  { id: 10, sala_id: 5, topico_atributo: "ia", enunciado: "Os dados usados para ensinar um modelo são os dados de...", opcao_a: "Backup", opcao_b: "Treino", opcao_c: "Log", opcao_d: "Sessão", resposta_correta: "B", dica_texto: "Igual academia." },
  { id: 11, sala_id: 6, topico_atributo: "logica", enunciado: "Quanto vale true && false?", opcao_a: "true", opcao_b: "false", opcao_c: "null", opcao_d: "undefined", resposta_correta: "B", dica_texto: "Os dois precisam ser verdade." },
  { id: 12, sala_id: 6, topico_atributo: "logica", enunciado: "Quantas vezes roda for (let i = 0; i < 3; i++)?", opcao_a: "2", opcao_b: "3", opcao_c: "4", opcao_d: "Infinito", resposta_correta: "B", dica_texto: "Conte 0, 1, 2." },
  { id: 13, sala_id: 7, topico_atributo: "back_end", enunciado: "Qual status HTTP todo dev quer ver?", opcao_a: "404", opcao_b: "500", opcao_c: "200", opcao_d: "418", resposta_correta: "C", dica_texto: "Está no nome do jogo." },
  { id: 14, sala_id: 7, topico_atributo: "back_end", enunciado: "Qual método HTTP atualiza só uma parte do recurso?", opcao_a: "PUT", opcao_b: "PATCH", opcao_c: "POST", opcao_d: "GET", resposta_correta: "B", dica_texto: "Parece um remendo." },
];

export function lerBancoComQuestoes() {
  const db = lerBancoMock();

  if (!db.questoes) {
    db.questoes = QUESTOES_INICIAIS;
    salvarBancoMock(db);
  }

  return db;
}

export async function buscarQuestao(id) {
  if (!USE_MOCK) {
    return apiRequest("/questoes/" + id + "/jogar");
  }

  await simularAtraso();
  const db = lerBancoComQuestoes();
  const questao = db.questoes.find((cadaQuestao) => cadaQuestao.id === Number(id));

  if (!questao) {
    throw new ApiError(404, "Questão não encontrada.");
  }

  return {
    id: questao.id,
    sala_id: questao.sala_id,
    topico_atributo: questao.topico_atributo,
    enunciado: questao.enunciado,
    opcao_a: questao.opcao_a,
    opcao_b: questao.opcao_b,
    opcao_c: questao.opcao_c,
    opcao_d: questao.opcao_d,
    dica_texto: questao.dica_texto,
  };
}

function questaoComSala(db, questao) {
  let sala = null;

  if (db.salas) {
    sala = db.salas.find((cadaSala) => cadaSala.id === questao.sala_id);
  }

  return { ...questao, salas_desafio: sala };
}

function verificarSala(db, salaId) {
  if (db.salas && !db.salas.find((sala) => sala.id === salaId)) {
    throw new ApiError(404, "A sala de desafio informada não foi encontrada.");
  }
}

function dadosParaBanco(dados) {
  const { topico_questao, ...resto } = dados;

  if (topico_questao) {
    return { ...resto, topico_atributo: topico_questao };
  }

  return resto;
}

export async function listarQuestoes({ page = 1, limit = 10, sala_id, topico_questao, enunciado } = {}) {
  if (!USE_MOCK) {
    const query = montarQuery({ page, limit, sala_id, topico_questao, enunciado });
    return apiRequest("/questoes" + query);
  }

  await simularAtraso();
  const db = lerBancoComQuestoes();

  let lista = db.questoes;

  if (sala_id) {
    lista = lista.filter((questao) => questao.sala_id === Number(sala_id));
  }

  if (topico_questao) {
    lista = lista.filter((questao) => questao.topico_atributo === topico_questao);
  }

  if (enunciado) {
    lista = lista.filter((questao) => questao.enunciado.toLowerCase().includes(enunciado.toLowerCase()));
  }

  const inicio = (page - 1) * limit;

  return {
    items: lista.slice(inicio, inicio + limit).map((questao) => questaoComSala(db, questao)),
    page: page,
    limit: limit,
    total: lista.length,
  };
}

export async function criarQuestao(dados) {
  if (!USE_MOCK) {
    return apiRequest("/questoes", { method: "POST", body: dados });
  }

  await simularAtraso();
  const db = lerBancoComQuestoes();
  verificarSala(db, dados.sala_id);

  const novaQuestao = { id: gerarProximoId(db.questoes), ...dadosParaBanco(dados) };
  db.questoes.push(novaQuestao);
  salvarBancoMock(db);

  return novaQuestao;
}

export async function atualizarQuestao(id, dados) {
  if (!USE_MOCK) {
    return apiRequest("/questoes/" + id, { method: "PATCH", body: dados });
  }

  await simularAtraso();
  const db = lerBancoComQuestoes();
  const questao = db.questoes.find((cadaQuestao) => cadaQuestao.id === Number(id));

  if (!questao) {
    throw new ApiError(404, "Questão não encontrada.");
  }

  verificarSala(db, dados.sala_id);
  Object.assign(questao, dadosParaBanco(dados));
  salvarBancoMock(db);

  return questao;
}

export async function removerQuestao(id) {
  if (!USE_MOCK) {
    return apiRequest("/questoes/" + id, { method: "DELETE" });
  }

  await simularAtraso();
  const db = lerBancoComQuestoes();
  const questao = db.questoes.find((cadaQuestao) => cadaQuestao.id === Number(id));

  if (!questao) {
    throw new ApiError(404, "Questão não encontrada.");
  }

  db.questoes = db.questoes.filter((cadaQuestao) => cadaQuestao.id !== questao.id);
  salvarBancoMock(db);

  return { mensagem: "Quiz removido com sucesso." };
}