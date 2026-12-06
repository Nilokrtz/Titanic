export const STATUS_TENTATIVA = [
  { valor: "EM_ANDAMENTO", texto: "Em andamento" },
  { valor: "VITORIA", texto: "Vitória" },
  { valor: "DERROTA", texto: "Derrota" },
];

export function formatarData(texto) {
  if (!texto) {
    return "-";
  }

  return new Date(texto).toLocaleString("pt-BR");
}

export function nomeDaSala(tentativa) {
  if (!tentativa.salas_desafio) {
    return "-";
  }

  return tentativa.salas_desafio.numero_sala + " - " + tentativa.salas_desafio.nome;
}

export function nomeDoPersonagem(tentativa) {
  if (!tentativa.personagens) {
    return "-";
  }

  return tentativa.personagens.nome;
}

export function tentativaParaDetalhe(tentativa) {
  let questaoAtual = "-";
  if (tentativa.quiz_questoes) {
    questaoAtual = tentativa.quiz_questoes.enunciado;
  }

  return {
    id: tentativa.id,
    sala: nomeDaSala(tentativa),
    personagem: nomeDoPersonagem(tentativa),
    status: tentativa.status,
    vida_restante: tentativa.vida_restante,
    acertos: tentativa.acertos,
    erros: tentativa.erros,
    questao_atual: questaoAtual,
    iniciado_em: formatarData(tentativa.iniciado_em),
    finalizado_em: formatarData(tentativa.finalizado_em),
  };
}

export const camposTentativa = [
  { nome: "status", rotulo: "Status", tipo: "select", obrigatorio: true, opcoes: STATUS_TENTATIVA },
  { nome: "vida_restante", rotulo: "Vida restante", tipo: "numero", obrigatorio: true, minimo: 0, maximo: 100 },
  { nome: "acertos", rotulo: "Acertos", tipo: "numero", obrigatorio: true, minimo: 0 },
  { nome: "erros", rotulo: "Erros", tipo: "numero", obrigatorio: true, minimo: 0 },
];

export function tentativaParaFormulario(tentativa) {
  if (!tentativa) {
    return { status: "", vida_restante: "", acertos: "", erros: "" };
  }

  return {
    status: tentativa.status || "",
    vida_restante: String(tentativa.vida_restante),
    acertos: String(tentativa.acertos || 0),
    erros: String(tentativa.erros || 0),
  };
}

export function formularioParaTentativa(valores) {
  return {
    status: valores.status,
    vida_restante: Number(valores.vida_restante),
    acertos: Number(valores.acertos),
    erros: Number(valores.erros),
  };
}