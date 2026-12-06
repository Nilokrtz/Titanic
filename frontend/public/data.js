const data = {
  boss: {
    nome: "EDUARDO, o monitor",
    sprite: "img/diego_esfinge.jpeg",
    fala: "Mostre que domina REST, estagiário...",
    restantes: 6,
    total: 10,
  },

  questao: {
    topico: "BACK-END",
    enunciado: "Qual método HTTP é utilizado para criação de novos recursos?",
    alternativas: [
      { letra: "A", texto: "GET" },
      { letra: "B", texto: "POST" },
      { letra: "C", texto: "PUT" },
      { letra: "D", texto: "DELETE" },
    ],
    correta: "B",
    dica: "É o método que o cadastro usa.",
  },

  personagem: {
    nome: "Gabriel",
    avatar: "img/diego_esfinge.jpeg", 
    sprite: "img/diego_esfinge.jpeg",
    fraqueza: "Front-end",
    rank: "Estagiário",
    vida_atual: 50,
    vida_maxima: 100,
    moedas: 50,
    xp_atual: 40,
    itens_mao: [
      { nome: "Poção de Vida", imagem: "img/diego_esfinge.jpeg", valor_efeito: 30 },
      { nome: "Poção de Vida", imagem: "img/diego_esfinge.jpeg", valor_efeito: 30 },
    ],
  },

  sala: {
    numero_sala: 316,
    disciplina: "Back-end",
    dano_base_erro: 10,
    xp_recompensa: 100,
    moedas_recompensa: 50,
    jumpscare: true,
  },
};

export default data;