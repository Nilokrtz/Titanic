import { useLocation, useNavigate } from 'react-router';

function resolverImagemHeroi(dados) {
  if (dados && dados.imagemHeroi) {
    return dados.imagemHeroi;
  }

  let textoClasse = '';
  if (dados && dados.classe) {
    textoClasse = String(dados.classe).toLowerCase();
  } else if (dados && dados.especializacao) {
    textoClasse = String(dados.especializacao).toLowerCase();
  } else if (dados && dados.heroi) {
    textoClasse = String(dados.heroi).toLowerCase();
  }

  if (textoClasse.includes('caio')) {
    return '/img/Caio_Heroi.png';
  }
  if (textoClasse.includes('nilo')) {
    return '/img/Nilo_Heroi.png';
  }
  if (textoClasse.includes('gabriel')) {
    return '/img/Gabriel_Heroi.png';
  }
  if (textoClasse.includes('clara')) {
    return '/img/Clara_Heroina.png';
  }
  if (textoClasse.includes('giulia')) {
    return '/img/Giulia_Heroina.png';
  }

  return '/img/Caio_Heroi.png';
}

function resolverImagemBoss() {
  return '/img/Diego_boss.png';
}

function Derrota() {
  const navigate = useNavigate();
  const location = useLocation();
  const dados = location.state || {};

  let nomeBoss = 'Boss Diego';
  if (dados.guardiaoNome) {
    nomeBoss = dados.guardiaoNome;
  } else if (dados.chefe_nome) {
    nomeBoss = dados.chefe_nome;
  } else if (dados.bossNome) {
    nomeBoss = dados.bossNome;
  }

  let ehBossDiego = true;
  const textoBoss = String(nomeBoss).toLowerCase();
  if (nomeBoss !== 'Boss Diego' && !textoBoss.includes('diego')) {
    ehBossDiego = false;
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

  let totalQuestoes = 10;
  if (dados.totalQuestoes !== undefined) {
    totalQuestoes = dados.totalQuestoes;
  }

  const imagemHeroi = resolverImagemHeroi(dados);
  const imagemBoss = resolverImagemBoss();

  let falaBoss =
    'A defesa do guardiao foi forte demais desta vez. O progresso da run foi perdido e voce precisa recomecar.';
  if (ehBossDiego) {
    falaBoss =
      'Como o esperado, voce foi derrotado! Ninguem me vence nesse jogo hahahah.';
  }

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
                src={imagemBoss}
                alt={nomeBoss}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex h-20 w-36 items-center justify-center border-b border-slate-700 bg-slate-900/70 p-2">
              <img
                src={imagemHeroi}
                alt="Heroi derrotado"
                className="h-full w-full -rotate-90 object-contain opacity-80"
              />
            </div>
          </div>

          <div className="caixa-hud border border-rose-500/60 bg-slate-900 p-5 text-left">
            <h2 className="fonte-pixel mb-3 text-xs text-rose-400">
              {nomeBoss.toUpperCase()}
            </h2>

            <p className="text-sm leading-relaxed text-slate-200">
              &ldquo;{falaBoss}&rdquo;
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