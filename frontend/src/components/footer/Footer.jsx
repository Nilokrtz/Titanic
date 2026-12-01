const letras = ["A", "B", "C", "D"]

function Footer(props) {
  return (
    <footer className="mt-auto flex gap-6 p-6">
      <div className="flex-1 border-2 border-[#3a3350] bg-[#14101f] p-4">
        <span className="bg-[#c23b3b] px-2 py-1 text-xs font-bold text-[#efe6d2]">
          {props.questao.topico}
        </span>

        <p className="mt-3 text-lg text-[#efe6d2]">
          {props.questao.enunciado}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {letras.map((letra) => {
            const alternativa = props.questao.alternativas.find((alt) => alt.letra === letra)

            if (!alternativa) {
              return (
                <div key={letra} className="h-12 border-2 border-dashed border-[#3a3350]"></div>
              )
            }

            return (
              <button
                key={letra}
                type="button"
                className="flex h-12 items-center gap-3 border-2 border-[#3a3350] bg-black px-3 text-left text-[#efe6d2] hover:border-[#efe6d2]"
              >
                <span className="flex h-7 w-7 items-center justify-center bg-[#3a3350] text-sm font-bold">
                  {letra}
                </span>
                {alternativa.texto}
              </button>
            )
          })}
        </div>
      </div>
    </footer>
  )
}

export default Footer
