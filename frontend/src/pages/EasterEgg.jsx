import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import NpcDialogueBox from '../components/NpcDialogueBox.jsx';

function EasterEgg() {
  const navigate = useNavigate();
  const location = useLocation();
  const [indiceFala, setIndiceFala] = useState(0);

  const falasProfessor = [
    'Poucos conseguiram ter essa visão e chegar ate aqui sem errar nenhuma questao.',
    'Voce desbloqueou o modo MegaBrain de verdade. Agora bora fechar a vitoria final!',
  ];

  function avancarFala() {
    if (indiceFala < falasProfessor.length - 1) {
      setIndiceFala(indiceFala + 1);
    } else {
      irParaVitoriaFinal();
    }
  }

  function irParaVitoriaFinal() {
    navigate('/vitoria', {
      state: {
        ...(location.state || {}),
        vitoriaFinal: true,
        megaBrain: true,
      },
    });
  }
 
  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-amber-50 sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="border border-indigo-400 bg-indigo-950 px-3 py-1 text-xs font-bold uppercase text-indigo-200">
          Easter Egg Desbloqueado
        </span>

        <h1 className="fonte-pixel mt-4 text-2xl text-amber-400 sm:text-3xl">
          MEGABRAIN UNLOCKED
        </h1>

        <div className="caixa-hud borda-dourada mt-6 flex h-56 w-56 items-center justify-center bg-slate-900 p-3 sm:h-64 sm:w-64">
          <img
            src="/img/Prof_Piramide.png"
            alt="Professor Piramide"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="mt-6 w-full text-left">
          <NpcDialogueBox
            nomeNpc="Boss Piramide"
            falas={falasProfessor}
            indiceAtual={indiceFala}
            aoAvancar={avancarFala}
            aoPular={irParaVitoriaFinal}
          />
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={irParaVitoriaFinal}
            className="border border-emerald-400 bg-emerald-500 px-5 py-2.5 text-xs font-bold uppercase text-slate-950 hover:bg-emerald-400"
          >
            Ir para Vitoria Final
          </button>
        </div>
      </div>
    </div>
  );
}

export default EasterEgg;