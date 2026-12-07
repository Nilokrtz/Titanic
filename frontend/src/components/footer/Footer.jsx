const letras = ["A", "B", "C", "D"]

const CORES_FEEDBACK = {
  erro: "text-[#e5484d]",
  acerto: "text-[#7ee787]",
  item: "text-[#e8b964]",
}

function Footer(props) {
  const questao = props.questao
  const eliminadas = props.eliminadas || []

  if (!questao) {
    return (
      <footer className="mt-auto p-6">
        <div className="border-2 border-[#3a3350] bg-[#14101f] p-4 text-[#9b8db1]">
          Carregando questão...
        </div>
      </footer>
    )
  }

  return (
    <footer className="mt-auto flex gap-6 p-6">
      <div className="flex-1 border-2 border-[#3a3350] bg-[#14101f] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="bg-[#c23b3b] px-2 py-1 text-xs font-bold text-[#efe6d2]">
            {questao.topico}
          </span>

          {props.feedback ? (
            <p
              key={props.feedback.chave}
              role="status"
              className={"text-sm font-bold " + (CORES_FEEDBACK[props.feedback.tipo] || "text-[#efe6d2]")}
            >
              {props.feedback.texto}
            </p>
          ) : null}
        </div>

        <p className="mt-3 text-lg text-[#efe6d2]">
          {questao.enunciado}
        </p>

        {props.dica ? (
          <p className="mt-2 border-2 border-[#a37c33] bg-[#231a10] px-3 py-2 text-sm text-[#e8d6a8]">
            Dica: {props.dica}
          </p>
        ) : null}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {letras.map((letra) => {
            const alternativa = questao.alternativas.find((alt) => alt.letra === letra)

            if (!alternativa) {
              return (
                <div key={letra} className="hidden h-12 border-2 border-dashed border-[#3a3350] sm:block"></div>
              )
            }

            const eliminada = eliminadas.includes(letra)

            return (
              <button
                key={letra}
                type="button"
                disabled={eliminada || props.bloqueado}
                onClick={() => props.onResponder(letra)}
                className="flex min-h-12 items-center gap-3 border-2 border-[#3a3350] bg-black px-3 py-2 text-left text-[#efe6d2] hover:border-[#efe6d2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1de99] disabled:cursor-not-allowed disabled:hover:border-[#3a3350] disabled:opacity-60"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#3a3350] text-sm font-bold">
                  {letra}
                </span>
                <span className={eliminada ? "text-[#6b6378] line-through" : ""}>
                  {alternativa.texto}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </footer>
  )
}

export default Footer
