function Personagem(props) {
  const altura = props.boss ? "h-64" : "h-56"

  return (
    <div className="flex flex-col items-center">
      {props.fala && (
        <div className="mb-3 max-w-56 border-2 border-[#1a1423] bg-[#efe6d2] px-3 py-2 font-['Pixelify_Sans'] text-sm text-[#1a1423]">
          {props.fala}
        </div>
      )}

      <img
        src={props.sprite}
        className={altura + " [image-rendering:pixelated]"}
      />

      <div className="h-2 w-36 bg-black/40"></div>

      {!props.boss && (
        <p className="mt-2 bg-black/60 px-2 py-1 font-['Pixelify_Sans'] text-[#efe6d2]">
          {props.nome}
        </p>
      )}
    </div>
  )
}

export default Personagem
