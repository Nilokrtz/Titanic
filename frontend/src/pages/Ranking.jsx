import { useState } from 'react';
import { Link } from 'react-router';

function Ranking() {
  const [xpAtual] = useState(0);
  const [rankAtual] = useState('Estagiario');

  const nomePersonagem = 'Aventureiro';
  const imagemHeroi = '/img/Giulia_Heroina.png';

  let proximoRank = 'Junior';
  if (xpAtual >= 300) {
    proximoRank = 'Nivel Maximo Alcancado';
  } else if (xpAtual >= 200) {
    proximoRank = 'Senior';
  } else if (xpAtual >= 100) {
    proximoRank = 'Pleno';
  }

  const etapas = [
    {
      id: 'estagiario',
      titulo: 'Estagiario',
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
      titulo: 'Junior',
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
      titulo: 'Senior',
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
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
                  <p className="text-center text-[11px] text-slate-500">
                    {etapa.rodape}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Ranking;