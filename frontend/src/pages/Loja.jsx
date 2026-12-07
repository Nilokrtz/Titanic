import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  buscarMeuPersonagem,
  comprarItem,
  listarInventario,
  venderItem,
} from '../services/inventarioService.js';
import { listarItens } from '../services/itensService.js';
import { useAudio } from '../hooks/useAudio.js';
import Alerta from '../components/admin/Alerta.jsx';
import CardItemLoja from '../components/loja/CardItemLoja.jsx';
import NpcVendedor from '../components/loja/NpcVendedor.jsx';
import CardVendaItem from '../components/loja/CardVendaItem.jsx';
import { FALAS_VENDEDOR } from '../components/loja/falasVendedor.js';

const LIMITE_MAO = 2;

function Loja() {
  const { playSfx } = useAudio();

  const [personagem, setPersonagem] = useState(null);
  const [catalogo, setCatalogo] = useState([]);
  const [inventario, setInventario] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [versao, setVersao] = useState(0);
  const [abaAtiva, setAbaAtiva] = useState('comprar');

  const [filtroEfeito, setFiltroEfeito] = useState('');
  const [filtroPrecoMax, setFiltroPrecoMax] = useState('');
  const [processandoId, setProcessandoId] = useState(null);

  const [falaNpc, setFalaNpc] = useState(FALAS_VENDEDOR.boasVindas);
  const [tomNpc, setTomNpc] = useState('neutro');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const meuPersonagem = await buscarMeuPersonagem();
        if (!ativo) return;
        setPersonagem(meuPersonagem);

        const filtros = {
          page: 1,
          limit: 50,
          tipo_efeito: filtroEfeito || undefined,
          preco_maximo: filtroPrecoMax !== '' ? Number(filtroPrecoMax) : undefined,
        };

        if (meuPersonagem) {
          const [resItens, resInv] = await Promise.all([
            listarItens(filtros),
            listarInventario(meuPersonagem.id, { page: 1, limit: 20 }),
          ]);
          if (!ativo) return;
          setCatalogo(resItens?.items || []);
          setInventario(resInv?.items || []);
        } else {
          const resItens = await listarItens(filtros);
          if (!ativo) return;
          setCatalogo(resItens?.items || []);
          setInventario([]);
        }
      } catch (err) {
        if (!ativo) return;
        setErro(err.message || 'Nao foi possivel carregar a loja.');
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
  }, [filtroEfeito, filtroPrecoMax, versao]);

  const totalNaMao = inventario.reduce(
    (acc, reg) => acc + (reg.quantidade ?? 1),
    0,
  );

  async function handleComprar(item) {
    if (!personagem) return;
    setErro('');
    setMensagem('');

    if (item.tipo_efeito === 'EASTER_EGG') {
      setFalaNpc(FALAS_VENDEDOR.erroEasterEgg);
      setTomNpc('alerta');
      setErro('Itens EASTER_EGG nao podem ser comprados.');
      return;
    }

    const moedas = personagem.moedas ?? 0;
    if (moedas < item.preco_moedas) {
      setFalaNpc(FALAS_VENDEDOR.erroSaldo(item.preco_moedas, moedas));
      setTomNpc('erro');
      setErro(`Saldo insuficiente para comprar ${item.nome}.`);
      return;
    }

    if (totalNaMao >= LIMITE_MAO) {
      setFalaNpc(FALAS_VENDEDOR.erroLimite);
      setTomNpc('alerta');
      setErro('Inventario cheio! Limite maximo de 2 itens na mao.');
      return;
    }

    setProcessandoId(item.id);
    try {
      const resp = await comprarItem(personagem.id, {
        item_id: item.id,
        quantidade: 1,
      });
      playSfx('compra');
      setFalaNpc(FALAS_VENDEDOR.compraSucesso(item.nome, resp.moedas_atuais));
      setTomNpc('sucesso');
      setMensagem(resp.mensagem || 'Item comprado com sucesso!');
      setVersao((v) => v + 1);
    } catch (err) {
      setFalaNpc(err.message);
      setTomNpc('erro');
      setErro(err.message || 'Erro ao comprar item.');
    } finally {
      setProcessandoId(null);
    }
  }

  
async function handleVender(registro, quantidade = 1) {
  if (!personagem) return;
  setErro('');
  setMensagem('');

  const item = registro.itens;
  if (item?.tipo_efeito === 'EASTER_EGG') {
    setFalaNpc(FALAS_VENDEDOR.erroEasterEgg);
    setTomNpc('alerta');
    setErro('Itens EASTER_EGG nao podem ser vendidos.');
    return;
  }

  setProcessandoId(registro.id);
  try {
    const resp = await venderItem(personagem.id, {
      inventario_id: registro.id,
      item_id: item?.id,
      quantidade,
    });
    const recebido = resp?.item_vendido?.valor_total_recebido ?? 0;
    playSfx('venda');
    setFalaNpc(FALAS_VENDEDOR.vendaSucesso(item?.nome || 'Item', recebido));
    setTomNpc('sucesso');
    setMensagem(`Voce vendeu ${quantidade}x ${item?.nome} por ${recebido} moeda(s).`);
    setVersao((v) => v + 1);
  } catch (err) {
    setFalaNpc(err.message);
    setTomNpc('erro');
    setErro(err.message || 'Erro ao vender item.');
  } finally {
    setProcessandoId(null);
  }
}

  return (
    <div className="tela-fundo mx-auto flex min-h-screen max-w-5xl flex-col gap-5 px-4 py-8 text-white">
      <div className="caixa-hud borda-dourada flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="fonte-pixel text-lg text-amber-400">LOJA DE ITENS</h1>
          <p className="mt-1 text-xs text-slate-300">
            Compre consumiveis ou venda itens com taxa de 10%.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="border-2 border-amber-400 bg-slate-950 px-3 py-2 text-amber-300">
            MOEDAS: <strong>{personagem?.moedas ?? 0}</strong>
          </span>
          <span className="border-2 border-indigo-500 bg-slate-950 px-3 py-2 text-slate-200">
            MAO: <strong>{totalNaMao}/{LIMITE_MAO}</strong>
          </span>
          <Link
            to="/inventario"
            className="border-2 border-indigo-400 bg-slate-950 px-3 py-2 text-indigo-200 hover:border-amber-400"
          >
            INVENTARIO
          </Link>
          <Link
            to="/hub"
            className="border-2 border-amber-400 bg-slate-950 px-3 py-2 text-amber-300 hover:bg-amber-400 hover:text-slate-950"
          >
            VOLTAR AO HUB
          </Link>
        </div>
      </div>

      <NpcVendedor fala={falaNpc} tom={tomNpc} />

      <Alerta tipo="erro" mensagem={erro} aoFechar={() => setErro('')} />
      <Alerta tipo="sucesso" mensagem={mensagem} aoFechar={() => setMensagem('')} />

       <div className="flex flex-wrap gap-3">
     <button
       type="button"
       onClick={() => setAbaAtiva('comprar')}
       className={
         abaAtiva === 'comprar'
           ? 'botao-pixel px-4 py-2 text-xs font-bold'
           : 'border-2 border-indigo-500 bg-slate-950 px-4 py-2 text-xs text-slate-200'
       }
     >
       Comprar ({catalogo.length})
     </button>

     <button
       type="button"
       onClick={() => setAbaAtiva('vender')}
       className={
         abaAtiva === 'vender'
           ? 'botao-pixel px-4 py-2 text-xs font-bold'
           : 'border-2 border-indigo-500 bg-slate-950 px-4 py-2 text-xs text-slate-200'
       }
     >
       Vender (-10%) ({totalNaMao}/{LIMITE_MAO})
     </button>
   </div>

      {abaAtiva === 'comprar' ? (
        <>
          <div className="caixa-hud flex flex-wrap items-end gap-3 p-4">
            <div className="min-w-44 flex-1">
              <label className="mb-1 block text-xs text-slate-300">
                Filtrar por efeito
              </label>
              <select
                value={filtroEfeito}
                onChange={(e) => setFiltroEfeito(e.target.value)}
                className="campo-pixel w-full px-3 py-2 text-sm"
              >
                <option value="">Todos os efeitos</option>
                <option value="CURA">CURA</option>
                <option value="PULO">PULO</option>
                <option value="ELIMINAR">ELIMINAR</option>
                <option value="DICA">DICA</option>
                <option value="EASTER_EGG">EASTER_EGG</option>
              </select>
            </div>

            <div className="w-40">
              <label className="mb-1 block text-xs text-slate-300">
                Preco maximo
              </label>
              <input
                type="number"
                min={0}
                value={filtroPrecoMax}
                onChange={(e) => setFiltroPrecoMax(e.target.value)}
                placeholder="Ex: 30"
                className="campo-pixel w-full px-3 py-2 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setFiltroEfeito('');
                setFiltroPrecoMax('');
              }}
              className="border-2 border-indigo-500 bg-slate-950 px-4 py-2 text-xs text-slate-200 hover:border-amber-400"
            >
              Limpar
            </button>
          </div>

          {carregando ? (
            <div className="caixa-hud p-6 text-center text-sm text-slate-300">
              Carregando catalogo da loja...
            </div>
          ) : catalogo.length === 0 ? (
            <div className="caixa-hud p-6 text-center text-sm text-slate-300">
              Nenhum item encontrado para esses filtros.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {catalogo.map((item) => (
                <CardItemLoja
                  key={item.id}
                  item={item}
                  moedas={personagem?.moedas ?? 0}
                  maoCheia={totalNaMao >= LIMITE_MAO}
                  processando={processandoId === item.id}
                  aoComprar={handleComprar}
                />
              ))}
            </div>
          )}
        </>
      ) : inventario.length === 0 ? (
     <div className="caixa-hud p-6 text-center text-sm text-slate-300">
       Sua mochila esta vazia. Compre itens na aba ao lado primeiro!
     </div>
   ) : (
     <div className="grid gap-4 sm:grid-cols-2">
       {inventario.map((registro) => (
         <CardVendaItem
           key={registro.id}
           registro={registro}
           processando={processandoId === registro.id}
           aoVender={handleVender}
         />
       ))}
     </div>
   )}
    </div>
  );
}

export default Loja;
