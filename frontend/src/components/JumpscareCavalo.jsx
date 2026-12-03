function JumpscareCavalo(props) {
  if (!props.aberto) {
    return null
  }

  return (
    <div
      onClick={props.onFechar}
      className="fixed inset-0 z-50 flex cursor-pointer items-end justify-start p-72"
    >
      <img
        src="/img/cavalo.png"
        alt="Cavalo"
        className="h-20 animate-in zoom-in-50 duration-150"
      />
    </div>
  )
}

export default JumpscareCavalo