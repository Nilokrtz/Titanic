import { useState, useEffect } from "react";
import Navbar from "../components/navbar/Navbar.jsx";
import Footer from "../components/footer/Footer.jsx";
import Personagem from "../components/Personagem.jsx";
import JumpscareCavalo from "../components/JumpscareCavalo.jsx";
import data from "../../public/data.js";

const spriteCavalo = "/img/cavalo.png";

function SalasDesafio() {
  const [faseCavalo, setFaseCavalo] = useState("esperando");

  useEffect(() => {
    if (!data.sala.jumpscare) {
      return;
    }

    const timer = setTimeout(() => {
      setFaseCavalo("pulando");
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  let mostrarBoss = true;
  let spriteBoss = data.boss.sprite;

  if (data.sala.jumpscare) {
    mostrarBoss = faseCavalo === "boss";
    spriteBoss = spriteCavalo;
  }

  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar personagem={data.personagem} boss={data.boss} sala={data.sala} />

      <main className="relative flex flex-1 items-end justify-between px-24">
        <Personagem
          nome={data.personagem.nome}
          sprite={data.personagem.sprite}
        />

        {mostrarBoss && (
          <Personagem
            boss
            nome={data.boss.nome}
            sprite={spriteBoss}
            fala={data.boss.fala}
          />
        )}

        <JumpscareCavalo
          pulando={faseCavalo === "pulando"}
          sprite={spriteCavalo}
          onChegou={() => setFaseCavalo("boss")}
        />
      </main>

      <Footer questao={data.questao} />
    </div>
  );
}

export default SalasDesafio;