import { useNavigate } from 'react-router'
import IconeItem from '../IconeItem.jsx'
import BotaoMochila from './BotaoMochila.jsx'

const slots = [0, 1]

function montarSlots(itensMao) {
  const lista = []
  const itens = itensMao || []

  for (let i = 0; i < itens.length; i++) {
    const registro = itens[i]
    const qtd = registro.quantidade || 1
    const item = registro.itens || registro

    for (let j = 0; j < qtd; j++) {
      if (lista.length < 2) {
        lista.push(item)
      }
    }
  }

  return lista
}

function HudHub(props) {
  const navigate = useNavigate()
  const personagem = props.personagem || {}
  const vidaAtual = personagem.vida_atual ?? 100
  const vidaMaxima = personagem.vida_maxima || 100
  let porcentagemVida = (vidaAtual / vidaMaxima) * 100

  if (porcentagemVida > 100) porcentagemVida = 100
  if (porcentagemVida < 0) porcentagemVida = 0

  const xpAtual = personagem.xp_atual ?? 0
  const proximoRank = props.proximoRank
  let porcentagemXp = 100
  if (proximoRank && proximoRank.xp_minimo > 0) {
    porcentagemXp = (xpAtual / proximoRank.xp_minimo) * 100
    if (porcentagemXp > 100) porcentagemXp = 100
    if (porcentagemXp < 0) porcentagemXp = 0
  }

  const moedas = personagem.moedas ?? 0
  const rankNome = props.rankNome || 'Estagiário'
  const itensNaMao = montarSlots(props.itensMao)

  return (
    <div className="fonte-pixel flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-[#3d315e] bg-[#120c22] py-2.5 pl-4 pr-16 text-[#f5f0e6]">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 shrink-0 overflow-hidden border-2 border-[#e8b964] bg-[#1a1430]">
          <img
            src={props.heroiImagem || '/img/Clara_Heroina.png'}
            alt={personagem.nome || 'Heroi'}
            className="h-full w-full object-cover [image-rendering:pixelated]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-xs text-[#f5f0e6]">
            {personagem.nome || 'DevMaster'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/ranking')}
            title="Ver trilha de evolução (Ranking)"
            className="w-fit border border-[#e8b964] bg-[#2a2146] px-2 py-0.5 text-[9px] uppercase text-[#e8b964] hover:bg-[#e8b964] hover:text-[#120c22]"
          >
            {rankNome}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <svg width="16" height="14" viewBox="0 0 7 6" shapeRendering="crispEdges">
          <path fill="#d13e4c" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" />
        </svg>

        <div className="h-4 w-36 border-2 border-[#2a0e14] bg-[#381221]">
          <div
            className="h-full bg-[#d13e4c] shadow-[inset_0_2px_0_#dc7178]"
            style={{ width: porcentagemVida + '%' }}
          ></div>
        </div>

        <span className="text-[11px] text-[#f5f0e6]">
          {vidaAtual}/{vidaMaxima}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 text-[9px]">
          <span className="text-[#7ee787]">
            XP {xpAtual}
            {proximoRank ? ` / ${proximoRank.xp_minimo}` : ''}
          </span>
          <span className="text-[#b8b0cc]">
            {proximoRank ? `próximo: ${proximoRank.nome.toUpperCase()}` : 'RANK MÁXIMO'}
          </span>
        </div>

        <div className="h-3.5 w-48 border-2 border-[#102617] bg-[#0b1910]">
          <div
            className="h-full bg-[#4ade80]"
            style={{ width: porcentagemXp + '%' }}
          ></div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#a37c33] bg-[#e8b964] text-[9px] font-bold text-[#1a1430]">
          $
        </span>
        <span className="text-sm text-[#e8b964]">{moedas}</span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[9px] text-[#b8b0cc]">
          MÃOS {itensNaMao.length}/2
        </span>

        <div className="flex gap-1.5">
          {slots.map((posicao) => {
            const item = itensNaMao[posicao]

            return (
              <div
                key={posicao}
                title={item ? item.nome : 'Slot vazio'}
                className="flex h-9 w-9 items-center justify-center border-2 border-[#6d5fa3] bg-[#0b0912]"
              >
                {item ? (
                  <IconeItem tipo={(item.tipo_efeito || '').toUpperCase()} />
                ) : (
                  <span className="text-[10px] text-[#4c3e67]">-</span>
                )}
              </div>
            )
          })}

          <BotaoMochila onClick={props.onAbrirInventario} />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/ranking')}
          className="border-2 border-[#6d5fa3] bg-[#1a1430] px-3 py-1.5 text-[10px] text-[#f5f0e6] hover:border-[#e8b964] hover:text-[#e8b964]"
        >
          Ranking
        </button>

        <button
          type="button"
          onClick={() => navigate('/conquistas')}
          className="border-2 border-[#6d5fa3] bg-[#1a1430] px-3 py-1.5 text-[10px] text-[#f5f0e6] hover:border-[#e8b964] hover:text-[#e8b964]"
        >
          Conquistas
        </button>

        <button
          type="button"
          onClick={() => navigate('/configuracoes')}
          className="border-2 border-[#6d5fa3] bg-[#1a1430] px-3 py-1.5 text-[10px] text-[#f5f0e6] hover:border-[#e8b964] hover:text-[#e8b964]"
        >
          Menu
        </button>
      </div>
    </div>
  )
}

export default HudHub

