const SPRITE_PROVISORIO = "/img/diego_esfinge.jpeg";

const bosses = {
  316: {
    fundo: "/img/fundos/lab_servidores.png",
    sprite: "/img/bosses/sildenir.png",
    fala: "Mostre que domina REST, estagiário...",
  },
  317: {
    fundo: "/img/fundos/patio_muro.png",
    sprite: "/img/bosses/emilio.png",
    fala: "Sua senha é 123456? Que perigo...",
  },
  318: {
    fundo: "/img/fundos/lab_quadro.png",
    sprite: "/img/bosses/eduardo.png",
    fala: "Vamos ver se você centraliza uma div.",
  },
  319: {
    fundo: "/img/fundos/sala_aula.png",
    sprite: "/img/bosses/eevee.png",
    fala: "Bem-vindo à busca do trabalho infinito.",
  },
  320: {
    fundo: "/img/fundos/lab_servidores.png",
    sprite: "/img/bosses/gabriel.png",
    fala: "Dois monitores, o dobro de perguntas!",
  },
  321: {
    fundo: "/img/fundos/sala_aula.png",
    sprite: "/img/cavalo.png",
    fala: "Hiiiin! Lógica é comigo.",
    jumpscare: true,
  },
  322: {
    fundo: "/img/fundos/fachada_cefet.png",
    sprite: "/img/bosses/diego.png",
    fala: "Se perder pra mim, seus itens vão junto!",
  },
};

const PADRAO = {
  fundo: "/img/fundos/sala_aula.png",
  sprite: SPRITE_PROVISORIO,
  fala: "",
};

export function visualDaSala(numeroSala) {
  return bosses[numeroSala] || PADRAO;
}

export default bosses;