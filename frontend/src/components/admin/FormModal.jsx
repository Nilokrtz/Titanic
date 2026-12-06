import FormBuilder from "./FormBuilder.jsx";
import Alerta from "./Alerta.jsx";

function FormModal(props) {
  if (!props.aberto) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
      <div className="max-h-full w-full max-w-2xl overflow-y-auto border-4 border-amber-400 bg-gray-900 p-6 text-white">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-amber-400">{props.titulo}</h2>
          <button
            type="button"
            onClick={props.aoFechar}
            disabled={props.enviando}
            className="text-gray-400 hover:text-white"
          >
            X
          </button>
        </div>

        {props.erro && (
          <div className="mb-4">
            <Alerta tipo="erro" mensagem={props.erro} />
          </div>
        )}

        <FormBuilder
          campos={props.campos}
          valoresIniciais={props.valoresIniciais}
          aoEnviar={props.aoSalvar}
          aoCancelar={props.aoFechar}
          enviando={props.enviando}
          textoBotao="Salvar"
        />
      </div>
    </div>
  );
}

export default FormModal;