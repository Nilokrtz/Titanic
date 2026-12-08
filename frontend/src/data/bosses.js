const SPRITE_PROVISORIO = "/img/diego_esfinge.jpeg";

const bosses = {
  316: {
    fundo: "/img/fundos/lab_servidores.png",
    sprite: "/img/bosses/sildenir.png",
    fala: "Não seja marica, enfrente-me!",
  },
  317: {
    fundo: "/img/fundos/patio_muro.png",
    sprite: "/img/bosses/emilio.png",
    fala: "Arroz, feijão e milho, não tem como perder!",
  },
  318: {
    fundo: "/img/fundos/lab_quadro.png",
    sprite: "/img/bosses/eduardo.png",
    fala: "Aqui não tem muito oque inventar não.",
  },
  319: {
    fundo: "/img/fundos/sala_aula.png",
    sprite: "/img/bosses/eevee.png",
    fala: "NRP ta fora do ar tropa.",
  },
  320: {
    fundo: "/img/fundos/lab_servidores.png",
    sprite: "/img/bosses/gabriel.png",
    fala: "Aqui não tem muito mistério mesmo.",
  },
  321: {
    fundo: "/img/fundos/sala_aula.png",
    sprite: "/img/cavalo.png",
    fala: "Só scrollar a página que eu apareço.",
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