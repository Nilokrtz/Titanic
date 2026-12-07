import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { buscarMeuPersonagem, listarEspecializacoes } from '../services/personagemService.js';
import { listarRanks } from '../services/ranksService.js';

const IMAGENS_HEROI = { 
  front_end: '/img/Clara_Heroina.png', 
  back_end: '/img/Nilo_Heroi.png', 
  seguranca: '/img/Caio_Heroi.png', 
  ia: '/img/Gabriel_Heroi.png', 
  dados: '/img/Giulia_Heroina.png', 
}; 

function resolverImagemPorTexto(textoClasse) { 
  const texto = String(textoClasse || '').toLowerCase(); 
  if (IMAGENS_HEROI[texto]) { 
    return IMAGENS_HEROI[texto]; 
  } 
  if (texto.includes('clara') || texto.includes('front')) { 
    return '/img/Clara_Heroina.png'; 
  } 
  if (texto.includes('nilo') || texto.includes('back')) { 
    return '/img/Nilo_Heroi.png'; 
  } 
  if (texto.includes('caio') || texto.includes('seguranca')) { 
    return '/img/Caio_Heroi.png'; 
  } 
  if (texto.includes('gabriel') || texto === 'ia') { 
    return '/img/Gabriel_Heroi.png'; 
  } 
  return '/img/Giulia_Heroina.png'; 
} 

function Vitoria() {
  const navigate = useNavigate();
  const location = useLocation();
  const dados = location.state || {};
  const parametrosUrl = new URLSearchParams(location.search);

  let ehVitoriaFinal = false;
  if (dados.vitoriaFinal === true || parametrosUrl.get('final') === 'true') {
    ehVitoriaFinal = true;
  }

  let nomeSala = 'Sala';
  if (dados.salaNome) {
    nomeSala = dados.salaNome;
  } else if (dados.nome) {
    nomeSala = dados.nome;
  }

  let nomeGuardiao = 'Guardiao da Sala';
  if (dados.guardiaoNome) {
    nomeGuardiao = dados.guardiaoNome;
  } else if (dados.chefe_nome) {
    nomeGuardiao = dados.chefe_nome;
  }

  let totalAcertos = 5;
  if (dados.acertos !== undefined) {
    totalAcertos = dados.acertos;
  }

  let totalErros = 0;
  if (dados.erros !== undefined) {
    totalErros = dados.erros;
  }

  let vidaRestante = 100;
  if (dados.vidaRestante !== undefined) {
    vidaRestante = dados.vidaRestante;
  }

  let vidaMaxima = 100;
  if (dados.vidaMaxima !== undefined) {
    vidaMaxima = dados.vidaMaxima;
  }

  let pulosUsados = 0;
  if (dados.pulosUsados !== undefined) {
    pulosUsados = dados.pulosUsados;
  }

  let pulosMaximos = 1;
  if (dados.pulosMaximos !== undefined) {
    pulosMaximos = dados.pulosMaximos;
  }

  let xpGanho = 100;
  if (dados.xpGanho !== undefined) {
    xpGanho = dados.xpGanho;
  } else if (dados.xp_recompensa !== undefined) {
    xpGanho = dados.xp_recompensa;
  }

  let moedasGanhas = 50;
  if (dados.moedasGanhas !== undefined) {
    moedasGanhas = dados.moedasGanhas;
  } else if (dados.moedas_recompensa !== undefined) {
    moedasGanhas = dados.moedas_recompensa;
  }

  const [xpAtualReal, setXpAtualReal] = useState(function () {
    if (dados.xpAtual !== undefined) {
      return Number(dados.xpAtual);
    }
    if (dados.xp_atual !== undefined) {
      return Number(dados.xp_atual);
    }
    return 100;
  });

  const [xpProximoReal, setXpProximoReal] = useState(function () {
    if (dados.xpProximo !== undefined) {
      return Number(dados.xpProximo);
    }
    return 200;
  });

  const xpAtual = xpAtualReal;
  const xpProximo = xpProximoReal;

  let porcentagemXp = 50;
  if (xpProximo > 0) {
    const calculo = Math.round((xpAtual / xpProximo) * 100);
    if (calculo > 100) {
      porcentagemXp = 100;
    } else if (calculo < 0) {
      porcentagemXp = 0;
    } else {
      porcentagemXp = calculo;
    }
  }

  const [imagemHeroi, setImagemHeroi] = useState(function () { 
    if (dados.imagemHeroi) { 
      return dados.imagemHeroi; 
    } 
    const refState = dados.classe || dados.especializacao || dados.heroi || ''; 
    if (refState) {
      return resolverImagemPorTexto(refState); 
    } 
    return '/img/Giulia_Heroina.png';
  }); 

  useEffect( 
    function () { 
      Promise.all([
        buscarMeuPersonagem().catch(function () {
          return null;
        }),
        listarEspecializacoes().catch(function () {
          return null;
        }),
        listarRanks({ limit: 50 }).catch(function () {
          return null;
        }),
      ]).then(function ([p, resEspec, resRanks]) {
        if (!p) {
          return;
        }

        const xpDoPersonagem = Number(p.xp_atual ?? p.xp ?? 0);
        setXpAtualReal(xpDoPersonagem);

        const listaRanks = Array.isArray(resRanks)
          ? resRanks
          : (resRanks && (resRanks.data || resRanks.items || resRanks.dados)) || [];
        listaRanks.sort(function (a, b) {
          return a.nivel_acesso - b.nivel_acesso;
        });

        if (listaRanks.length > 0) {
          const rankAtualObj = listaRanks.find(function (r) {
            return r.id === p.rank_id;
          }) || listaRanks[0];

          const proximoRankObj = rankAtualObj
            ? listaRanks.find(function (r) {
                return r.nivel_acesso > rankAtualObj.nivel_acesso;
              }) || null
            : null;

          if (proximoRankObj && proximoRankObj.xp_minimo !== undefined && proximoRankObj.xp_minimo !== null) {
            setXpProximoReal(Number(proximoRankObj.xp_minimo));
          } else if (rankAtualObj && rankAtualObj.xp_minimo !== undefined && rankAtualObj.xp_minimo !== null) {
            setXpProximoReal(Number(rankAtualObj.xp_minimo));
          }
        } else {
          if (xpDoPersonagem >= 300) {
            setXpProximoReal(300);
          } else if (xpDoPersonagem >= 200) {
            setXpProximoReal(300);
          } else if (xpDoPersonagem >= 100) {
            setXpProximoReal(200);
          } else {
            setXpProximoReal(100);
          }
        }

        if (dados.imagemHeroi) {
          return;
        }

        const listaEspec = Array.isArray(resEspec)
          ? resEspec
          : (resEspec && (resEspec.items || resEspec.dados)) || [];

        let nomeEspec = '';
        if (p.especializacoes && p.especializacoes.nome) {
          nomeEspec = p.especializacoes.nome;
        } else {
          const encontrada = listaEspec.find(function (e) {
            return e.id === p.especializacao_id;
          });
          if (encontrada && encontrada.nome) {
            nomeEspec = encontrada.nome;
          }
        }

        if (nomeEspec) {
          setImagemHeroi(resolverImagemPorTexto(nomeEspec));
        }
      });
    }, 
    [dados.imagemHeroi] 
  ); 

  function voltarAoHub() {
    navigate('/hub');
  }

  function irParaConquistas() {
    navigate('/conquistas');
  }

  function reiniciarJogo() {
    navigate('/');
  }

  let tituloPrincipal = '200 OK';
  let subtituloPrincipal = nomeSala.toUpperCase() + ' CONCLUIDA!';
  let descricaoSecundaria = nomeGuardiao + ' foi derrotado.';

  if (ehVitoriaFinal) {
    tituloPrincipal = 'JOGO GANHO';
    subtituloPrincipal = 'TODOS OS BOSSES DO JOGO FORAM DERROTADOS';
    descricaoSecundaria = 'Voce concluiu todos os desafios!';
  }

  let blocoDireito;
  if (ehVitoriaFinal) {
    blocoDireito = (
      <div className="caixa-hud border border-rose-500 bg-slate-900 p-5 text-center">
        <h2 className="fonte-pixel mb-3 text-xs text-rose-400">
          BOSS FINAL ABATIDO
        </h2>

        <div className="mx-auto flex h-36 w-36 items-center justify-center bg-slate-950 p-2">
          <img
            src="/img/Diego_derrotado.png"
            alt="Boss Final Derrotado"
            className="h-full w-full object-contain"
          />
        </div>

        <p className="mt-3 text-xs text-slate-300">
          O boss final caiu na batalha decisiva.
        </p>
      </div>
    );
  } else {
    blocoDireito = (
      <div className="caixa-hud borda-dourada bg-slate-900 p-5 text-left">
        <h2 className="fonte-pixel mb-4 text-xs text-amber-300">
          RECOMPENSAS
        </h2>

        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-300">XP</span>
          <span className="font-bold text-emerald-400">+{xpGanho}</span>
        </div>

        <div className="mt-2 h-4 w-full border border-slate-700 bg-slate-950 p-0.5">
          <div
            className="h-full bg-emerald-400"
            style={{ width: porcentagemXp + '%' }}
          />
        </div>

        <p className="mt-1 text-right text-xs text-slate-400">
          {xpAtual} / {xpProximo} XP
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3 text-sm">
          <span className="text-slate-300">Moedas</span>
          <span className="font-bold text-amber-300">+{moedasGanhas}</span>
        </div>
      </div>
    );
  }

  let blocoAcoes;
  if (ehVitoriaFinal) {
    blocoAcoes = (
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={irParaConquistas}
          className="border border-amber-300 bg-amber-400 px-6 py-3 text-xs font-bold uppercase text-slate-950 hover:bg-amber-300"
        >
          Conquistas
        </button>

        <button
          type="button"
          onClick={reiniciarJogo}
          className="border border-slate-600 bg-slate-900 px-6 py-3 text-xs font-bold uppercase text-slate-100 hover:bg-slate-800"
        >
          Reiniciar
        </button>
      </div>
    );
  } else {
    blocoAcoes = (
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={voltarAoHub}
          className="border border-amber-300 bg-amber-400 px-6 py-3 text-xs font-bold uppercase text-slate-950 hover:bg-amber-300"
        >
          Voltar ao Hub
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <h1 className="fonte-pixel text-3xl text-emerald-400 sm:text-5xl">
          {tituloPrincipal}
        </h1>

        <p className="fonte-pixel mt-4 text-sm text-amber-300 sm:text-base">
          {subtituloPrincipal}
        </p>

        <p className="mt-2 text-xs text-slate-300 sm:text-sm">
          {descricaoSecundaria}
        </p>

        <div className="mt-8 grid w-full grid-cols-1 items-center gap-6 md:grid-cols-3">
          <div className="caixa-hud border border-slate-700 bg-slate-900 p-5 text-left">
            <h2 className="fonte-pixel mb-4 text-xs text-amber-300">
              DESEMPENHO
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">Acertos</span>
                <span className="font-bold text-emerald-400">{totalAcertos}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-300">Erros</span>
                <span className="font-bold text-rose-400">{totalErros}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-300">Vida restante</span>
                <span className="font-bold text-slate-100">
                  {vidaRestante}/{vidaMaxima}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-300">Pulos usados</span>
                <span className="font-bold text-slate-100">
                  {pulosUsados}/{pulosMaximos}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="flex h-48 w-48 items-center justify-center border-b-4 border-emerald-500 bg-slate-900 p-3">
              <img
                src={imagemHeroi}
                alt="Heroi"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          {blocoDireito}
        </div>

        {blocoAcoes}
      </div>
    </div>
  );
}

export default Vitoria;