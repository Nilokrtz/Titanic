import { formatarTopico } from "./questaoMapper.js";

const LIMITE_MAO = 2;

const AVATAR_POR_CLASSE = {
  front_end: "/img/Clara_Heroina.png",
  back_end: "/img/Nilo_Heroi.png",
  seguranca: "/img/Caio_Heroi.png",
  ia: "/img/Gabriel_Heroi.png",
  dados: "/img/Giulia_Heroina.png",
};

export function personagemParaTela(personagem, especializacao) {
  const classe = especializacao?.nome || "front_end";

  return {
    id: personagem.id,
    nome: personagem.nome,
    avatar: AVATAR_POR_CLASSE[classe] || AVATAR_POR_CLASSE.front_end,
    sprite: "/sprites/" + classe + "/lado_direita.png",
    fraqueza: formatarTopico(especializacao?.atributo_penalidade) || "-",
    vida_atual: personagem.vida_atual,
    vida_maxima: personagem.vida_maxima || 100,
  };
}

export function itensParaMao(inventario) {
  const slots = [];

  for (const registro of inventario || []) {
    const item = registro.itens;
    if (!item) {
      continue;
    }

    const quantidade = registro.quantidade || 1;
    for (let i = 0; i < quantidade && slots.length < LIMITE_MAO; i++) {
      slots.push({
        inventarioId: registro.id,
        nome: item.nome,
        tipo: (item.tipo_efeito || "").toUpperCase(),
        descricao: item.descricao,
      });
    }
  }

  return slots;
}