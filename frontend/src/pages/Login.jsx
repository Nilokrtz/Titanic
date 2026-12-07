import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../components/contexts/AuthContext.jsx';
import { buscarMeuPersonagem } from '../services/personagensService.js';
import { sortearFundo } from '../fundos.js';

function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [fundo] = useState(sortearFundo);

  async function handleSubmit(evento) {
    evento.preventDefault();

    setErro(null);
    setCarregando(true);

    try {
      await login(email, senha);

      const meus = await buscarMeuPersonagem();

      if (meus && meus.items && meus.items.length > 0) {
        navigate('/hub');
      } else {
        navigate('/selecao-classe');
      }
    } catch (e) {
      if (e.status) {
        setErro({ status: e.status, mensagem: 'E-mail ou senha invalidos' });
      } else {
        setErro({ status: 0, mensagem: 'Servidor indisponivel' });
      }
    } finally {
       setCarregando(false);
    }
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
        <div>
          <h2 className="text-lg text-[#e8b964]">LOGIN</h2>
          <p className="mt-2 text-[10px] text-[#b8b0cc]">
            Entre com sua conta para continuar a jornada.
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

        <button
          type="submit"
          disabled={carregando}
          className="botao-pixel mt-1 py-4 text-sm"
        >
          {carregando ? 'ENTRANDO...' : 'ENTRAR'}
        </button>

        {erro ? (
          <div className="flex items-center gap-3 border-[3px] border-[#e5484d] bg-[#2a1216] px-3 py-3">
            <span className="text-xs text-[#e5484d]">{erro.status}</span>
            <span className="text-[10px] text-[#f5c2c5]">{erro.mensagem}</span>
          </div>
        ) : null}

        <p className="text-[10px] text-[#b8b0cc]">
          Ainda nao tem conta?{' '}
          <Link to="/cadastro" className="text-[#e8b964] hover:underline">
            CRIAR CONTA
          </Link>
        </p>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] text-[#b8b0cc]">
        <span className="flex items-center gap-2">
          <span className="tecla-badge">ENTER</span>
          Entrar
        </span>
        <span className="flex items-center gap-2">
          <span className="tecla-badge">TAB</span>
          Proximo campo
        </span>
      </div>
    </div>
  );
}

export default Login;
