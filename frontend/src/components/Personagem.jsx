function Personagem(props) {
  const altura = props.boss ? "h-44 md:h-80" : "h-48 -mb-1.5 md:h-[22rem] md:-mb-3"

  return (
    <div className="flex flex-col items-center">
      {props.fala && (
        <div className="mb-3 max-w-40 border-2 md:max-w-56 border-black bg-white px-3 py-2 text-sm text-black">
          {props.fala}
        </div>
      )}

      <img
        key={props.dano || "parado"}
        src={props.sprite}
        alt={props.nome}
        className={altura + " w-auto object-contain object-bottom [image-rendering:pixelated]" + (props.virado ? " -scale-x-100" : "") + (props.dano ? " levou-dano" : "")}
      />

      <div className="h-2 w-36 bg-black opacity-40"></div>
    </div>
  )
}

export default Personagem