import Navbar from "../components/navbar/Navbar.jsx";
import Footer from "../components/footer/Footer.jsx";
import data from "../../public/data.js";

function SalasDesafio() {

  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Navbar personagem={data.personagem} boss={data.boss} sala={data.sala} />
      <Footer questao={data.questao} />
    </div>
  );
}

export default SalasDesafio;
