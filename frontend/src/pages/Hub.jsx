import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import HudHub from '../components/hub/HudHub.jsx'
import PortaSalaHub from '../components/hub/PortaSalaHub.jsx'
import { listarInventario } from '../services/inventarioService.js'
import { buscarMeuPersonagem, listarEspecializacoes } from '../services/personagemService.js'
import { listarRanks } from '../services/ranksService.js'
import { listarSalas, listarTentativasVitoria } from '../services/salaService.js'

const IMAGENS_HEROI = {
  front_end: '/img/Clara_Heroina.png',
  back_end: '/img/Nilo_Heroi.png',
  seguranca: '/img/Caio_Heroi.png',
  ia: '/img/Gabriel_Heroi.png',
  dados: '/img/Giulia_Heroina.png',
}

const posicoesPortas = [
  { x: 7.5, y: 40.3 },
  { x: 21.3, y: 40.3 },
  { x: 35.1, y: 40.3 },
  { x: 48.8, y: 40.3 },
  { x: 62.6, y: 40.3 },
  { x: 76.3, y: 40.3 },
  { x: 91.2, y: 39.1 },
]

function Hub() {
  const navigate = useNavigate()
  const [personagem, setPersonagem] = useState(null)
  const [heroiImagem, setHeroiImagem] = useState('/img/Clara_Heroina.png')
  const [ranks, setRanks] = useState([])
  const [rankAtual, setRankAtual] = useState(null)
  const [proximoRank, setProximoRank] = useState(null)
  const [itensMao, setItensMao] = useState([])
  const [salas, setSalas] = useState([])
  const [salasConcluidas, setSalasConcluidas] = useState([])
  const [posicao, setPosicao] = useState({ x: 50, y: 76 })
  const [movendo, setMovendo] = useState(false)

  useEffect(() => {
    Promise.all([
      buscarMeuPersonagem().catch(() => null),
      listarEspecializacoes().catch(() => null),
      listarRanks({ limit: 50 }).catch(() => null),
      listarSalas({ limit: 20 }).catch(() => null),
    ]).then(([p, resEspec, resRanks, resSalas]) => {
      const listaEspec = resEspec?.items || []
      const listaRanks = resRanks?.data || resRanks?.items || []
      const listaSalas = resSalas?.items || []

      listaRanks.sort((a, b) => a.nivel_acesso - b.nivel_acesso)
      setRanks(listaRanks)
      setSalas(listaSalas.slice(0, 7))

      if (!p) {
        navigate('/selecao-classe', { replace: true })
        return
      }
      setPersonagem(p)

      const espec = listaEspec.find((e) => e.id === p.especializacao_id)
      const nomeEspec = espec?.nome || p.especializacoes?.nome
      if (nomeEspec && IMAGENS_HEROI[nomeEspec]) {
        setHeroiImagem(IMAGENS_HEROI[nomeEspec])
      }

      const atual =
        listaRanks.find((r) => r.id === p.rank_id) || p.ranks || listaRanks[0] || null
      setRankAtual(atual)

      if (atual) {
        const proximo = listaRanks.find((r) => r.nivel_acesso > atual.nivel_acesso) || null
        setProximoRank(proximo)
      }

      listarInventario(p.id)
        .then((resInv) => setItensMao(resInv?.items || []))
        .catch(() => {})

      listarTentativasVitoria(p.id)
        .then((resTent) => {
          const ids = (resTent?.items || []).map((t) => t.sala_id)
          setSalasConcluidas(ids)
        })
        .catch(() => {})
    })
  }, [navigate])

  function deslizarPara(x, y, rota, state) {
    if (movendo) return
    setMovendo(true)
    setPosicao({ x, y })

    setTimeout(() => {
      navigate(rota, state ? { state } : undefined)
    }, 700)
  }

  function entrarNaSala(sala, pos) {
    deslizarPara(pos.x, 56, '/salas/' + sala.numero_sala)
  }

  const nivelJogador = rankAtual?.nivel_acesso ?? 1

  return (
    <div className="fonte-pixel flex min-h-screen flex-col justify-between bg-[#0e0a1a] text-[#f5f0e6]">
      <HudHub
        personagem={personagem}
        heroiImagem={heroiImagem}
        rankNome={rankAtual?.nome}
        proximoRank={proximoRank}
        itensMao={itensMao}
      />

      <main className="flex flex-1 items-center justify-center">
        <div
          className="relative aspect-[16/7.7] w-full overflow-hidden border-y-[3px] border-[#3d315e] bg-[#120c22] bg-no-repeat"
          style={{
            backgroundImage: "url('/img/hub_fundo_limpo.png')",
            backgroundSize: '100% 117.1%',
            backgroundPosition: 'center bottom',
          }}
        >
          <div className="absolute left-1/2 top-[13.3%] -translate-x-1/2 -translate-y-1/2 border-2 border-[#7c4d2b] bg-[#5c361d] px-4 py-1 text-[10px] text-[#e8b964]">
            CORREDOR DAS SALAS
          </div>

          {salas.map((sala, index) => {
            const pos = posicoesPortas[index] || posicoesPortas[0]
            const rankMinimo =
              ranks.find((r) => r.id === sala.rank_minimo_id) || sala.ranks
            const concluida = salasConcluidas.includes(sala.id)
            const bloqueada = Boolean(
              rankMinimo && nivelJogador < rankMinimo.nivel_acesso,
            )

            return (
              <PortaSalaHub
                key={sala.id}
                sala={sala}
                x={pos.x}
                y={pos.y}
                concluida={concluida}
                bloqueada={bloqueada}
                rankMinimoNome={rankMinimo?.nome}
                movendo={movendo}
                onEntrar={(s) => entrarNaSala(s, pos)}
              />
            )
          })}

          <button
            type="button"
            disabled={movendo}
            onClick={() => deslizarPara(12, 76, '/loja')}
            className="absolute left-[9%] top-[76%] h-[38%] w-[18%] -translate-x-1/2 -translate-y-1/2 cursor-pointer border-2 border-transparent hover:border-[#e8b964]"
          ></button>

          <span className="pointer-events-none absolute left-[9%] top-[58.3%] -translate-x-1/2 -translate-y-1/2 text-[10px] font-bold text-[#e8b964]">
            LOJA
          </span>

          <button
            type="button"
            disabled={movendo}
            onClick={() => deslizarPara(88, 76, '/cassino')}
            className="absolute left-[88%] top-[76%] h-[38%] w-[20%] -translate-x-1/2 -translate-y-1/2 cursor-pointer border-2 border-transparent hover:border-[#e8b964]"
          ></button>

          <span className="pointer-events-none absolute left-[88%] top-[59.1%] -translate-x-1/2 -translate-y-1/2 text-[10px] font-bold text-[#e8b964]">
            CASSINO
          </span>

          <img
            src={heroiImagem}
            alt={personagem?.nome || 'Herói'}
            style={{ left: posicao.x + '%', top: posicao.y + '%' }}
            className="pointer-events-none absolute z-30 h-[24%] w-auto -translate-x-1/2 -translate-y-1/2 object-contain transition-all duration-700 [image-rendering:pixelated]"
          />
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t-[3px] border-[#3d315e] bg-[#120c22] px-4 py-2.5 text-[10px]">
        <p className="text-[#b8b0cc]">
          Escolha um destino: o herói desliza até ele e entra automaticamente.
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={movendo}
            onClick={() => deslizarPara(12, 76, '/loja')}
            className="border-2 border-[#e8b964] bg-[#1a1430] px-3 py-1.5 text-[#e8b964] hover:bg-[#e8b964] hover:text-[#120c22]"
          >
            Loja
          </button>

          <button
            type="button"
            disabled={movendo}
            onClick={() => deslizarPara(88, 76, '/cassino')}
            className="border-2 border-[#e8b964] bg-[#1a1430] px-3 py-1.5 text-[#e8b964] hover:bg-[#e8b964] hover:text-[#120c22]"
          >
            Cassino
          </button>
        </div>
      </footer>
    </div>
  )
}

export default Hub
