const data = {
  boss: {
    nome: "EDUARDO, o monitor",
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
  },

  personagem: {
    nome: "Gabriel",
    avatar: "img/diego_esfinge.jpeg", 
    fraqueza: "Front-end",
    rank: "Estagiário",
    vida_atual: 50,
    vida_maxima: 100,
    moedas: 50,
    xp_atual: 40,
  },
};

export default data;