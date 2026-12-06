export function formatarTopico(texto) {
  if (!texto) {
    return "";
  }

  return texto.replace("_", "-").toUpperCase();
}

export function montarQuestao(questao) {
  const todas = [
    { letra: "A", texto: questao.opcao_a },
    { letra: "B", texto: questao.opcao_b },
    { letra: "C", texto: questao.opcao_c },
    { letra: "D", texto: questao.opcao_d },
  ];

  const alternativas = todas.filter((alternativa) => alternativa.texto);

  return {
    id: questao.id,
    topico: formatarTopico(questao.topico_atributo),
    enunciado: questao.enunciado,
    dica: questao.dica_texto,
    alternativas: alternativas,
  };
}

export const TOPICOS = [
  { valor: "back_end", texto: "Back-end" },
  { valor: "front_end", texto: "Front-end" },
  { valor: "seguranca", texto: "Segurança" },
  { valor: "dados", texto: "Dados" },
  { valor: "ia", texto: "IA" },
  { valor: "logica", texto: "Lógica" },
];

export const LETRAS = [
  { valor: "A", texto: "A" },
  { valor: "B", texto: "B" },
  { valor: "C", texto: "C" },
  { valor: "D", texto: "D" },
];

function alternativasRepetidas(valor, valores) {
  const textos = [valores.opcao_a, valores.opcao_b, valores.opcao_c, valores.opcao_d].map((texto) => texto.trim().toLowerCase());

  for (let i = 0; i < textos.length; i++) {
    for (let j = i + 1; j < textos.length; j++) {
      if (textos[i] !== "" && textos[i] === textos[j]) {
        return "Duas alternativas estão iguais.";
      }
    }
  }

  return "";
}

export function camposQuestao(opcoesSalas) {
  return [
    { nome: "sala_id", rotulo: "Sala", tipo: "select", obrigatorio: true, opcoes: opcoesSalas },
    { nome: "topico_questao", rotulo: "Tópico", tipo: "select", obrigatorio: true, opcoes: TOPICOS },
    { nome: "enunciado", rotulo: "Enunciado", tipo: "textarea", obrigatorio: true },
    { nome: "opcao_a", rotulo: "Alternativa A", tipo: "texto", obrigatorio: true, tamanhoMaximo: 255 },
    { nome: "opcao_b", rotulo: "Alternativa B", tipo: "texto", obrigatorio: true, tamanhoMaximo: 255 },
    { nome: "opcao_c", rotulo: "Alternativa C", tipo: "texto", obrigatorio: true, tamanhoMaximo: 255 },
    { nome: "opcao_d", rotulo: "Alternativa D", tipo: "texto", obrigatorio: true, tamanhoMaximo: 255 },
    { nome: "resposta_correta", rotulo: "Resposta correta", tipo: "select", obrigatorio: true, opcoes: LETRAS, validar: alternativasRepetidas },
    { nome: "dica_texto", rotulo: "Dica", tipo: "texto" },
  ];
}

export function questaoParaFormulario(questao) {
  if (!questao) {
    return {
      sala_id: "",
      topico_questao: "",
      enunciado: "",
      opcao_a: "",
      opcao_b: "",
      opcao_c: "",
      opcao_d: "",
      resposta_correta: "",
      dica_texto: "",
    };
  }

  return {
    sala_id: questao.sala_id ? String(questao.sala_id) : "",
    topico_questao: questao.topico_atributo || "",
    enunciado: questao.enunciado || "",
    opcao_a: questao.opcao_a || "",
    opcao_b: questao.opcao_b || "",
    opcao_c: questao.opcao_c || "",
    opcao_d: questao.opcao_d || "",
    resposta_correta: questao.resposta_correta || "",
    dica_texto: questao.dica_texto || "",
  };
}

export function formularioParaQuestao(valores) {
  return {
    sala_id: Number(valores.sala_id),
    topico_questao: valores.topico_questao,
    enunciado: valores.enunciado.trim(),
    opcao_a: valores.opcao_a.trim(),
    opcao_b: valores.opcao_b.trim(),
    opcao_c: valores.opcao_c.trim(),
    opcao_d: valores.opcao_d.trim(),
    resposta_correta: valores.resposta_correta,
    dica_texto: valores.dica_texto.trim() || undefined,
  };
}