import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import MudancaRank from '../components/MudancaRank.jsx';
import { buscarMeuPersonagem, listarEspecializacoes } from '../services/personagemService.js';
import { listarRanks } from '../services/ranksService.js';

const IMAGENS_HEROI = { 
  front_end: '/img/Clara_Heroina.png', 
  back_end: '/img/Nilo_Heroi.png', 
  seguranca: '/img/Caio_Heroi.png', 
  ia: '/img/Gabriel_Heroi.png', 
  dados: '/img/Giulia_Heroina.png', 
};

function resolverImagemHeroi(dadosPersonagem, listaEspecializacoes) {
  if (dadosPersonagem && dadosPersonagem.imagemUrl) {
    return dadosPersonagem.imagemUrl;
  }
  if (dadosPersonagem && dadosPersonagem.spriteUrl) {
    return dadosPersonagem.spriteUrl;
  }
  if (dadosPersonagem && dadosPersonagem.imagem) {
    return dadosPersonagem.imagem;
  }

  let referencia = '';
  if (dadosPersonagem && dadosPersonagem.especializacoes && dadosPersonagem.especializacoes.nome) { 
    referencia = dadosPersonagem.especializacoes.nome; 
  } else if (dadosPersonagem && dadosPersonagem.especializacao) {
    if (typeof dadosPersonagem.especializacao === 'string') {
      referencia = dadosPersonagem.especializacao;
    } else if (dadosPersonagem.especializacao.nome) {
      referencia = dadosPersonagem.especializacao.nome;
    } else if (dadosPersonagem.especializacao.titulo) {
      referencia = dadosPersonagem.especializacao.titulo;
    }
  }

  if (!referencia && dadosPersonagem && dadosPersonagem.especializacao_id && Array.isArray(listaEspecializacoes)) { 
    const encontrada = listaEspecializacoes.find(function (e) { 
      return e.id === dadosPersonagem.especializacao_id; 
    }); 
    if (encontrada && encontrada.nome) {
      referencia = encontrada.nome; 
    } 
  } 

  if (!referencia && dadosPersonagem && dadosPersonagem.classe) {
    if (typeof dadosPersonagem.classe === 'string') {
      referencia = dadosPersonagem.classe;
    } else if (dadosPersonagem.classe.nome) {
      referencia = dadosPersonagem.classe.nome;
    }
  }

  if (referencia && IMAGENS_HEROI[String(referencia).toLowerCase()]) { 
    return IMAGENS_HEROI[String(referencia).toLowerCase()]; 
  } 

  if (!referencia && dadosPersonagem && dadosPersonagem.nome) {
    referencia = dadosPersonagem.nome;
  }

  const texto = String(referencia).toLowerCase();

  if (texto.includes('clara') || texto.includes('front')) {
    return '/img/Clara_Heroina.png';
  }
  if (texto.includes('caio') || texto.includes('seguranca')) { 
    return '/img/Caio_Heroi.png';
  }
  if (texto.includes('gabriel') || texto === 'ia') { 
    return '/img/Gabriel_Heroi.png';
  }
  if (texto.includes('nilo') || texto.includes('back')) {
    return '/img/Nilo_Heroi.png';
  }
  if (texto.includes('giulia') || texto.includes('dados')) { 
    return '/img/Giulia_Heroina.png';
  }

  return '/img/Giulia_Heroina.png';
}

function normalizarTextoRank(nome) {
  return String(nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function obterNivelRankPorNome(nome) {
  const normalizado = normalizarTextoRank(nome);
  if (normalizado.includes('senior')) return 4;
  if (normalizado.includes('pleno')) return 3;
  if (normalizado.includes('junior')) return 2;
  return 1;
}

function Ranking() {
    const [personagem, setPersonagem] = useState(null);
    const [especializacoes, setEspecializacoes] = useState([]);
    const [ranks, setRanks] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [modalAberto, setModalAberto] = useState(false);
    const [rankAnteriorModal, setRankAnteriorModal] = useState('Estagiario');
    const [rankNovoModal, setRankNovoModal] = useState('Junior');

    useEffect(function () {
        async function carregarDados() {
            setCarregando(true);
            setErro('');

        try {
            const resultados = await Promise.all([ 
              buscarMeuPersonagem(), 
              listarEspecializacoes().catch(function () { 
                return null; 
              }), 
              listarRanks({ limit: 50 }).catch(function () { 
                return null; 
              }),
            ]); 

            const dados = resultados[0]; 
            const resEspec = resultados[1]; 
            const resRanks = resultados[2]; 

            const listaEspec = Array.isArray(resEspec) 
              ? resEspec 
              : (resEspec && (resEspec.items || resEspec.dados)) || [];
            setEspecializacoes(listaEspec);

            const listaRanks = Array.isArray(resRanks) 
              ? resRanks
              : (resRanks && (resRanks.data || resRanks.items || resRanks.dados)) || []; 
            listaRanks.sort(function (a, b) { 
              return a.nivel_acesso - b.nivel_acesso; 
            }); 
            setRanks(listaRanks); 

            setPersonagem(dados);

            let rankDetectado = ''; 
            if (dados && dados.rankAtual) { 
              rankDetectado = dados.rankAtual;
            } else if (dados && dados.ranks && dados.ranks.nome) { 
              rankDetectado = dados.ranks.nome; 
            } else if (dados && dados.rank_id && listaRanks.length > 0) { 
              const encontradoRank = listaRanks.find(function (r) { 
                return r.id === dados.rank_id; 
              }); 
              if (encontradoRank && encontradoRank.nome) { 
                rankDetectado = encontradoRank.nome; 
              } 
            } 

            if (rankDetectado) {
                if (dados && dados.id) {
                  localStorage.removeItem('ultimo_rank_visto');
                }
                const chaveRank = dados && dados.id ? `ultimo_rank_visto_${dados.id}` : 'ultimo_rank_visto';
                const rankSalvo = localStorage.getItem(chaveRank);

            if (!rankSalvo) {
                localStorage.setItem(chaveRank, rankDetectado); 
            } else if (normalizarTextoRank(rankSalvo) !== normalizarTextoRank(rankDetectado)) { 
                if (obterNivelRankPorNome(rankDetectado) > obterNivelRankPorNome(rankSalvo)) {
                  setRankAnteriorModal(rankSalvo);
                  setRankNovoModal(rankDetectado); 
                  setModalAberto(true);
                }
                localStorage.setItem(chaveRank, rankDetectado); 
         }
        }
    } catch (err) {
      if (err && err.message) {
        setErro(err.message);
      } else {
        setErro('Nao foi possivel carregar sua trilha de evolucao.');
      }
    } finally {
      setCarregando(false);
    }
  }

    carregarDados();
    }, []);

    function fecharModalRank() {
        setModalAberto(false);
    }

    function abrirMedalhaManual(tituloEtapa) {
        const indiceEtapa = etapas.findIndex(function (etapa) {
            return normalizarTextoRank(etapa.titulo) === normalizarTextoRank(tituloEtapa);
        });
        const rankAnterior = indiceEtapa > 0 ? etapas[indiceEtapa - 1].titulo : 'Estagiário';

        setRankAnteriorModal(rankAnterior);
        setRankNovoModal(tituloEtapa);
        setModalAberto(true);
    }

    let nomePersonagem = 'Aventureiro';
    if (personagem && personagem.nome) {
        nomePersonagem = personagem.nome;
    }

    let xpAtual = 0;
    if (personagem && personagem.xp_atual !== undefined && personagem.xp_atual !== null) { 
     xpAtual = Number(personagem.xp_atual); 
    } else if (personagem && personagem.xp !== undefined && personagem.xp !== null) { 
     xpAtual = Number(personagem.xp); 
    }

    let rankAtual = 'Estagiario';
  if (personagem && personagem.rankAtual) {
    rankAtual = personagem.rankAtual;
  } else if (personagem && personagem.ranks && personagem.ranks.nome) {
    rankAtual = personagem.ranks.nome;
  } else if (personagem && personagem.rank_id && ranks.length > 0) {
     const rankEncontrado = ranks.find(function (r) { 
       return r.id === personagem.rank_id; 
     }); 
     if (rankEncontrado && rankEncontrado.nome) { 
       rankAtual = rankEncontrado.nome; 
     } 
    }

    let proximoRank = 'Junior';
    let xpProximoNivel = 100;

    if (ranks.length > 0) { 
      const rankObjetoAtual = ranks.find(function (r) { 
        return r.id === (personagem && personagem.rank_id); 
      }) || ranks[0];

      const proximoObjeto = rankObjetoAtual 
        ? ranks.find(function (r) { 
            return r.nivel_acesso > rankObjetoAtual.nivel_acesso; 
          }) || null 
        : null; 

      if (proximoObjeto) { 
        proximoRank = proximoObjeto.nome; 
        if (proximoObjeto.xp_minimo !== undefined && proximoObjeto.xp_minimo !== null) { 
          xpProximoNivel = Number(proximoObjeto.xp_minimo); 
        } 
      } else { 
        proximoRank = 'Nivel Maximo Alcancado'; 
        if (rankObjetoAtual && rankObjetoAtual.xp_minimo) { 
          xpProximoNivel = Number(rankObjetoAtual.xp_minimo); 
        } 
      } 
    } else { 
      if (xpAtual >= 300) {
       proximoRank = 'Nivel Maximo Alcancado';
       xpProximoNivel = 300;
      } else if (xpAtual >= 200) {
       proximoRank = 'Senior';
       xpProximoNivel = 300;
      } else if (xpAtual >= 100) {
       proximoRank = 'Pleno';
       xpProximoNivel = 200;
      }
    }

const imagemHeroi = resolverImagemHeroi(personagem, especializacoes);
  
const etapas = [
    {
      id: 'estagiario',
      titulo: 'Estagiário',
      faixa: '0 a 99 XP',
      minXp: 0,
      maxXp: 99,
      descricao: 'Primeiro commit no ar! Sobrevivendo a base de cafe e console.log.',
      rodape: 'Nivel inicial ativo',
      imagem: imagemHeroi,
      medalha: null,
    },
    {
      id: 'junior',
      titulo: 'Júnior',
      faixa: '100 a 199 XP',
      minXp: 100,
      maxXp: 199,
      descricao: 'Voce conquistou a medalha de Junior e ja resolve bugs sem quebrar tudo.',
      rodape: 'Alcance 100 a 199 XP',
      imagem: imagemHeroi,
      medalha: '/img/Medalha_Junior.png',
    },
    {
      id: 'pleno',
      titulo: 'Pleno',
      faixa: '200 a 299 XP',
      minXp: 200,
      maxXp: 299,
      descricao: 'Evolucao desbloqueada! Medalha de Pleno conquistada nas batalhas de API.',
      rodape: 'Alcance 200 a 299 XP',
      imagem: imagemHeroi,
      medalha: '/img/Medalha_Pleno.png',
    },
    {
      id: 'senior',
      titulo: 'Sênior',
      faixa: '300+ XP',
      minXp: 300,
      maxXp: 999999,
      descricao: 'Lenda do codigo! A medalha dourada de Senior e sua.',
      rodape: 'Alcance 300+ XP',
      imagem: imagemHeroi,
      medalha: '/img/Medalha_Senior.png',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-amber-50 sm:px-8">
        <MudancaRank
            aberto={modalAberto}
            rankAnterior={rankAnteriorModal}
            rankNovo={rankNovoModal}
            xpAtual={xpAtual}
            xpProximoNivel={xpProximoNivel}
            aoFechar={fecharModalRank}
        />

      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 pr-14 sm:flex-row sm:items-center">
          <div>
            <h1 className="fonte-pixel text-2xl text-amber-400 sm:text-3xl">
              TRILHA DE EVOLUCAO
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Evolua seu XP nas salas para desbloquear as medalhas de carreira.
            </p>
          </div>

          <Link
            to="/hub"
            className="inline-block border border-slate-600 bg-slate-900 px-4 py-2 text-xs font-semibold text-amber-50 hover:border-amber-400"
          >
            Voltar ao Hub
          </Link>
        </div>

        {carregando ? (
          <div className="caixa-hud borda-dourada p-6 text-center text-sm text-amber-200">
            Carregando informacoes do personagem...
          </div>
        ) : null}

        {!carregando && erro ? (
          <div className="border border-rose-500 bg-rose-950/60 p-6 text-center text-sm text-rose-200">
            {erro}
          </div>
        ) : null}

        {!carregando && !erro ? (
          <>

        <div className="caixa-hud borda-dourada mb-8 flex flex-col justify-between gap-6 p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden border-2 border-amber-400 bg-slate-900">
              <img
                src={imagemHeroi}
                alt={nomePersonagem}
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="text-xs text-slate-400">Heroi</p>
              <h2 className="fonte-pixel mt-1 text-lg text-amber-400">
                {nomePersonagem}
              </h2>
              <p className="mt-1 text-xs text-indigo-300">
                Rank atual: <strong className="text-amber-200">{rankAtual}</strong>
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-400">XP Atual</p>
            <p className="fonte-pixel mt-1 text-xl text-emerald-400">
              {xpAtual} XP
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Proximo: <span className="text-amber-200">{proximoRank}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {etapas.map(function (etapa) {
            let conquistado = false;
            if (xpAtual >= etapa.minXp) {
              conquistado = true;
            }

            let atual = false;
            if (xpAtual >= etapa.minXp && xpAtual <= etapa.maxXp) {
              atual = true;
            }

            let bordaCard = 'border-indigo-900/80 bg-slate-900/80 opacity-85';
            let badgeTexto = 'BLOQUEADO';
            let badgeEstilo = 'border-slate-700 bg-slate-900 text-slate-400';

            if (atual) {
              bordaCard = 'border-amber-400 bg-slate-900';
              badgeTexto = 'ATUAL';
              badgeEstilo = 'border-amber-400 bg-amber-400 text-slate-950';
            } else if (conquistado) {
              bordaCard = 'border-emerald-500/70 bg-slate-900/90';
              badgeTexto = 'CONQUISTADO';
              badgeEstilo = 'border-emerald-500 bg-emerald-950 text-emerald-300';
            }

            return (
              <div
                key={etapa.id}
                className={`flex flex-col justify-between border-2 p-5 ${bordaCard}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="fonte-pixel text-sm text-amber-400">
                        {etapa.titulo}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-indigo-300">
                        {etapa.faixa}
                      </p>
                    </div>

                    <span
                      className={`border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeEstilo}`}
                    >
                      {badgeTexto}
                    </span>
                  </div>

                  <div className="my-4 flex h-28 items-center justify-center bg-slate-900/70 p-2">
                    {etapa.medalha ? (
                      <img
                        src={etapa.medalha}
                        alt={`Medalha ${etapa.titulo}`}
                        className="h-24 w-24 object-contain"
                      />
                    ) : (
                      <img
                        src={etapa.imagem}
                        alt={etapa.titulo}
                        className="h-20 w-20 object-contain"
                      />
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-slate-300">
                    {etapa.descricao}
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-800 pt-3">
                   {etapa.medalha && conquistado ? (
                        <button
                          type="button"
                          onClick={function () {
                            abrirMedalhaManual(etapa.titulo);
                          }}
                          className="w-full border border-amber-400/70 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-400 hover:text-slate-950"
                        >
                          Ver Medalha
                        </button>
                      ) : ( 
                  <p className="text-center text-[11px] text-slate-500">
                    {etapa.rodape}
                  </p>
                 )} 
                </div>
              </div>
            );
          })}
         </div> 
        </>
        ) : null}
        </div>
      </div>
  );
}

export default Ranking;