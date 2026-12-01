function BarraBoss(props) {
  const porcentagem = (props.restantes / props.total) * 100

  return (
    <div className="flex-1 pt-1">
      <div className="flex items-end justify-between">
        <p className="text-xl font-bold text-[#efe6d2]">
          {props.nome}
        </p>
        <span className="text-sm text-[#9a90b0]">
          {props.restantes} questões restantes
        </span>
      </div>

      <div className="mt-2 h-4.5 w-full bg-black p-1">
        <div className="h-full bg-[#2a0e14]">
          <div
            className="h-full bg-[#c23b3b]"
            style={{ width: porcentagem + '%' }}
          ></div>
        </div>
      </div>
    </div>
  )
}

export default BarraBoss
