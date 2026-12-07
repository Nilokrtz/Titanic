function normalizarRank(nome) {
  return String(nome || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function nivelDoRank(nome) {
  const normalizado = normalizarRank(nome);
  if (normalizado.includes('senior')) return 4;
  if (normalizado.includes('pleno')) return 3;
  if (normalizado.includes('junior')) return 2;
  return 1;
}

function rankAnteriorPadrao(nomeRankNovo) {
  const normalizado = normalizarRank(nomeRankNovo);
  if (normalizado.includes('senior')) return 'Pleno';
  if (normalizado.includes('pleno')) return 'Júnior';
  return 'Estagiário';
}

function MudancaRank(props) {
  if (!props.aberto) {
    return null;
  }

  let rankAnterior = 'Estagiário';
  if (props.rankAnterior) {
    rankAnterior = props.rankAnterior;
  }

  let rankNovo = 'Júnior';
  if (props.rankNovo) {
    rankNovo = props.rankNovo;
  }

  if (nivelDoRank(rankAnterior) >= nivelDoRank(rankNovo)) {
    rankAnterior = rankAnteriorPadrao(rankNovo);
  }

  let xpAtual = 0;
  if (props.xpAtual !== undefined && props.xpAtual !== null) {
    xpAtual = Number(props.xpAtual);
  }

  let xpProximoNivel = 100;
  if (props.xpProximoNivel) {
    xpProximoNivel = Number(props.xpProximoNivel);
  }

  let imagemMedalha = '/img/Medalha_Junior.png';
  let fraseNivel = 'Voce alcancou o rank Junior e conquistou a medalha!';

  const nomeRank = normalizarRank(rankNovo);

  if (nomeRank.includes('pleno')) {
    imagemMedalha = '/img/Medalha_Pleno.png';
    fraseNivel = 'Voce alcancou o rank Pleno e conquistou a medalha!';
  } else if (nomeRank.includes('senior')) {
    imagemMedalha = '/img/Medalha_Senior.png';
    fraseNivel = 'Voce alcancou o rank Senior e conquistou a medalha dourada!';
  }

  let porcentagemXp = Math.round((xpAtual / xpProximoNivel) * 100);
  if (porcentagemXp > 100) {
    porcentagemXp = 100;
  }
  if (porcentagemXp < 5) {
    porcentagemXp = 5;
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-gradient-to-b from-purple-950 via-indigo-950 to-slate-950 px-4 py-8 text-amber-50">
      <div className="mt-4 flex flex-col items-center text-center">
        <h1 className="fonte-pixel text-4xl text-amber-400 sm:text-6xl">
          RANK UP!
        </h1>

        <p className="mt-4 text-sm font-bold tracking-wider text-purple-200 uppercase sm:text-base">
          VOCE ALCANCOU O NIVEL {rankNovo.toUpperCase()}!
        </p>

        <p className="mt-2 max-w-xl text-sm text-purple-300">
          {fraseNivel}
        </p>
      </div>

      <div className="my-6 flex w-full max-w-4xl flex-col items-center justify-center gap-8 md:flex-row">
        <div className="flex flex-col items-center justify-center">
          <img
            src={imagemMedalha}
            alt={`Medalha ${rankNovo}`}
            className="h-52 w-52 object-contain"
          />
          <div className="mt-2 h-3 w-44 bg-purple-900" />
        </div>

        <div className="caixa-hud borda-dourada w-full max-w-sm p-5">
          <h2 className="fonte-pixel border-b border-amber-400/40 pb-2 text-xs text-amber-400">
            RECOMPENSAS
          </h2>

          <div className="mt-4 space-y-4 text-sm">
            <div>
              <div className="flex justify-between gap-2">
                <span className="text-purple-200">XP Atual</span>
                <span className="font-bold text-emerald-400">
                  {xpAtual} / {xpProximoNivel} XP
                </span>
              </div>

              <div className="mt-2 h-3 w-full border border-indigo-400 bg-slate-950">
                <div
                  className="h-full bg-emerald-400"
                  style={{ width: `${porcentagemXp}%` }}
                />
              </div>
            </div>

            <div className="border-2 border-amber-400 bg-amber-400 px-3 py-2 text-center text-xs font-bold text-slate-950">
              RANK UP! {rankAnterior} -&gt; {rankNovo}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-2">
        <button
          type="button"
          onClick={props.aoFechar}
          className="botao-pixel fonte-pixel px-8 py-3 text-xs font-bold"
        >
          CONTINUAR
        </button>
      </div>
    </div>
  );
}

export default MudancaRank;