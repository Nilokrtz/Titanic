import { useState } from 'react';
import { useAuth } from '../components/contexts/AuthContext.jsx';
import { useAudio } from '../hooks/useAudio.js';
import { alterarSenha } from '../services/authService.js';
import { sortearFundo } from '../fundos.js';

function Configuracoes() {
  const { usuario, logout } = useAuth();
  const {
    volume,
    muted,
    musicaTocando,
    setVolume,
    toggleMute,
    startMusic,
    stopMusic,
    playSfx,
  } = useAudio();
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [aviso, setAviso] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [fundo] = useState(sortearFundo);
  const volumePorcentagem = Math.round(volume * 100);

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
            <span className="text-[#7ee787]">
              {muted ? 'MUDO' : `${volumePorcentagem}%`}
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            value={volumePorcentagem}
            onChange={(e) => setVolume(Number(e.target.value) / 100)}
            className="w-full"
          />

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={toggleMute}
              className="border-2 border-[#e8b964] bg-[#1a1430] px-3 py-2 text-[10px] text-[#e8b964] hover:bg-[#e8b964] hover:text-[#120c22]"
            >
              {muted ? 'ATIVAR SOM' : 'MUTAR SOM'}
            </button>

            <button
              type="button"
              onClick={musicaTocando ? stopMusic : startMusic}
              className="border-2 border-indigo-500 bg-[#1a1430] px-3 py-2 text-[10px] text-indigo-200 hover:border-[#e8b964]"
            >
              {musicaTocando ? 'PAUSAR MUSICA' : 'TOCAR MUSICA'}
            </button>

            <button
              type="button"
              onClick={() => playSfx('compra')}
              className="border-2 border-emerald-500 bg-[#1a1430] px-3 py-2 text-[10px] text-emerald-300 hover:border-[#e8b964]"
            >
              TESTAR EFEITO
            </button>
          </div>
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
