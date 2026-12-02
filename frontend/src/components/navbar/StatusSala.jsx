const maos = [0, 1]

function StatusSala(props) {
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
            const item = props.itens[posicao]

            return (
              <div key={posicao} className="h-[38px] w-[38px] border-2 border-b-0 border-[#4c3e67] bg-[#0b0912]">
                {item && (
                  <button type="button" title={item.nome}>
                    <img
                      src={item.imagem}
                      alt={item.nome}
                      className="h-[34px] w-[34px] [image-rendering:pixelated]"
                    />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default StatusSala
