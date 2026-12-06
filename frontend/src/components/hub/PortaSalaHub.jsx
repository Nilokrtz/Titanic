const IMAGENS_BOSS = {
  diego: '/sprites/boss_diego/frente.png',
}

function buscarImagemBoss(sala) {
  const nome = (sala.chefe_nome || '').trim().toLowerCase()
  if (IMAGENS_BOSS[nome]) {
    return IMAGENS_BOSS[nome]
  }
  if (sala.boss_final || nome.includes('diego')) {
    return IMAGENS_BOSS.diego
  }
  return null
}

function PortaSalaHub(props) {
  const sala = props.sala
  const concluida = props.concluida
  const bloqueada = props.bloqueada
  const rankMinimoNome = props.rankMinimoNome || 'Estagiário'
  const imagemBoss = buscarImagemBoss(sala)
  const tituloMateria = sala.disciplinas?.nome || sala.materia_foco || sala.nome

  return (
    <div
      style={{ left: props.x + '%', top: props.y + '%' }}
      className="group fonte-pixel absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
    >
      <div className="mb-1 flex flex-col items-center text-center">
        <span
          className={
            sala.boss_final
              ? 'bg-[#2a0e14]/90 px-1.5 py-0.5 text-[8px] text-[#e5484d]'
              : 'bg-[#120c22]/90 px-1.5 py-0.5 text-[8px] text-[#f5f0e6]'
          }
        >
          SALA {sala.numero_sala}
        </span>
        <span className="mt-0.5 max-w-[92px] truncate text-[7px] uppercase text-[#b8b0cc]">
          {sala.boss_final ? 'BOSS FINAL' : tituloMateria}
        </span>
      </div>

      <button
        type="button"
        disabled={concluida || bloqueada || props.movendo}
        onClick={() => props.onEntrar(sala)}
        className={
          'relative flex flex-col items-center justify-between transition ' +
          (sala.boss_final ? 'h-24 w-20 ' : 'h-20 w-14 ') +
          (concluida
            ? 'cursor-default border-[3px] border-[#7ee787] bg-[#1b5e36]/85'
            : bloqueada
              ? 'cursor-not-allowed border-2 border-[#3d315e] bg-black/65'
              : 'cursor-pointer border-2 border-transparent hover:border-[#e8b964]')
        }
      >
        {concluida ? (
          <>
            <span className="mt-4 text-xl font-bold text-[#7ee787]">✓</span>
            <span className="mb-1 text-[7px] text-[#7ee787]">200 OK</span>
          </>
        ) : bloqueada ? (
          <>
            <svg
              className="mt-4"
              width="20"
              height="22"
              viewBox="0 0 10 11"
              shapeRendering="crispEdges"
            >
              <path fill="#e8b964" d="M3 0h4v1H3zM2 1h1v3H2zM7 1h1v3H7z" />
              <path fill="#a37c33" d="M1 4h8v7H1z" />
              <path fill="#1a1430" d="M4 6h2v3H4z" />
            </svg>
            <span className="mb-1 px-1 text-center text-[6px] uppercase text-[#b8b0cc]">
              RANK {rankMinimoNome}
            </span>
          </>
        ) : (
          <>
            <span></span>
            <span className="mb-1 bg-black/70 px-1 text-[7px] text-[#e8b964]">
              +{sala.xp_recompensa} XP
            </span>
          </>
        )}
      </button>

      {!concluida ? (
        <div
          title={sala.chefe_nome || 'Boss'}
          className="pointer-events-none absolute -bottom-2 -right-3 z-20 flex flex-col items-center"
        >
          {imagemBoss ? (
            <img
              src={imagemBoss}
              alt={sala.chefe_nome || 'Boss'}
              className="h-12 w-12 object-contain [image-rendering:pixelated]"
            />
          ) : (
            <div className="flex flex-col items-center">
              <div className="h-3.5 w-3.5 border border-black bg-[#f1c27d]"></div>
              <div className="h-4 w-4 border border-black bg-[#4ade80]"></div>
              <div className="h-2.5 w-3.5 border border-black bg-[#2a2146]"></div>
            </div>
          )}
        </div>
      ) : null}

      {!concluida && !bloqueada ? (
        <div className="pointer-events-none absolute -top-28 left-1/2 z-30 hidden w-56 -translate-x-1/2 border-[3px] border-[#e8b964] bg-[#120c22] p-2.5 text-left shadow-lg group-hover:block">
          <p className="text-[8px] uppercase text-[#e8b964]">
            SALA {sala.numero_sala} · {tituloMateria}
          </p>
          <p className="mt-1 text-[8px] text-[#f5f0e6]">
            Boss: {sala.chefe_nome || 'Chefe'}
          </p>
          <p className="mt-1 text-[8px] text-[#7ee787]">
            Rank mínimo: {rankMinimoNome} ✓
          </p>
          <p className="mt-1 text-[8px] text-[#b8b0cc]">
            Recompensa: +{sala.xp_recompensa} XP · +{sala.moedas_recompensa} moedas
          </p>
          <p className="mt-1 text-[8px] text-[#e5484d]">
            Dano por erro: {sala.dano_base_erro} (x rank)
          </p>
          <p className="mt-1.5 text-[8px] text-[#e8b964]">
            Clique para ir até a sala
          </p>
        </div>
      ) : null}
    </div>
  )
}

export default PortaSalaHub
