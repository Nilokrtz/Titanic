import Navbar from "../components/navbar/Navbar.jsx";
import data from "../../public/data.js";

function SalasDesafio() {

  return (
    <div className="min-h-screen bg-black">
      <Navbar boss={data.boss} />
    </div>
  );
}

export default SalasDesafio;
