import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  buscarMeuPersonagem,
  calcularValorVenda,
  descartarItem,
  listarInventario,
} from '../services/inventarioService.js';
import { useAudio } from '../hooks/useAudio.js';
import useModal from '../hooks/useModal.js';
import Alerta from '../components/admin/Alerta.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import SlotsMao from '../components/inventario/SlotsMao.jsx';

function Inventario({ modoModal = false, aoFechar } = {}) {
  const { playSfx } = useAudio();
  const modalDescarte = useModal();

  const [personagem, setPersonagem] = useState(null);
  const [itensMochila, setItensMochila] = useState([]);
  const [filtroEfeito, setFiltroEfeito] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [versao, setVersao] = useState(0);

  const [descartando, setDescartando] = useState(false);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const meuPersonagem = await buscarMeuPersonagem();
        if (!ativo) return;
        setPersonagem(meuPersonagem);

        if (meuPersonagem) {
          const res = await listarInventario(meuPersonagem.id, {
            page: 1,
            limit: 20,
            tipo_efeito: filtroEfeito || undefined,
          });
          if (!ativo) return;
          setItensMochila(res?.items || []);
        } else {
          setItensMochila([]);
        }
      } catch (err) {
        if (!ativo) return;
        setErro(err.message || 'Erro ao carregar o inventario.');
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, [filtroEfeito, versao]);

  async function confirmarDescarte() {
    if (!personagem || !modalDescarte.item) return;
    setDescartando(true);
    setErro('');
    setMensagem('');

    try {
      const resp = await descartarItem(personagem.id, modalDescarte.item.id);
      playSfx('venda');
      setMensagem(resp.mensagem || 'Item descartado com sucesso.');
      modalDescarte.fechar();
      setVersao((v) => v + 1);
    } catch (err) {
      setErro(err.message || 'Nao foi possivel descartar o item.');
      modalDescarte.fechar();
    } finally {
      setDescartando(false);
    }
  }

  let mensagemModal = '';
  if (modalDescarte.item) {
    const itemModal = modalDescarte.item.itens;
    if (itemModal?.tipo_efeito === 'EASTER_EGG') {
      mensagemModal = `O item "${itemModal?.nome}" e lendario e sera bloqueado pelo sistema.`;
    } else {
      const valor = calcularValorVenda(itemModal?.preco_moedas);
      mensagemModal = `Descartar 1 unidade de "${itemModal?.nome}"? Voce recebera ${valor} moeda(s) com essa venda.`;
    }
  }

  let classeContainer =
    'tela-fundo mx-auto flex min-h-screen max-w-5xl flex-col gap-5 px-4 py-8 text-white';
  if (modoModal) {
    classeContainer = 'flex flex-col gap-4 p-5 text-white';
  }

  return (
    <div className={classeContainer}>
      <div className="caixa-hud borda-dourada flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="fonte-pixel text-lg text-amber-400">INVENTARIO</h1>
          <p className="mt-1 text-xs text-slate-300">
            Voce pode carregar ate 2 itens na mao ao mesmo tempo.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="border-2 border-amber-400 bg-slate-950 px-3 py-2 text-amber-300">
            MOEDAS: <strong>{personagem?.moedas ?? 0}</strong>
          </span>
          <Link
            to="/loja"
            onClick={aoFechar}
            className="border-2 border-indigo-400 bg-slate-950 px-3 py-2 text-indigo-200 hover:border-amber-400"
          >
            LOJA
          </Link>
          <Link
            to="/hub"
            onClick={aoFechar}
            className="border-2 border-amber-400 bg-slate-950 px-3 py-2 text-amber-300 hover:bg-amber-400 hover:text-slate-950"
          >
            VOLTAR AO HUB
          </Link>
          {modoModal && aoFechar ? (
            <button
              type="button"
              onClick={aoFechar}
              className="border-2 border-red-500 bg-red-900/70 px-3 py-2 font-bold text-white hover:bg-red-800"
            >
              FECHAR
            </button>
          ) : null}
        </div>
      </div>

      <Alerta tipo="erro" mensagem={erro} aoFechar={() => setErro('')} />
      <Alerta tipo="sucesso" mensagem={mensagem} aoFechar={() => setMensagem('')} />

      <SlotsMao itensMochila={itensMochila} />

      <div className="caixa-hud flex flex-wrap items-center justify-between gap-3 p-4">
        <label className="text-xs text-slate-300">Filtrar mochila por efeito:</label>
        <select
          value={filtroEfeito}
          onChange={(e) => setFiltroEfeito(e.target.value)}
          className="campo-pixel px-3 py-2 text-sm"
        >
          <option value="">Todos</option>
          <option value="CURA">CURA</option>
          <option value="PULO">PULO</option>
          <option value="ELIMINAR">ELIMINAR</option>
          <option value="DICA">DICA</option>
          <option value="EASTER_EGG">EASTER_EGG</option>
        </select>
      </div>

      {carregando ? (
        <div className="caixa-hud p-6 text-center text-sm text-slate-300">
          Carregando mochila...
        </div>
      ) : itensMochila.length === 0 ? (
        <div className="caixa-hud p-6 text-center text-sm text-slate-300">
          Sua mochila esta vazia. Visite a Loja para comprar itens!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {itensMochila.map((registro) => {
            const item = registro.itens;
            const isEasterEgg = item?.tipo_efeito === 'EASTER_EGG';
            const reembolso = calcularValorVenda(item?.preco_moedas ?? 0);

            return (
              <div
                key={registro.id}
                className="caixa-hud flex flex-col justify-between gap-4 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="fonte-pixel text-xs text-amber-300">
                      {item?.nome}
                    </h3>
                    <span className="border border-indigo-400 bg-slate-950 px-2 py-0.5 text-xs">
                      Qtd: {registro.quantidade ?? 1}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-300">
                    {item?.descricao || 'Sem descricao.'}
                  </p>
                  {!isEasterEgg ? (
                    <p className="mt-2 text-xs text-emerald-300">
                      Reembolso ao descartar 1: {reembolso} moeda(s) (90%)
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => modalDescarte.abrir(registro)}
                  className={
                    isEasterEgg
                      ? 'border-2 border-slate-600 bg-slate-900 px-3 py-2 text-xs text-slate-300'
                      : 'border-2 border-red-500 bg-red-900/70 px-3 py-2 text-xs font-bold text-white hover:bg-red-800'
                  }
                >
                  {isEasterEgg ? 'Easter Egg Protegido' : 'Descartar 1 unidade'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        aberto={modalDescarte.aberto}
        titulo="Confirmar descarte"
        mensagem={mensagemModal}
        textoConfirmar="Sim, descartar"
        carregando={descartando}
        perigo
        onConfirmar={confirmarDescarte}
        onCancelar={modalDescarte.fechar}
      />
    </div>
  );
}

export default Inventario;
