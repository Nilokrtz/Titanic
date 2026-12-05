import { useState } from 'react';
import { Link } from 'react-router';
import { sortearFundo } from '../fundos.js';

function Cadastro() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmaSenha, setConfirmaSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const fundo = sortearFundo();

  function handleSubmit(evento) {
    evento.preventDefault();
  }

  return (
    <div
      className="tela-fundo fonte-pixel flex min-h-screen flex-col items-center justify-center gap-8 bg-[#1a1430] px-4 py-10"
      style={{ backgroundImage: `url(${fundo})` }}
    >
      <h1 className="text-center text-xl text-[#e8b964] sm:text-3xl">
        HTTP QUEST
      </h1>

      <form
        onSubmit={handleSubmit}
        className="caixa-hud flex w-full max-w-md flex-col gap-5 px-6 py-7"
      >
        <div className="flex items-center gap-2 text-[10px]">
          <span className="text-[#e8b964]">1 - CONTA</span>
          <span className="text-[#6b6378]">&gt;</span>
          <span className="text-[#6b6378]">2 - CLASSE</span>
        </div>

        <div>
          <h2 className="text-lg text-[#e8b964]">CRIAR CONTA</h2>
          <p className="mt-2 text-[10px] text-[#b8b0cc]">
            Comece sua jornada rumo ao 200 OK.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#e8b964]">E-MAIL</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">SENHA</label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">CONFIRMAR SENHA</label>
          <input
            type="password"
            value={confirmaSenha}
            onChange={(e) => setConfirmaSenha(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        <button type="submit" className="botao-pixel mt-1 py-4 text-sm">
          CRIAR CONTA
        </button>

        <p className="text-[10px] text-[#b8b0cc]">
          Ja tem conta?{' '}
          <Link to="/login" className="text-[#e8b964] hover:underline">
            ENTRAR
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Cadastro;
