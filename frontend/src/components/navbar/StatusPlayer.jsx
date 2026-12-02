function StatusPlayer(props) {
  const porcentagemVida = (props.vidaAtual / props.vidaMaxima) * 100

  return (
    <div className="w-52 h-22 border-[3px] border-[#4c3e67] bg-[#171129] px-2.5 py-2 font-['Pixelify_Sans']">
      <div className="flex items-center gap-2.5">
        <div className="shrink-0 border-2 border-[#ddb959] bg-[#231c36]">
          <img
            src={props.avatar}
            alt={props.nome}
            className="h-8 w-8 [image-rendering:pixelated]"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate leading-tight text-[#ede7d2]">
            {props.nome}
          </p>

          <div className="mt-1 flex items-center gap-2">
            <svg width="11" height="10" viewBox="0 0 7 6" shapeRendering="crispEdges">
              <path fill="#d13e4c" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" />
            </svg>

            <div className="h-2.5 flex-1 bg-[#381221]">
              <div
                className="h-full bg-[#d13e4c] shadow-[inset_0_2px_0_#dc7178]"
                style={{ width: porcentagemVida + '%' }}
              ></div>
            </div>

            <span className="w-6 text-right font-['VT323'] text-xl leading-none text-[#ede7d2]">
              {props.vidaAtual}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-2 text-[11px] text-[#d28e94]">
        Fraqueza: {props.fraqueza} 
      </p>
    </div>
  )
}

export default StatusPlayer
