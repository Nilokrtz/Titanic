import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { listarEspecializacoes } from '../services/especializacoesService.js';
import { sortearFundo } from '../fundos.js';


function SelecaoClasse() {
  const [classes, setClasses] = useState([]);
  const [escolhida, setEscolhida] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();
  const fundo = sortearFundo();

  useEffect(() => {
    listarEspecializacoes()
      .then((lista) => {
        setClasses(lista);
      })
      .catch(() => {
        setClasses([]);
      })
      .finally(() => {
        setCarregando(false);
      });
  }, []);

  return (
    <div
      className="tela-fundo fonte-pixel flex min-h-screen flex-col justify-between bg-[#1a1430] px-6 py-8"
      style={{ backgroundImage: `url(${fundo})` }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-[10px]">
            <span className="text-[#6b6378]">1 - CONTA</span>
            <span className="text-[#6b6378]">&gt;</span>
            <span className="text-[#e8b964]">2 - CLASSE</span>
          </div>

          <h1 className="text-lg text-[#e8b964] sm:text-2xl">ESCOLHA SUA CLASSE</h1>

          <p className="text-[10px] text-[#b8b0cc]">
            Cada classe tem um foco e uma fraqueza. Escolha com cuidado.
          </p>
        </div>

        <div className="flex items-center gap-5">
          <p className="text-[10px] text-[#b8b0cc]">
            {escolhida ? `SELECIONADA: ${escolhida}` : 'NENHUMA CLASSE SELECIONADA'}
          </p>

          <button
            disabled={!escolhida}
            onClick={() => navigate('/hub')}
            className="botao-pixel py-4 px-8 text-sm"
          >
            CONFIRMAR
          </button>
        </div>
      </div>

      {carregando ? (
        <p className="text-[10px] text-[#b8b0cc]">CARREGANDO CLASSES...</p>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
        {classes.map((item, index) => (
          <button
            key={index}
            onClick={() => setEscolhida(item.nome)}
            className={
              escolhida === item.nome
                ? 'caixa-hud borda-dourada flex flex-1 flex-col px-4 py-5 text-left'
                : 'caixa-hud flex flex-1 flex-col px-4 py-5 text-left hover:border-[#e8b964]'
            }
          >
            <span className="text-sm text-[#e8b964]">{item.nome}</span>

            <span className="flex min-h-[160px] flex-1 items-center justify-center">
              <span className="text-[10px] text-[#6b6378]">[ SPRITE ]</span>
            </span>

            <span className="text-[10px] text-[#b8b0cc]">{item.descricao}</span>

            <span className="mt-3 flex flex-col gap-1 text-[10px]">
              <span className="text-[#7ee787]">FOCO: {item.atributo_bonus}</span>
              <span className="text-[#e5484d]">FRAQUEZA: {item.atributo_penalidade}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default SelecaoClasse;
