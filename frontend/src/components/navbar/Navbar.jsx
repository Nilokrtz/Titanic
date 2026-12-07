import BarraBoss from "./BarraBoss"
import StatusPlayer from "./StatusPlayer"
import StatusSala from "./StatusSala"

function Navbar(props) {
  return (
    <nav className="flex items-start justify-between gap-6 p-6 pr-20">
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
      <StatusSala
        numero={props.sala.numero_sala}
        disciplina={props.sala.disciplina}
        dano={props.sala.dano_base_erro}
        xp={props.sala.xp_recompensa}
        moedas={props.sala.moedas_recompensa}
        itens={props.mao}
        onUsarItem={props.onUsarItem}
        bloqueadoBossFinal={props.sala.boss_final}
        ocupado={props.ocupado}
      />
    </nav>
  )
}

export default Navbar
