import BarraBoss from "./BarraBoss"
import StatusPlayer from "./StatusPlayer"

function Navbar(props) {
  return (
    <nav className="flex items-start justify-between gap-6 p-6">
      <StatusPlayer
        nome={props.personagem.nome}
        avatar={props.personagem.avatar}
        vidaAtual={props.personagem.vida_atual}
        vidaMaxima={props.personagem.vida_maxima}
        fraqueza={props.personagem.fraqueza}
      />
      <BarraBoss
        nome={props.boss.nome}
        restantes={props.boss.restantes}
        total={props.boss.total}
      />
      <div className="w-40 h-20 bg-white">componente Status Sala</div>
    </nav>
  )
}

export default Navbar
