import data from "../../public/data.js";

export function personagemParaTela(personagem) {
  return {
    id: personagem.id,
    nome: personagem.nome,
    avatar: data.personagem.avatar,
    sprite: data.personagem.sprite,
    fraqueza: data.personagem.fraqueza,
    vida_atual: personagem.vida_atual,
    vida_maxima: personagem.vida_maxima,
    itens_mao: data.personagem.itens_mao,
  };
}