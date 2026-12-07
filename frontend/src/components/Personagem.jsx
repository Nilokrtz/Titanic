function Personagem(props) {
  const altura = props.boss ? "h-44 md:h-64" : "h-40 md:h-56"

  return (
    <div className="flex flex-col items-center">
      {props.fala && (
        <div className="mb-3 max-w-56 border-2 border-black bg-white px-3 py-2 text-sm text-black">
          {props.fala}
        </div>
      )}

      <img
        src={props.sprite}
        alt={props.nome}
        className={altura + " w-auto object-contain [image-rendering:pixelated]" + (props.virado ? " -scale-x-100" : "")}
      />

      <div className="h-2 w-36 bg-black opacity-40"></div>

      {!props.boss && (
        <p className="mt-2 bg-black px-2 py-1 text-white">
          {props.nome}
        </p>
      )}
    </div>
  )
}

export default Personagem