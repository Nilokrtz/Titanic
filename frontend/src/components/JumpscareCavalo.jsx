import "../css/jumpscare.css";

function JumpscareCavalo(props) {
  if (!props.pulando) {
    return null
  }

  function terminou(evento) {
    if (evento.animationName === "cavalo-virar") {
      props.onChegou()
    }
  }

  return (
    <div className="cavalo-andando absolute bottom-2 z-20" onAnimationEnd={terminou}>
      <img
        src={props.sprite}
        alt="Cavalo"
        className="cavalo-pulando h-44 w-auto [image-rendering:pixelated] md:h-64"
      />
    </div>
  )
}

export default JumpscareCavalo