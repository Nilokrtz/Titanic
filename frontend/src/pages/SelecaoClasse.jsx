import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { listarEspecializacoes } from '../services/especializacoesService.js';
import {
  buscarMeuPersonagem,
  criarPersonagem,
} from '../services/personagensService.js';
import { sortearFundo } from '../fundos.js';


function SelecaoClasse() {
  const [classes, setClasses] = useState([]);
  const [escolhida, setEscolhida] = useState(null);
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const navigate = useNavigate();
  const fundo = sortearFundo();

  useEffect(() => {
    buscarMeuPersonagem()
      .then((resposta) => {
        if (resposta && resposta.items && resposta.items.length > 0) {
          navigate('/hub');
        }
      })
      .catch(() => {});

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

      <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch">
        {classes.map((item) => (
          <button
            key={item.id}
            onClick={() => setEscolhida(item)}
            className={
              escolhida && escolhida.id === item.id
                ? 'caixa-hud borda-dourada flex flex-1 flex-col px-4 py-5 text-left'
                : 'caixa-hud flex flex-1 flex-col px-4 py-5 text-left hover:border-[#e8b964]'
            }
          >
            <span className="text-sm text-[#e8b964]">{item.nome}</span>

            <span className="flex min-h-[210px] flex-1 items-center justify-center">
              <img
                src={`/sprites/${item.nome}/frente.png`}
                alt={item.nome}
                className="h-[200px] [image-rendering:pixelated]"
              />
            </span>

            <span className="text-[10px] text-[#b8b0cc]">{item.descricao}</span>

            <span className="mt-3 flex flex-col gap-1 text-[10px]">
              <span className="text-[#7ee787]">FOCO: {item.atributo_foco}</span>
              <span className="text-[#e5484d]">FRAQUEZA: {item.atributo_penalidade}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default SelecaoClasse;
