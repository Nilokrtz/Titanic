import { useEffect, useState } from 'react'
import { apostarCassino, listarCassino } from '../services/cassinoService.js'
import { buscarMeuPersonagem } from '../services/personagemService.js'

const valoresAposta = [10, 20, 50, 100]

function Cassino() {
  const [personagem, setPersonagem] = useState(null)
  const [opcoes, setOpcoes] = useState([])
  const [valorAposta, setValorAposta] = useState(20)
  const [falaNpc, setFalaNpc] = useState(
    'Bem-vindo ao Cassino! Escolha quanto quer apostar e aperte o botão para tentar a sorte.',
  )
  const [resultado, setResultado] = useState(null)
  const [apostando, setApostando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    buscarMeuPersonagem()
      .then((p) => setPersonagem(p))
      .catch(() => setErro('Não foi possível carregar seu personagem.'))

    listarCassino()
      .then((lista) => setOpcoes(lista || []))
      .catch(() => setOpcoes([]))
  }, [])

  async function jogar() {
    if (!personagem || apostando) return

    setErro('')
    setApostando(true)

    try {
      const resposta = await apostarCassino(personagem.id, valorAposta)
      setResultado(resposta)
      setPersonagem({ ...personagem, moedas: resposta.moedas_restantes })

      if (resposta.tipo_recompensa === 'NADA') {
        if (resposta.moedas_restantes <= 0) {
          setFalaNpc('Que azar! Você perdeu todas as suas moedas!')
        } else {
          setFalaNpc('Não foi dessa vez... Quer tentar mais uma rodada?')
        }
      } else {
        setFalaNpc('Bela jogada! A sorte está do seu lado hoje!')
      }
    } catch (e) {
      setErro(e.message || 'Não foi possível realizar a aposta.')
      setFalaNpc('Ei! Você precisa de moedas suficientes para fazer essa aposta.')
    } finally {
      setApostando(false)
    }
  }

  const perdeu = resultado && resultado.tipo_recompensa === 'NADA'
  const perdeuTudo = perdeu && resultado.moedas_restantes <= 0

  return (
    <div
      className="tela-fundo fonte-pixel flex min-h-screen flex-col items-center gap-5 px-4 py-8"
      style={{ backgroundImage: "url('/img/cassino.jpg')" }}
    >
      <div className="caixa-hud flex w-full max-w-3xl flex-col gap-3 px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-base text-[#e8b964] sm:text-xl">CASSINO</h1>
          <span className="text-xs text-[#7ee787]">
            MOEDAS: {personagem ? personagem.moedas ?? 0 : 0}
          </span>
        </div>

        <div className="border-2 border-[#6d5fa3] bg-[#120d24] px-4 py-3">
          <p className="text-[10px] text-[#e8b964]">NPC DO CASSINO:</p>
          <p className="mt-1 text-[10px] text-[#f5f0e6]">{falaNpc}</p>
        </div>
      </div>

      {erro ? (
        <div className="w-full max-w-3xl border-[3px] border-[#e5484d] bg-[#2a1216] px-4 py-3 text-[10px] text-[#f5f0e6]">
          {erro}
        </div>
      ) : null}

      <div className="caixa-hud flex w-full max-w-3xl flex-col items-center gap-4 px-6 py-6">
        <div className="borda-dourada flex w-full max-w-md items-center justify-around bg-[#120d24] py-4 text-xl text-[#e8b964]">
          <span>7</span>
          <span>7</span>
          <span>7</span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <label className="text-[10px] text-[#b8b0cc]">VALOR DA APOSTA</label>

          <div className="flex flex-wrap justify-center gap-2">
            {valoresAposta.map((valor) => (
              <button
                key={valor}
                type="button"
                onClick={() => setValorAposta(valor)}
                className={
                  Number(valorAposta) === valor
                    ? 'border-2 border-[#e8b964] bg-[#6d5fa3] px-3 py-2 text-[10px] text-[#f5f0e6]'
                    : 'border-2 border-[#6d5fa3] bg-[#120d24] px-3 py-2 text-[10px] text-[#b8b0cc]'
                }
              >
                {valor}
              </button>
            ))}
          </div>

          <input
            type="number"
            min="1"
            value={valorAposta}
            onChange={(e) => setValorAposta(Number(e.target.value))}
            className="campo-pixel mt-1 w-36 px-3 py-2 text-center text-xs"
          />
        </div>

        <button
          type="button"
          onClick={jogar}
          disabled={apostando || !personagem}
          className="botao-pixel w-full max-w-xs py-4 text-sm"
        >
          {apostando ? 'APOSTANDO...' : 'APOSTAR'}
        </button>
      </div>

      <div className="caixa-hud flex w-full max-w-3xl flex-col gap-3 px-6 py-5">
        <h2 className="text-xs text-[#e8b964]">TABELA DE PROBABILIDADES</h2>

        {opcoes.length === 0 ? (
          <p className="text-[10px] text-[#b8b0cc]">Nenhuma opção cadastrada.</p>
        ) : (
          opcoes.map((opcao) => (
            <div
              key={opcao.id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-[#6d5fa3] py-2 text-[10px]"
            >
              <span className="text-[#f5f0e6]">{opcao.nome}</span>
              <span className="text-[#b8b0cc]">{opcao.tipo_recompensa}</span>
              <span className="text-[#7ee787]">{opcao.chance_porcentagem}%</span>
            </div>
          ))
        )}
      </div>

      {resultado ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div
            className={
              perdeu
                ? 'flex w-full max-w-md flex-col gap-4 border-[4px] border-[#e5484d] bg-[#2a1216] p-6 text-center'
                : 'flex w-full max-w-md flex-col gap-4 border-[4px] border-[#7ee787] bg-[#102617] p-6 text-center'
            }
          >
            <h2
              className={
                perdeu ? 'text-base text-[#e5484d]' : 'text-base text-[#7ee787]'
              }
            >
              {perdeuTudo
                ? 'VOCÊ PERDEU TUDO!'
                : perdeu
                  ? 'VOCÊ PERDEU!'
                  : 'VOCÊ GANHOU!'}
            </h2>

            <p className="text-xs text-[#e8b964]">{resultado.opcao_sorteada}</p>
            <p className="text-[10px] text-[#f5f0e6]">{resultado.mensagem}</p>

            {resultado.item_recebido ? (
              <p className="text-[10px] text-[#7ee787]">
                ITEM RECEBIDO: {resultado.item_recebido}
              </p>
            ) : null}

            <p className="text-[10px] text-[#b8b0cc]">
              MOEDAS RESTANTES: {resultado.moedas_restantes}
            </p>

            <button
              type="button"
              onClick={() => setResultado(null)}
              className="botao-pixel mt-2 py-3 text-xs"
            >
              FECHAR
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default Cassino
