import { useEffect, useRef, useState } from "react";
import { useAudio } from "./useAudio.js";
import { buscarSala, listarSalas } from "../services/salaService.js";
import { buscarMeuPersonagem, listarEspecializacoes } from "../services/personagemService.js";
import { iniciarTentativa, responderQuestao } from "../services/tentativaService.js";
import { buscarQuestao } from "../services/questaoService.js";
import { listarInventario, usarItem } from "../services/inventarioService.js";
import { montarQuestao } from "../data/questaoMapper.js";
import { salaParaTela, bossDaSala } from "../data/salaMapper.js";
import { personagemParaTela, itensParaMao } from "../data/personagemMapper.js";
import { visualDaSala } from "../data/bosses.js";

function buscarSalaPeloNumero(numeroSala) {
  return listarSalas({ limit: 50 }).then((resposta) => {
    const encontrada = (resposta?.items || []).find((sala) => sala.numero_sala === Number(numeroSala));
    if (!encontrada) {
      throw new Error("A sala " + numeroSala + " não existe.");
    }
    return buscarSala(encontrada.id);
  });
}

function useBatalhaSala(numeroSala) {
  const { playSfx } = useAudio();
  const [sala, setSala] = useState(null);
  const [boss, setBoss] = useState(null);
  const [personagem, setPersonagem] = useState(null);
  const [mao, setMao] = useState([]);
  const [questao, setQuestao] = useState(null);
  const [tentativa, setTentativa] = useState(null);
  const [vida, setVida] = useState(null);
  const [acertos, setAcertos] = useState(0);
  const [erros, setErros] = useState(0);
  const [pulos, setPulos] = useState(0);
  const [eliminadas, setEliminadas] = useState([]);
  const [dica, setDica] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [fim, setFim] = useState("");
  const [aviso, setAviso] = useState("");
  const salaIniciada = useRef(null);

  function mostrarErro(erro) {
    setAviso(erro.message || "Algo deu errado. Volte ao hub e tente de novo.");
  }

  function mostrarErroDaAcao(erro) {
    setFeedback({ tipo: "erro", texto: erro.message || "Não deu certo. Tente de novo.", chave: Date.now() });
  }

  function carregarMao(personagemId) {
    listarInventario(personagemId)
      .then((resposta) => setMao(itensParaMao(resposta?.items)))
      .catch(() => setMao([]));
  }

  function carregarQuestao(questaoId) {
    return buscarQuestao(questaoId).then((questaoDoBack) => {
      setQuestao(montarQuestao(questaoDoBack));
      setEliminadas([]);
      setDica("");
    });
  }

  useEffect(() => {
    if (!numeroSala || salaIniciada.current === numeroSala) {
      return;
    }
    salaIniciada.current = numeroSala;

    Promise.all([
      buscarSalaPeloNumero(numeroSala),
      buscarMeuPersonagem(),
      listarEspecializacoes().catch(() => null),
    ])
      .then(([salaDoBack, personagemDoBack, especializacoes]) => {
        setSala({ ...salaParaTela(salaDoBack), visual: visualDaSala(salaDoBack.numero_sala) });
        setBoss(bossDaSala(salaDoBack));

        if (!personagemDoBack) {
          throw new Error("Crie seu personagem antes de entrar numa sala.");
        }

        const especializacao = (especializacoes?.items || []).find(
          (cada) => cada.id === personagemDoBack.especializacao_id,
        );
        setPersonagem(personagemParaTela(personagemDoBack, especializacao));
        carregarMao(personagemDoBack.id);

        return iniciarTentativa(salaDoBack.id, personagemDoBack.id);
      })
      .then((tentativaCriada) => {
        setTentativa(tentativaCriada);
        setVida(tentativaCriada.vida_restante);
        setAcertos(tentativaCriada.acertos ?? 0);
        setErros(tentativaCriada.erros ?? 0);
        return carregarQuestao(tentativaCriada.questao_atual_id);
      })
      .catch(mostrarErro);
  }, [numeroSala]);

  function responder(letra) {
    if (!tentativa || !questao || fim || ocupado) {
      return;
    }

    setOcupado(true);
    responderQuestao(tentativa.id, questao.id, letra)
      .then((resultado) => {
        setVida(resultado.vida_restante);
        setAcertos(resultado.acertos ?? acertos);
        setErros(resultado.erros ?? erros);

        if (resultado.status === "DERROTA") {
          playSfx("morte");
        } else if (resultado.dano_sofrido > 0) {
          playSfx("dano");
        } else {
          playSfx("acerto");
        }

        if (resultado.dano_sofrido > 0) {
          setFeedback({ tipo: "erro", dano: true, texto: "ERROU! -" + resultado.dano_sofrido + " HP", chave: Date.now() });
          setEliminadas((antigas) => [...antigas, letra]);
        } else {
          setFeedback({ tipo: "acerto", texto: "ACERTOU! O boss sentiu.", chave: Date.now() });
        }

        if (resultado.status !== "EM_ANDAMENTO") {
          setFim(resultado.status);
          return null;
        }

        if (resultado.questao_atual_id && resultado.questao_atual_id !== questao.id) {
          return carregarQuestao(resultado.questao_atual_id);
        }

        return null;
      })
      .catch(mostrarErroDaAcao)
      .finally(() => setOcupado(false));
  }

  function usarItemDaMao(slot) {
    if (!tentativa || !personagem || fim || ocupado || sala?.boss_final) {
      return;
    }

    setOcupado(true);
    usarItem(personagem.id, slot.inventarioId, { sala_id: sala.id, tentativa_id: tentativa.id })
      .then((resposta) => {
        const efeito = resposta.efeito_aplicado || {};
        const texto = efeito.dica ? "Dica revelada!" : efeito.detalhe || resposta.mensagem;
        setFeedback({ tipo: "item", texto: texto, chave: Date.now() });

        if (resposta.vida_restante !== undefined) {
          setVida(resposta.vida_restante);
        }

        if (efeito.alternativas_eliminadas) {
          setEliminadas((antigas) => [...antigas, ...efeito.alternativas_eliminadas]);
        }

        if (efeito.dica) {
          setDica(efeito.dica);
        }

        carregarMao(personagem.id);

        if (efeito.status_tentativa === "VITORIA") {
          setFim("VITORIA");
          return null;
        }

        if (efeito.proxima_questao) {
          setPulos((antigos) => antigos + 1);
          return carregarQuestao(efeito.proxima_questao.id);
        }

        return null;
      })
      .catch(mostrarErroDaAcao)
      .finally(() => setOcupado(false));
  }

  const personagemNaTela = personagem && { ...personagem, vida_atual: vida ?? personagem.vida_atual };
  const bossNaTela = boss && { ...boss, restantes: Math.max(boss.total - acertos - pulos, 0) };

  return {
    carregando: !sala && !aviso,
    sala: sala,
    boss: bossNaTela,
    personagem: personagemNaTela,
    mao: mao,
    questao: questao,
    eliminadas: eliminadas,
    dica: dica,
    feedback: feedback,
    acertos: acertos,
    erros: erros,
    pulos: pulos,
    ocupado: ocupado,
    fim: fim,
    aviso: aviso,
    responder: responder,
    usarItemDaMao: usarItemDaMao,
  };
}

export default useBatalhaSala;