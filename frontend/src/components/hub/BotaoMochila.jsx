import { useState } from 'react'

function IconeMochilaPadrao() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill="#a37c33" d="M4 1h4v1H4zM3 2h1v1H3zM8 2h1v1H8z" />
      <path fill="#7c4d2b" d="M2 3h8v8H2zM1 5h1v5H1zM10 5h1v5h-1z" />
      <path fill="#9c6438" d="M3 4h6v2H3zM3 7h6v3H3z" />
      <path fill="#e8b964" d="M5 6h2v2H5z" />
    </svg>
  )
}

function BotaoMochila({ onClick }) {
  const [semImagem, setSemImagem] = useState(false)

  return (
    <button
      type="button"
      onClick={onClick}
      title="Abrir Mochila (Inventário)"
      aria-label="Abrir inventário"
      className="flex h-9 w-9 items-center justify-center border-2 border-[#6d5fa3] bg-[#1a1430] hover:border-[#e8b964] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8b964]"
    >
      {semImagem ? (
        <IconeMochilaPadrao />
      ) : (
        <img
          src="/img/mochila.png"
          alt="Mochila"
          onError={() => setSemImagem(true)}
          className="h-7 w-7 object-contain [image-rendering:pixelated]"
        />
      )}
    </button>
  )
}

export default BotaoMochila
