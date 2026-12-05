import { useEffect, useState } from 'react';
import { useAuth } from '../components/contexts/AuthContext.jsx';
import { alterarSenha } from '../services/authService.js';
import { sortearFundo } from '../fundos.js';

function Configuracoes() {
  const { usuario, logout } = useAuth();
  const [volume, setVolume] = useState(() => {
    const salvo = localStorage.getItem('volume');
    return salvo ? Number(salvo) : 50;
  });
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [aviso, setAviso] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const fundo = sortearFundo();

  useEffect(() => {
    localStorage.setItem('volume', volume);
  }, [volume]);

  async function salvarSenha() {
    setAviso(null);
    setSalvando(true);

    try {
      await alterarSenha(senhaAtual, novaSenha);
      setAviso({ status: 204, mensagem: 'Senha alterada' });
      setSenhaAtual('');
      setNovaSenha('');
    } catch (e) {
      setAviso({
        status: e.status || 500,
        mensagem: 'Nao foi possivel alterar a senha',
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div
      className="tela-fundo fonte-pixel flex min-h-screen flex-col items-center gap-6 bg-[#1a1430] px-6 py-10"
      style={{ backgroundImage: `url(${fundo})` }}
    >
      <div className="flex w-full max-w-2xl flex-col gap-2">
        <h1 className="text-lg text-[#e8b964] sm:text-2xl">CONFIGURACOES</h1>
        <p className="text-[10px] text-[#b8b0cc]">
          {usuario ? usuario.email : 'sem sessao'}
        </p>
      </div>

      <div className="caixa-hud flex w-full max-w-2xl flex-col gap-4 px-6 py-6">
        <h2 className="text-sm text-[#e8b964]">AUDIO</h2>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between text-[10px] text-[#b8b0cc]">
            <span>VOLUME</span>
            <span className="text-[#7ee787]">{volume}</span>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      <div className="caixa-hud flex w-full max-w-2xl flex-col gap-4 px-6 py-6">
        <h2 className="text-sm text-[#e8b964]">TROCAR SENHA</h2>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">SENHA ATUAL</label>
          <input
            type="password"
            value={senhaAtual}
            onChange={(e) => setSenhaAtual(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-[10px] text-[#b8b0cc]">NOVA SENHA</label>
          <input
            type="password"
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />
        </div>

        {aviso ? (
          <div
            className={
              aviso.status === 204
                ? 'flex items-center gap-3 border-[3px] border-[#7ee787] bg-[#102617] px-3 py-3'
                : 'flex items-center gap-3 border-[3px] border-[#e5484d] bg-[#2a1216] px-3 py-3'
            }
          >
            <span className="text-xs text-[#e8b964]">{aviso.status}</span>
            <span className="text-[10px] text-[#f5f0e6]">{aviso.mensagem}</span>
          </div>
        ) : null}

        <button
          onClick={salvarSenha}
          disabled={salvando}
          className="botao-pixel mt-1 py-4 text-sm"
        >
          {salvando ? 'SALVANDO...' : 'SALVAR SENHA'}
        </button>
      </div>

      <div className="caixa-hud flex w-full max-w-2xl flex-col gap-4 px-6 py-6">
        <h2 className="text-sm text-[#e8b964]">SESSAO</h2>

        <p className="text-[10px] text-[#b8b0cc]">
          Sair da conta neste navegador.
        </p>

        <button onClick={logout} className="botao-pixel py-4 text-sm">
          SAIR DA CONTA
        </button>
      </div>
    </div>
  );
}

export default Configuracoes;
