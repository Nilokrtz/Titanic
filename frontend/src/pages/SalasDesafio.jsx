import { useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import Navbar from "../components/navbar/Navbar.jsx";
import Footer from "../components/footer/Footer.jsx";
import Personagem from "../components/Personagem.jsx";
import JumpscareCavalo from "../components/JumpscareCavalo.jsx";
import useBatalhaSala from "../hooks/useBatalhaSala.js";
import useJumpscareCavalo from "../hooks/useJumpscareCavalo.js";
import { useAudio } from "../hooks/useAudio.js";
import { buscarProgressoConquistas } from "../services/conquistaService.js";

const ESPERA_ANTES_DO_FIM_MS = 1200;

function SalasDesafio() {
  const { id } = useParams();

  if (!id) {
    return <Navigate to="/hub" replace />;
  }

  return <Batalha key={id} numeroSala={id} />;
}

function Batalha(props) {
  const navigate = useNavigate();
  const { playSfx } = useAudio();
  const batalha = useBatalhaSala(props.numeroSala);
  const { sala, boss, personagem, fim } = batalha;
  const temJumpscare = Boolean(sala?.visual.jumpscare);
  const cavalo = useJumpscareCavalo(temJumpscare);

  useEffect(() => {
    if (cavalo.pulando) {
      playSfx("jumpscare");
    }
  }, [cavalo.pulando, playSfx]);

  useEffect(() => {
    if (!fim) {
      return;
    }

    const resumo = {
      salaNome: sala.nome || "Sala " + sala.numero_sala,
      guardiaoNome: boss.nome,
      acertos: batalha.acertos,
      erros: batalha.erros,
      totalQuestoes: boss.total,
      questaoAtual: Math.min(batalha.acertos + 1, boss.total),
      vidaRestante: personagem.vida_atual,
      vidaMaxima: personagem.vida_maxima,
      pulosUsados: batalha.pulos,
      xpGanho: sala.xp_recompensa,
      moedasGanhas: sala.moedas_recompensa,
      imagemHeroi: personagem.avatar,
      imagemBoss: sala.visual.sprite,
    };

    const timer = setTimeout(() => {
      if (fim === "DERROTA") {
        navigate("/derrota", { state: resumo });
        return;
      }

      if (!sala.boss_final) {
        navigate("/vitoria", { state: resumo });
        return;
      }

      buscarProgressoConquistas(personagem.id)
        .then((progresso) => progresso.total_erros === 0)
        .catch(() => false)
        .then((semErros) => {
          const final = { ...resumo, vitoriaFinal: true };
          navigate(semErros ? "/easter-egg" : "/vitoria", { state: final });
        });
    }, ESPERA_ANTES_DO_FIM_MS);

    return () => clearTimeout(timer);
  }, [fim]);

  if (batalha.carregando) {
    return (
      <div className="fonte-pixel flex min-h-screen items-center justify-center bg-[#0e0a1a] text-xs text-[#b8b0cc]">
        Abrindo a sala...
      </div>
    );
  }

  if (!sala) {
    return <AvisoSala texto={batalha.aviso} />;
  }

  const mostrarBoss = !temJumpscare || cavalo.mostrarBoss;
  const levouDano = Boolean(batalha.feedback?.dano);
  const bossApanhou = batalha.feedback?.tipo === "acerto";

  return (
    <div
      className="tela-fundo relative flex min-h-screen flex-col"
      style={{ backgroundImage: "url('" + sala.visual.fundo + "')" }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(14,10,26,0.75)_0%,transparent_22%,transparent_55%,rgba(14,10,26,0.9)_100%)]"></div>

      <div className="relative flex flex-1 flex-col">
        {personagem && boss ? (
          <Navbar
            personagem={personagem}
            boss={boss}
            sala={sala}
            mao={batalha.mao}
            ocupado={batalha.ocupado || Boolean(fim)}
            onUsarItem={batalha.usarItemDaMao}
          />
        ) : null}

        <main className="relative flex flex-1 items-end justify-between overflow-hidden px-6 [--palco-margem:1.5rem] md:px-24 md:[--palco-margem:6rem]">
          {personagem ? (
            <div key={levouDano ? batalha.feedback.chave : "parado"} className={levouDano ? "levou-dano" : ""}>
              <Personagem nome={personagem.nome} sprite={personagem.sprite} />
            </div>
          ) : (
            <span></span>
          )}

          {mostrarBoss ? (
            <Personagem
              boss
              nome={boss.nome}
              sprite={sala.visual.sprite}
              fala={sala.visual.fala}
              virado={temJumpscare}
              dano={bossApanhou ? batalha.feedback.chave : null}
            />
          ) : null}

          <JumpscareCavalo
            pulando={cavalo.pulando}
            sprite={sala.visual.sprite}
            onChegou={cavalo.cavaloChegou}
          />
        </main>

        {batalha.aviso ? (
          <AvisoSala texto={batalha.aviso} embutido />
        ) : (
          <Footer
            questao={batalha.questao}
            eliminadas={batalha.eliminadas}
            dica={batalha.dica}
            feedback={batalha.feedback}
            bloqueado={batalha.ocupado || Boolean(fim)}
            onResponder={batalha.responder}
          />
        )}
      </div>
    </div>
  );
}

function AvisoSala(props) {
  const caixa = (
    <div className="caixa-hud fonte-pixel flex max-w-lg flex-col gap-4 px-6 py-5 text-[#f5f0e6]">
      <p className="text-xs leading-relaxed">{props.texto}</p>
      <Link
        to="/hub"
        className="self-start border-2 border-[#e8b964] bg-[#1a1430] px-3 py-2 text-[10px] text-[#e8b964] hover:bg-[#e8b964] hover:text-[#120c22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8b964]"
      >
        Voltar ao hub
      </Link>
    </div>
  );

  if (props.embutido) {
    return <div className="flex justify-center p-6">{caixa}</div>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0e0a1a] p-6">
      {caixa}
    </div>
  );
}

export default SalasDesafio;