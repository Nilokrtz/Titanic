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
  const personagem = props.personagem || {}
  const vidaAtual = personagem.vida_atual ?? 100
  const vidaMaxima = personagem.vida_maxima || 100
  let porcentagemVida = (vidaAtual / vidaMaxima) * 100

  if (porcentagemVida > 100) porcentagemVida = 100
  if (porcentagemVida < 0) porcentagemVida = 0

  const xpAtual = personagem.xp_atual ?? 0
  const moedas = personagem.moedas ?? 0
  const rankNome = props.rankNome || 'Estagiário'
  const itensNaMao = montarSlots(props.itensMao)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-[3px] border-[#4c3e67] bg-[#171129] px-4 py-3 font-['Pixelify_Sans']">
      <div className="flex items-center gap-3">
        <div className="shrink-0 border-2 border-[#ddb959] bg-[#231c36]">
          <img
            src={personagem.avatar || '/img/diego_esfinge.jpeg'}
            alt={personagem.nome || 'Personagem'}
            className="h-10 w-10 object-cover [image-rendering:pixelated]"
          />
        </div>

        <div className="w-52">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-base leading-tight text-[#ede7d2]">
              {personagem.nome || 'Jogador'}
            </p>
            <span className="border border-[#4c3e67] bg-[#231c36] px-1.5 py-0.5 font-['Silkscreen'] text-[10px] text-[#f1de99]">
              {rankNome}
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <svg width="11" height="10" viewBox="0 0 7 6" shapeRendering="crispEdges">
              <path fill="#d13e4c" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" />
            </svg>

            <div className="h-2.5 flex-1 bg-[#381221]">
              <div
                className="h-full bg-[#d13e4c] shadow-[inset_0_2px_0_#dc7178]"
                style={{ width: porcentagemVida + '%' }}
              ></div>
            </div>

            <span className="font-['VT323'] text-lg leading-none text-[#ede7d2]">
              {vidaAtual}/{vidaMaxima}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-1.5 text-center">
          <p className="font-['Silkscreen'] text-[9px] text-[#9b8db1]">XP</p>
          <p className="font-['VT323'] text-xl leading-none text-[#8fd3ff]">
            {xpAtual}
          </p>
        </div>

        <div className="border-2 border-[#4c3e67] bg-[#0b0912] px-3 py-1.5 text-center">
          <p className="font-['Silkscreen'] text-[9px] text-[#9b8db1]">MOEDAS</p>
          <p className="font-['VT323'] text-xl leading-none text-[#f1de99]">
            {moedas}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="font-['Silkscreen'] text-[9px] font-bold text-[#9b8db1]">
          MÃOS
        </span>

        <div className="flex gap-1.5">
          {slots.map((posicao) => {
            const item = itensNaMao[posicao]

            return (
              <div
                key={posicao}
                title={item ? item.nome : 'Slot vazio'}
                className="flex h-[42px] w-[42px] items-center justify-center border-2 border-[#4c3e67] bg-[#0b0912]"
              >
                {item ? (
                  item.imagem ? (
                    <img
                      src={item.imagem}
                      alt={item.nome}
                      className="h-[34px] w-[34px] [image-rendering:pixelated]"
                    />
                  ) : (
                    <span className="px-1 text-center font-['Silkscreen'] text-[9px] leading-tight text-[#f1de99]">
                      {item.nome.slice(0, 4)}
                    </span>
                  )
                ) : (
                  <span className="font-['VT323'] text-sm text-[#4c3e67]">-</span>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default HudHub
