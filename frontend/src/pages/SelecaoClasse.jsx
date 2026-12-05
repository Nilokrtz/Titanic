import { useState } from 'react';
import { useNavigate } from 'react-router';
import { sortearFundo } from '../fundos.js';

const classes = [
  {
    nome: 'back_end',
    titulo: 'BACK-END',
    descricao: 'Especialista em APIs e Regras de Negocio',
    foco: 'back_end',
    fraqueza: 'front_end',
  },
  {
    nome: 'front_end',
    titulo: 'FRONT-END',
    descricao: 'Especialista em interfaces e experiencia do usuario',
    foco: 'front_end',
    fraqueza: 'back_end',
  },
  {
    nome: 'dados',
    titulo: 'DADOS',
    descricao: 'Especialista em modelagem e consultas de dados',
    foco: 'dados',
    fraqueza: 'front_end',
  },
  {
    nome: 'seguranca',
    titulo: 'SEGURANCA',
    descricao: 'Especialista em autenticacao e protecao da aplicacao',
    foco: 'seguranca',
    fraqueza: 'dados',
  },
  {
    nome: 'ia',
    titulo: 'IA',
    descricao: 'Especialista em modelos e automacao inteligente',
    foco: 'ia',
    fraqueza: 'seguranca',
  },
];

function SelecaoClasse() {
  const [escolhida, setEscolhida] = useState(null);
  const navigate = useNavigate();
  const fundo = sortearFundo();

  return (
    <div
      className="tela-fundo fonte-pixel flex min-h-screen flex-col items-center gap-6 bg-[#1a1430] px-4 py-10"
      style={{ backgroundImage: `url(${fundo})` }}
    >
      <div className="flex w-full max-w-4xl flex-col gap-3">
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

      <div className="grid w-full max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {classes.map((item, index) => (
          <button
            key={index}
            onClick={() => setEscolhida(item.nome)}
            className={
              escolhida === item.nome
                ? 'caixa-hud borda-dourada flex flex-col gap-3 px-4 py-5 text-left'
                : 'caixa-hud flex flex-col gap-3 px-4 py-5 text-left hover:border-[#e8b964]'
            }
          >
            <span className="text-sm text-[#e8b964]">{item.titulo}</span>

            <span className="text-[10px] text-[#b8b0cc]">{item.descricao}</span>

            <span className="flex flex-col gap-1 text-[10px]">
              <span className="text-[#7ee787]">FOCO: {item.foco}</span>
              <span className="text-[#e5484d]">FRAQUEZA: {item.fraqueza}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="flex w-full max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
  );
}

export default SelecaoClasse;
