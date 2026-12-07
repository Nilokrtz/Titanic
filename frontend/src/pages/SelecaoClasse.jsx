import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { listarEspecializacoes } from '../services/especializacoesService.js';
import {
  buscarMeuPersonagem,
  criarPersonagem,
} from '../services/personagensService.js';
import { sortearFundo } from '../fundos.js';

const IMAGEM_DA_CLASSE = {
  back_end: '/img/Nilo_Heroi.png',
};

function SelecaoClasse() {
  const [classes, setClasses] = useState([]);
  const [escolhida, setEscolhida] = useState(null);
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState(null);
  const [erroCarregamento, setErroCarregamento] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();
  const [fundo] = useState(sortearFundo);

  function buscarClasses(ativoRef = { current: true }) {
    return listarEspecializacoes()
      .then((lista) => {
        if (ativoRef.current) {
          setClasses(Array.isArray(lista) ? lista : []);
          setErroCarregamento(null);
        }
      })
      .catch((e) => {
        if (ativoRef.current) {
          setClasses([]);
          setErroCarregamento({
            status: e?.status || 0,
            mensagem: e?.message || 'Nao foi possivel carregar as classes.',
          });
        }
      })
      .finally(() => {
        if (ativoRef.current) {
          setCarregando(false);
        }
      });
  }

  function carregarClasses() {
    setCarregando(true);
    setErroCarregamento(null);
    buscarClasses();
  }

  useEffect(() => {
    const ativo = { current: true };

    buscarMeuPersonagem()
      .then((resposta) => {
        if (ativo.current && resposta && resposta.items && resposta.items.length > 0) {
          navigate('/hub');
        }
      })
      .catch(() => {});

    buscarClasses(ativo);

    return () => {
      ativo.current = false;
    };
  }, [navigate]);

  async function confirmar() {
    if (!nome) {
      setErro({ status: 400, mensagem: 'Escolha um nome para o personagem' });
      return;
    }

    setErro(null);
    setSalvando(true);

    try {
      await criarPersonagem(nome, escolhida.id);
      navigate('/hub');
    } catch (e) {
      setErro({
        status: e.status || 500,
        mensagem: e.message || 'Nao foi possivel criar o personagem',
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div
      className="tela-fundo fonte-pixel flex min-h-screen flex-col justify-center gap-8 bg-[#1a1430] px-6 py-10"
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
            {escolhida ? `SELECIONADA: ${escolhida.nome}` : 'NENHUMA CLASSE SELECIONADA'}
          </p>

          {erro ? (
            <span className="flex items-center gap-2 border-[3px] border-[#e5484d] bg-[#2a1216] px-3 py-2">
              <span className="text-xs text-[#e5484d]">{erro.status}</span>
              <span className="text-[10px] text-[#f5c2c5]">{erro.mensagem}</span>
            </span>
          ) : null}

          <input
            type="text"
            value={nome}
            placeholder="NOME DO PERSONAGEM"
            onChange={(e) => setNome(e.target.value)}
            className="campo-pixel px-3 py-3 text-xs"
          />

          <button
            disabled={!escolhida || salvando}
            onClick={confirmar}
            className="botao-pixel py-4 px-8 text-sm"
          >
            {salvando ? 'CRIANDO...' : 'CONFIRMAR'}
          </button>
        </div>
      </div>

      {carregando ? (
        <p className="text-[10px] text-[#b8b0cc]">CARREGANDO CLASSES...</p>
      ) : null}

      {!carregando && erroCarregamento ? (
        <div className="caixa-hud flex flex-wrap items-center justify-between gap-4 border-[3px] border-[#e5484d] bg-[#2a1216] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#e5484d]">{erroCarregamento.status}</span>
            <span className="text-[10px] text-[#f5c2c5]">{erroCarregamento.mensagem}</span>
          </div>
          <button
            type="button"
            onClick={carregarClasses}
            className="botao-pixel px-4 py-2 text-[10px]"
          >
            TENTAR NOVAMENTE
          </button>
        </div>
      ) : null}

      {!carregando && !erroCarregamento && classes.length === 0 ? (
        <div className="caixa-hud flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <p className="text-[10px] text-[#b8b0cc]">
            Nenhuma classe encontrada. Verifique se o backend e o seed do banco estao ativos.
          </p>
          <button
            type="button"
            onClick={carregarClasses}
            className="botao-pixel px-4 py-2 text-[10px]"
          >
            TENTAR NOVAMENTE
          </button>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
        {classes.map((item) => (
          <button
            key={item.id}
            onClick={() => setEscolhida(item)}
            className={
              escolhida && escolhida.id === item.id
                ? 'caixa-hud borda-dourada relative flex h-[480px] flex-1 overflow-hidden text-left'
                : 'caixa-hud relative flex h-[480px] flex-1 overflow-hidden text-left hover:border-[#e8b964]'
            }
          >
            <img
              src={IMAGEM_DA_CLASSE[item.nome] || `/sprites/${item.nome}/frente.png`}
              alt={item.nome}
              className="absolute bottom-0 left-1/2 h-[430px] -translate-x-1/2 [image-rendering:pixelated]"
            />

            <span className="absolute left-0 top-0 w-full bg-gradient-to-b from-[#1a1430] to-transparent px-4 pb-6 pt-4">
              <span className="text-sm text-[#e8b964]">{item.nome}</span>
            </span>

            <span className="absolute bottom-0 left-0 flex w-full flex-col gap-1 bg-gradient-to-t from-[#1a1430] via-[#1a1430]/90 to-transparent px-4 pb-4 pt-10">
              <span className="text-[10px] text-[#b8b0cc]">{item.descricao}</span>

              <span className="mt-2 flex flex-col gap-1 text-[10px]">
                <span className="text-[#7ee787]">FOCO: {item.atributo_foco}</span>
                <span className="text-[#e5484d]">
                  FRAQUEZA: {item.atributo_penalidade}
                </span>
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default SelecaoClasse;
