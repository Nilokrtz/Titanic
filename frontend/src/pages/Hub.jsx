import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import HudHub from '../components/hub/HudHub.jsx'
import { buscarMeuPersonagem, listarInventario } from '../services/inventarioService.js'
import { buscarRankPorId } from '../services/ranksService.js'

const destinos = [
  { id: 'salas', nome: 'Salas', rota: '/salas', x: 20, y: 35 },
  { id: 'inventario', nome: 'Inventário', rota: '/inventario', x: 50, y: 22 },
  { id: 'loja', nome: 'Loja', rota: '/loja', x: 80, y: 35 },
  { id: 'cassino', nome: 'Cassino', rota: '/cassino', x: 25, y: 75 },
  { id: 'ranking', nome: 'Ranking', rota: '/ranking', x: 75, y: 75 },
]

function Hub() {
  const navigate = useNavigate()
  const [personagem, setPersonagem] = useState(null)
  const [rankNome, setRankNome] = useState('Estagiário')
  const [itensMao, setItensMao] = useState([])
  const [posicao, setPosicao] = useState({ x: 50, y: 55 })
  const [indo, setIndo] = useState(false)

  useEffect(() => {
    buscarMeuPersonagem()
      .then((p) => {
        if (!p) return
        setPersonagem(p)

        if (p.ranks?.nome) {
          setRankNome(p.ranks.nome)
        } else if (p.rank_id) {
          buscarRankPorId(p.rank_id)
            .then((r) => setRankNome(r.nome))
            .catch(() => {})
        }

        listarInventario(p.id)
          .then((res) => setItensMao(res?.items || []))
          .catch(() => {})
      })
      .catch(() => {})
  }, [])

  function clicarDestino(destino) {
    if (indo) return
    setIndo(true)
    setPosicao({ x: destino.x, y: destino.y })

    setTimeout(() => {
      navigate(destino.rota)
    }, 700)
  }

  return (
    <div className="flex min-h-screen flex-col bg-black p-6 font-['Pixelify_Sans'] text-[#ede7d2]">
      <HudHub personagem={personagem} rankNome={rankNome} itensMao={itensMao} />

      <main
        className="relative mt-4 min-h-[500px] flex-1 border-[3px] border-[#4c3e67] bg-[#0b0912] bg-cover bg-center"
        style={{ backgroundImage: "url('/img/fundo-cidade.png')" }}
      >
        {destinos.map((destino) => (
          <button
            key={destino.id}
            type="button"
            disabled={indo}
            onClick={() => clicarDestino(destino)}
            style={{ left: destino.x + '%', top: destino.y + '%' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 border-2 border-[#4c3e67] bg-[#171129] px-4 py-2 font-['Silkscreen'] text-xs text-[#f1de99] hover:border-[#ddb959]"
          >
            {destino.nome}
          </button>
        ))}

        <img
          src={personagem?.avatar || '/img/diego_esfinge.jpeg'}
          alt={personagem?.nome || 'Personagem'}
          style={{ left: posicao.x + '%', top: posicao.y + '%' }}
          className="pointer-events-none absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 border-2 border-[#ddb959] transition-all duration-700 [image-rendering:pixelated]"
        />
      </main>
    </div>
  )
}

export default Hub
