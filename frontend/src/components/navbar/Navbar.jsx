import BarraBoss from "./BarraBoss"

function Navbar(props) {
  return (
    <nav className="flex items-start justify-between gap-6 p-6">
      <div className="w-40 h-20 bg-white">componente Status Player</div>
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
