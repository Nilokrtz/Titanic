import { useEffect, useRef, useState } from "react";
import { useAudio } from "./useAudio.js";

function useJumpscareCavalo(ativo) {
  const { playSfx } = useAudio();
  const playSfxRef = useRef(playSfx);
  const [faseCavalo, setFaseCavalo] = useState("esperando");

  useEffect(() => {
    playSfxRef.current = playSfx;
  }, [playSfx]);

  useEffect(() => {
    if (!ativo) {
      return;
    }

    const timer = setTimeout(() => {
      playSfxRef.current("jumpscare");
      setFaseCavalo("pulando");
    }, 3000);

    return () => clearTimeout(timer);
  }, [ativo]);

  function cavaloChegou() {
    setFaseCavalo("boss");
  }

  let mostrarBoss = true;

  if (ativo) {
    mostrarBoss = faseCavalo === "boss";
  }

  return {
    pulando: faseCavalo === "pulando",
    mostrarBoss: mostrarBoss,
    cavaloChegou: cavaloChegou,
  };
}

export default useJumpscareCavalo;