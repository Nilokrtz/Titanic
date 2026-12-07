import { useEffect, useRef, useState } from "react";
import { useAudio } from "./useAudio.js";
import { buscarSala } from "../services/salaService.js";
import { buscarMeuPersonagem } from "../services/personagemService.js";
import { iniciarTentativa, responderQuestao, buscarTentativa } from "../services/tentativaService.js";
import { buscarQuestao } from "../services/questaoService.js";
import { listarInventario } from "../services/inventarioService.js";
import data from "../../public/data.js";
import { montarQuestao } from "../data/questaoMapper.js";
import { salaParaTela, bossDaSala } from "../data/salaMapper.js";
import { personagemParaTela, pocoesParaMaos } from "../data/personagemMapper.js";

function useBatalhaSala(id) {
  const { playSfx } = useAudio();
  const [sala, setSala] = useState(data.sala);
  const [boss, setBoss] = useState(data.boss);
  const [personagem, setPersonagem] = useState(data.personagem);
  const [questao, setQuestao] = useState(data.questao);
  const [tentativa, setTentativa] = useState(null);
  const [vida, setVida] = useState(null);
  const [acertos, setAcertos] = useState(0);
  const [fim, setFim] = useState("");
  const [aviso, setAviso] = useState("");
  const salaIniciada = useRef(null);

  function carregarPocoes(personagemId) {
    listarInventario(personagemId, { tipo_efeito: "CURA" }).then((resposta) => {
      const maos = pocoesParaMaos(resposta.items);
      setPersonagem((antigo) => ({ ...antigo, itens_mao: maos }));
    }).catch(() => {
      setPersonagem((antigo) => ({ ...antigo, itens_mao: [] }));
    });
  }

  useEffect(() => {
    buscarSala(id).then((resposta) => {
      setSala(salaParaTela(resposta));
      setBoss(bossDaSala(resposta));
    }).catch((erro) => {
      setAviso(erro.message);
    });

    buscarMeuPersonagem().then((resposta) => {
      if (!resposta) {
        return;
      }

      setPersonagem(personagemParaTela(resposta));
      carregarPocoes(resposta.id);

      if (salaIniciada.current === id) {
        return;
      }
      salaIniciada.current = id;

      iniciarTentativa(Number(id), resposta.id).then((tentativaCriada) => {
        setTentativa(tentativaCriada);
        setVida(tentativaCriada.vida_restante);
        setAcertos(tentativaCriada.acertos);

        buscarQuestao(tentativaCriada.questao_atual_id).then((questaoDoBack) => {
          setQuestao(montarQuestao(questaoDoBack));
        }).catch((erro) => {
          setAviso(erro.message);
        });
      }).catch((erro) => {
        setAviso(erro.message);
      });
    }).catch((erro) => {
      setAviso(erro.message);
    });
  }, [id]);

  function carregarProximaQuestao(resultado) {
    if (resultado.questao_atual_id) {
      buscarQuestao(resultado.questao_atual_id).then((questaoDoBack) => {
        setQuestao(montarQuestao(questaoDoBack));
      }).catch((erro) => {
        setAviso(erro.message);
      });
      return;
    }

    buscarTentativa(tentativa.id)
      .then((tentativaDoBack) => buscarQuestao(tentativaDoBack.questao_atual_id))
      .then((questaoDoBack) => {
        setQuestao(montarQuestao(questaoDoBack));
      })
      .catch((erro) => {
        setAviso(erro.message);
      });
  }

  function responder(letra) {
    if (!tentativa || fim !== "") {
      return;
    }

    responderQuestao(tentativa.id, questao.id, letra).then((resultado) => {
      setVida(resultado.vida_restante);

      if (resultado.status === "DERROTA") {
        playSfx("morte");
      } else if (resultado.dano_sofrido > 0) {
        playSfx("dano");
      } else {
        playSfx("acerto");
      }

      if (resultado.acertos !== undefined) {
        setAcertos(resultado.acertos);
      } else if (resultado.dano_sofrido === 0) {
        setAcertos(acertos + 1);
      }

      if (resultado.status === "EM_ANDAMENTO") {
        carregarProximaQuestao(resultado);
      } else {
        setFim(resultado.status);
      }
    }).catch((erro) => {
      setAviso(erro.message);
    });
  }

  const personagemNaTela = { ...personagem };
  if (vida !== null) {
    personagemNaTela.vida_atual = vida;
  }

  const bossNaTela = { ...boss };
  if (tentativa) {
    bossNaTela.restantes = boss.total - acertos;
  }

  const carregando = sala.id !== Number(id) && aviso === "";

  return {
    carregando: carregando,
    sala: sala,
    boss: bossNaTela,
    personagem: personagemNaTela,
    questao: questao,
    tentativa: tentativa,
    fim: fim,
    aviso: aviso,
    responder: responder,
  };
}

export default useBatalhaSala;