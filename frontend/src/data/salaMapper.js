import { formatarTopico, TOPICOS } from "./questaoMapper.js";

const QUESTOES_POR_SALA = 5;

export function salaParaTela(sala) {
  return {
    id: sala.id,
    numero_sala: sala.numero_sala,
    nome: sala.nome,
    disciplina: formatarTopico(sala.materia_foco),
    dano_base_erro: sala.dano_base_erro,
    xp_recompensa: sala.xp_recompensa,
    moedas_recompensa: sala.moedas_recompensa,
    boss_final: sala.boss_final,
  };
}

export function bossDaSala(sala) {
  let total = QUESTOES_POR_SALA;

  if (sala._count) {
    total = sala._count.quiz_questoes;
  }

  return {
    nome: sala.chefe_nome,
    restantes: total,
    total: total,
  };
}

export const camposSala = [
  { nome: "numero_sala", rotulo: "Número da sala", tipo: "numero", obrigatorio: true, minimo: 1 },
  { nome: "nome", rotulo: "Nome", tipo: "texto", obrigatorio: true, tamanhoMaximo: 100 },
  { nome: "chefe_nome", rotulo: "Nome do boss", tipo: "texto", tamanhoMaximo: 80 },
  { nome: "materia_foco", rotulo: "Matéria", tipo: "select", opcoes: TOPICOS },
  { nome: "xp_recompensa", rotulo: "XP de recompensa", tipo: "numero", obrigatorio: true, minimo: 0 },
  { nome: "moedas_recompensa", rotulo: "Moedas de recompensa", tipo: "numero", obrigatorio: true, minimo: 0 },
  { nome: "dano_base_erro", rotulo: "Dano por erro", tipo: "numero", obrigatorio: true, minimo: 0, maximo: 100 },
  { nome: "rank_minimo_id", rotulo: "Rank mínimo (id)", tipo: "numero", minimo: 1 },
  { nome: "boss_final", rotulo: "É o Boss Final?", tipo: "checkbox" },
];

function paraTexto(valor) {
  if (valor === undefined || valor === null) {
    return "";
  }

  return String(valor);
}

function paraNumeroOuNada(texto) {
  if (texto === "") {
    return undefined;
  }

  return Number(texto);
}

export function salaParaFormulario(sala) {
  if (!sala) {
    return {
      numero_sala: "",
      nome: "",
      chefe_nome: "",
      materia_foco: "",
      xp_recompensa: "",
      moedas_recompensa: "",
      dano_base_erro: "",
      rank_minimo_id: "",
      boss_final: false,
    };
  }

  return {
    numero_sala: paraTexto(sala.numero_sala),
    nome: paraTexto(sala.nome),
    chefe_nome: paraTexto(sala.chefe_nome),
    materia_foco: paraTexto(sala.materia_foco),
    xp_recompensa: paraTexto(sala.xp_recompensa),
    moedas_recompensa: paraTexto(sala.moedas_recompensa),
    dano_base_erro: paraTexto(sala.dano_base_erro),
    rank_minimo_id: paraTexto(sala.rank_minimo_id),
    boss_final: sala.boss_final === true,
  };
}

export function formularioParaSala(valores) {
  return {
    numero_sala: Number(valores.numero_sala),
    nome: valores.nome.trim(),
    chefe_nome: valores.chefe_nome.trim() || undefined,
    materia_foco: valores.materia_foco || undefined,
    xp_recompensa: Number(valores.xp_recompensa),
    moedas_recompensa: Number(valores.moedas_recompensa),
    dano_base_erro: Number(valores.dano_base_erro),
    rank_minimo_id: paraNumeroOuNada(valores.rank_minimo_id),
    boss_final: valores.boss_final,
  };
}