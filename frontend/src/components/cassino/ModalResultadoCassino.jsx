function ModalResultadoCassino(props) {
  const resultado = props.resultado
  if (!resultado) return null

  const perdeu = resultado.tipo_recompensa === 'NADA'
  const perdeuTudo = perdeu && resultado.moedas_restantes <= 0

  return (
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
          onClick={props.onFechar}
          className="botao-pixel mt-2 py-3 text-xs"
        >
          FECHAR
        </button>
      </div>
    </div>
  )
}

export default ModalResultadoCassino
