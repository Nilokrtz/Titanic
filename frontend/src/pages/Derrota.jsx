import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { buscarMeuPersonagem, listarEspecializacoes } from '../services/personagemService.js';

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

function Derrota() {
  const navigate = useNavigate();
  const location = useLocation();
  const dados = location.state || {};

  let nomeBoss = 'BOSS DIEGO';
  if (dados.guardiaoNome) {
    nomeBoss = String(dados.guardiaoNome).toUpperCase();
  } else if (dados.chefe_nome) {
    nomeBoss = String(dados.chefe_nome).toUpperCase();
  } else if (dados.bossNome) {
    nomeBoss = String(dados.bossNome).toUpperCase();
  }

  let vidaRestante = 0;
  if (dados.vidaRestante !== undefined) {
    vidaRestante = dados.vidaRestante;
  }

  let vidaMaxima = 100;
  if (dados.vidaMaxima !== undefined) {
    vidaMaxima = dados.vidaMaxima;
  }

  let totalAcertos = 0;
  if (dados.acertos !== undefined) {
    totalAcertos = dados.acertos;
  }

  let totalErros = 0;
  if (dados.erros !== undefined) {
    totalErros = dados.erros;
  }

  let questaoAtual = 1;
  if (dados.questaoAtual !== undefined) {
    questaoAtual = dados.questaoAtual;
  }

  let totalQuestoes = 5;
  if (dados.totalQuestoes !== undefined) {
    totalQuestoes = dados.totalQuestoes;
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
      if (dados.imagemHeroi) { 
        return; 
      } 

      Promise.all([ 
        buscarMeuPersonagem().catch(function () { 
          return null; 
        }), 
        listarEspecializacoes().catch(function () { 
          return null;
        }), 
      ]).then(function ([p, resEspec]) { 
        if (!p) {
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

  const falaDiego =
    'Como o esperado, voce foi derrotado! Ninguem me vence nesse jogo hahahah.';

  function reiniciarJogo() {
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <h1 className="fonte-pixel text-3xl text-rose-500 sm:text-5xl">500</h1>

        <p className="fonte-pixel mt-2 text-xs text-rose-300">
          INTERNAL HERO ERROR
        </p>

        <p className="fonte-pixel mt-3 text-sm text-amber-300 sm:text-base">
          VOCE FOI DERROTADO
        </p>

        <div className="mt-8 grid w-full grid-cols-1 items-center gap-6 md:grid-cols-3">
          <div className="caixa-hud border border-slate-700 bg-slate-900 p-5 text-left">
            <h2 className="fonte-pixel mb-4 text-xs text-amber-300">RESUMO</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-300">Vida</span>
                <span className="font-bold text-rose-400">
                  {vidaRestante}/{vidaMaxima}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-300">Acertos</span>
                <span className="font-bold text-emerald-400">{totalAcertos}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-300">Erros</span>
                <span className="font-bold text-rose-400">{totalErros}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-300">Caiu na questao</span>
                <span className="font-bold text-slate-100">
                  {questaoAtual}/{totalQuestoes}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-3">
            <div className="flex h-44 w-44 items-center justify-center border border-rose-500/50 bg-slate-900 p-3">
              <img
                src={dados.imagemBoss || '/img/Diego_boss.png'}
                alt={nomeBoss}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex h-32 w-48 items-center justify-center border-b border-slate-700 bg-slate-900/70 p-2">
              <img
                src={imagemHeroi}
                alt="Heroi derrotado"
                className="h-full w-full -rotate-90 scale-125 object-contain grayscale opacity-75"
              />
            </div>
          </div>

          <div className="caixa-hud border border-rose-500/60 bg-slate-900 p-5 text-left">
            <h2 className="fonte-pixel mb-3 text-xs text-rose-400">
              {nomeBoss.toUpperCase()}
            </h2>

            <p className="text-sm leading-relaxed text-slate-200">
              &ldquo;{falaDiego}&rdquo;
            </p>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={reiniciarJogo}
            className="border border-rose-400 bg-rose-500 px-6 py-3 text-xs font-bold uppercase text-white hover:bg-rose-400"
          >
            Reiniciar
          </button>
        </div>
      </div>
    </div>
  );
}

export default Derrota;