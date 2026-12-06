import { useState } from 'react';
import { Link } from 'react-router';

function resolverImagemHeroi(dadosPersonagem) {
  let referencia = '';
  if (dadosPersonagem && dadosPersonagem.especializacao) {
    if (typeof dadosPersonagem.especializacao === 'string') {
      referencia = dadosPersonagem.especializacao;
    } else if (dadosPersonagem.especializacao.nome) {
      referencia = dadosPersonagem.especializacao.nome;
    }
  }
  if (!referencia && dadosPersonagem && dadosPersonagem.classe) {
    if (typeof dadosPersonagem.classe === 'string') {
      referencia = dadosPersonagem.classe;
    } else if (dadosPersonagem.classe.nome) {
      referencia = dadosPersonagem.classe.nome;
    }
  }
  if (!referencia && dadosPersonagem && dadosPersonagem.nome) {
    referencia = dadosPersonagem.nome;
  }

  const texto = String(referencia).toLowerCase();
  if (texto.includes('clara')) {
    return '/img/Clara_Heroina.png';
  }
  if (texto.includes('caio')) {
    return '/img/Caio_Heroi.png';
  }
  if (texto.includes('gabriel')) {
    return '/img/Gabriel_Heroi.png';
  }
  if (texto.includes('nilo')) {
    return '/img/Nilo_Heroi.png';
  }
  return '/img/Giulia_Heroina.png';
}

function resolverIconeConquista(nomeConquista) {
  const texto = String(nomeConquista || '').toLowerCase();
  if (texto.includes('trabalho infinito') || texto.includes('eevee')) {
    return '/img/Conquista_Eevee.png';
  }
  if (texto.includes('diploma')) {
    return '/img/Conquista_Diploma.png';
  }
  if (texto.includes('megabrain')) {
    return '/img/Conquista_MegaBrain.png';
  }
  if (texto.includes('muquirana')) {
    return '/img/Conquista_Muquirana.png';
  }
  if (texto.includes('monitores')) {
    return '/img/Conquista_Monitores.png';
  }
  return '/img/Medalha_Junior.png';
}

function Conquistas() {
  const [selecionada, setSelecionada] = useState(null);

  const personagem = null;
  const conquistas = [
    {
      id: 1,
      nome: 'Em busca do trabalho infinito',
      descricao: 'Parabens voce finalmente completou a sala do Eevee',
      icone: resolverIconeConquista('Em busca do trabalho infinito'),
      conquistada: true,
    },
    {
      id: 2,
      nome: 'Diploma Desbloqueado (Ou quase...)',
      descricao: 'Derrotou o Final Boss e concluiu sem trancar o curso...',
      icone: resolverIconeConquista('Diploma Desbloqueado'),
      conquistada: false,
    },
    {
      id: 3,
      nome: 'MegaBrain Unlocked',
      descricao: 'Parabens voce zerou o jogo sem errar nenhuma questao, voce tem um verdadeiro Big Brain',
      icone: resolverIconeConquista('MegaBrain Unlocked'),
      conquistada: false,
    },
    {
      id: 4,
      nome: 'Voce e um Muquirana',
      descricao: 'Parabens atingiu o maximo de moedas possiveis sem gastar nada',
      icone: resolverIconeConquista('Voce e um Muquirana'),
      conquistada: false,
    },
    {
      id: 5,
      nome: 'O Mestre dos Monitores',
      descricao: 'Parabens voce derrotou todos os monitores',
      icone: resolverIconeConquista('O Mestre dos Monitores'),
      conquistada: false,
    },
  ];

  const imagemHeroi = resolverImagemHeroi(personagem);
  const nomeHeroi = personagem && personagem.nome ? personagem.nome : 'Aventureiro';

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-amber-50 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="fonte-pixel text-2xl text-amber-400 sm:text-3xl">CONQUISTAS</h1>
            <p className="mt-2 text-sm text-slate-400">Clique em uma conquista para ver os detalhes.</p>
          </div>
          <Link to="/hub" className="inline-block border border-slate-600 bg-slate-900 px-4 py-2 text-xs font-semibold text-amber-50 hover:border-amber-400">
            Voltar ao Hub
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="caixa-hud borda-dourada flex flex-col items-center justify-center p-6 text-center">
            <div className="flex h-28 w-28 items-center justify-center border-2 border-amber-400 bg-slate-900 p-2">
              <img src={imagemHeroi} alt={nomeHeroi} className="h-full w-full object-contain" />
            </div>
            <h2 className="fonte-pixel mt-4 text-sm text-amber-400">{nomeHeroi}</h2>
            <p className="mt-1 text-xs text-slate-400">Sua colecao de trofeus</p>
          </div>

          <div className="space-y-3 md:col-span-2">
            {conquistas.map(function (item) {
              const estiloCard = item.conquistada
                ? 'border-amber-400 bg-slate-900 hover:bg-slate-800'
                : 'border-slate-800 bg-slate-900/50 opacity-65 hover:border-slate-600';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={function () { setSelecionada(item); }}
                  className={`flex w-full items-center justify-between gap-4 border-2 p-4 text-left ${estiloCard}`}
                >
                  <div className="flex items-center gap-4">
                    <img src={item.icone} alt={item.nome} className={`h-12 w-12 object-contain ${item.conquistada ? '' : 'grayscale'}`} />
                    <div>
                      <p className="font-semibold text-amber-300">{item.nome}</p>
                      <p className="text-xs text-slate-400">{item.descricao}</p>
                    </div>
                  </div>

                  <span className={`border px-2 py-0.5 text-[10px] font-bold ${item.conquistada ? 'border-emerald-500 bg-emerald-950 text-emerald-300' : 'border-slate-700 bg-slate-950 text-slate-400'}`}>
                    {item.conquistada ? 'DESBLOQUEADA' : 'BLOQUEADA'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {selecionada ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="caixa-hud borda-dourada w-full max-w-md bg-slate-900 p-6 text-center">
            <img src={selecionada.icone} alt={selecionada.nome} className={`mx-auto h-20 w-20 object-contain ${selecionada.conquistada ? '' : 'grayscale'}`} />
            <h3 className="fonte-pixel mt-4 text-base text-amber-400">{selecionada.nome}</h3>
            <p className="mt-3 text-sm text-slate-300">{selecionada.descricao}</p>
            <p className="mt-3 text-xs font-semibold text-slate-400">
              Status: {selecionada.conquistada ? 'Conquistada!' : 'Ainda bloqueada'}
            </p>
            <button type="button" onClick={function () { setSelecionada(null); }} className="mt-5 border border-amber-400 bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950">
              Fechar
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default Conquistas;