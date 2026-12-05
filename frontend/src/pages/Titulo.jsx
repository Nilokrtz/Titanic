import { Link } from 'react-router';
import { useAuth } from '../components/contexts/AuthContext.jsx';
import { sortearFundo } from '../fundos.js';

function Titulo() {
  const { usuario, logout } = useAuth();
  const fundo = sortearFundo();

  return (
    <div
      className="tela-fundo fonte-pixel flex min-h-screen flex-col items-center justify-between bg-[#1a1430] px-4 py-8"
      style={{ backgroundImage: `url(${fundo})` }}
    >
      <div className="flex flex-col items-center gap-4 pt-8">
        <h1 className="text-center text-3xl text-[#e8b964] sm:text-5xl">
          HTTP QUEST
        </h1>

        <div className="flex w-full max-w-md items-center gap-2">
          <span className="h-[3px] flex-1 bg-[#e8b964]" />
          <span className="h-2 w-2 bg-[#e8b964]" />
          <span className="h-[3px] flex-1 bg-[#e8b964]" />
        </div>

        <p className="text-center text-sm text-[#7ee787] sm:text-base">
          EM BUSCA DO 200 OK
        </p>

        <p className="max-w-lg text-center text-[10px] text-[#b8b0cc]">
          RPG academico - responda os desafios, sobreviva aos bosses e
          conquiste o diploma
        </p>
      </div>

      <div className="caixa-hud flex w-full max-w-sm flex-col px-6 py-5">
        <Link
          to="/login"
          className="flex items-center gap-3 px-2 py-3 text-sm text-[#f5f0e6] hover:bg-[#6d5fa3]/40"
        >
          <span className="text-[#e8b964]">&#9654;</span>
          ENTRAR
        </Link>

        <Link
          to="/cadastro"
          className="flex items-center gap-3 px-2 py-3 text-sm text-[#b8b0cc] hover:bg-[#6d5fa3]/40"
        >
          <span className="opacity-0">&#9654;</span>
          CRIAR CONTA
        </Link>

        {usuario ? (
          <button
            onClick={logout}
            className="flex items-center gap-3 px-2 py-3 text-left text-sm text-[#b8b0cc] hover:bg-[#6d5fa3]/40"
          >
            <span className="opacity-0">&#9654;</span>
            SAIR
          </button>
        ) : null}
      </div>

      <div className="flex w-full flex-col items-center gap-4">
        <p className="text-xs text-[#f5f0e6]">PRESSIONE ENTER</p>

        <div className="flex w-full items-center justify-between text-[10px] text-[#6b6378]">
          <span>v0.1 - projeto academico</span>
          <span className="flex items-center gap-2">
            API
            <span className="h-2 w-2 rounded-full bg-[#7ee787]" />
            <span className="text-[#7ee787]">200 OK</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default Titulo;
