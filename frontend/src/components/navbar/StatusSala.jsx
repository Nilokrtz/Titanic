import IconeItem from "../IconeItem.jsx"

const maos = [0, 1]

function motivoBloqueio(props, item) {
  if (props.bloqueadoBossFinal) {
    return "Itens proibidos no Boss Final"
  }
  if (item.tipo === "EASTER_EGG") {
    return "Item comemorativo: não pode ser usado"
  }
  return ""
}

function StatusSala(props) {
  const itens = props.itens || []

  return (
    <div className="h-22 border-[3px] border-[#4c3e67] bg-[#171129] px-2 pt-2 pb-2 font-['Pixelify_Sans']">
      <p className="font-['Silkscreen'] text-[11px] font-bold uppercase leading-none text-[#f1de99] text-center">
        Sala {props.numero} · {props.disciplina}
      </p>

      <div className="flex items-center mt-3.5">
        <span className="w-[46px] font-['Silkscreen'] text-[9px] font-bold text-[#9b8db1]">
          MÃOS
        </span>

        <div className="flex gap-1">
          {maos.map((posicao) => {
            const item = itens[posicao]

            if (!item) {
              return (
                <div key={posicao} className="h-[38px] w-[38px] border-2 border-b-0 border-[#4c3e67] bg-[#0b0912]"></div>
              )
            }

            const motivo = motivoBloqueio(props, item)
            const desabilitado = Boolean(motivo) || props.ocupado

            return (
              <button
                key={posicao}
                type="button"
                title={motivo || item.nome + ": " + (item.descricao || "usar")}
                aria-label={"Usar " + item.nome}
                disabled={desabilitado}
                onClick={() => props.onUsarItem(item)}
                className="flex h-[38px] w-[38px] items-center justify-center border-2 border-b-0 border-[#4c3e67] bg-[#0b0912] hover:border-[#f1de99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1de99] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#4c3e67]"
              >
                <IconeItem tipo={item.tipo} />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default StatusSala